/* Zoegent browser notifications: the service worker.
 *
 * Registered only from the person's own click in Settings (notifications/webPush.ts). A push carries no payload:
 * it only wakes this worker, which asks the server what to show (POST /api/zoegent/web-push/latest), proving which
 * browser it is with its own subscription. It shows one of the fixed lines a phone gets, and only those: anything
 * else becomes the hidden line. Nothing is approved, sent or answered from this worker: a click only opens Zoegent on
 * the item. One kind (FN-114, the server's ZOEGENT_PUSH_DECISIONS) also shows Allow and Deny: only the fixed decide line,
 * with a route that names its one card. Pressing either still only opens Zoegent on that card, saying which was
 * pressed, and the signed-in page asks for one more press before anything is decided. This worker controls no page and
 * caches nothing.
 */

/* The fixed lines (services/zoegent/assistant/push.ts PUSH_BODIES, PUSH_DECIDE_BODY and HIDDEN_BODY). A line not here is never shown. */
const DECIDE = 'One change waiting for your OK. Allow, Deny, or tap to read it first.'
/* A route that names one card to decide on: the only kind that gets Allow and Deny. */
const DECIDE_ROUTE = /^#\/attention\?id=[0-9a-f-]{36}&ask=[0-9a-f-]{36}&decide=1$/
const FIXED = new Set([
  'Waiting for your OK',
  'Has a question for you',
  'Reached a limit and is waiting for you',
  'Needs a key from you',
  'Something needs your attention',
  'Something it is watching changed',
  'Finished the task you gave it',
  'Could not finish the task you gave it',
  'Finished a routine run',
  'A routine run did not finish',
  'A caller left a voicemail',
  'A caller is waiting for a call back',
  'Meeting notes are ready',
  'Could not take notes in a meeting',
  'Passed a spending alert or limit',
  DECIDE,
])
const HIDDEN = 'Something new. Open Zoegent to see it.'
const FIXED_OK = 'Waiting for your OK'
const ROUTE = /^#\/[a-z][a-z-]{0,30}(\?[A-Za-z0-9=&_.:%-]{0,200})?$/
const HOME = '#/attention'

const params = new URL(self.location.href).searchParams

/** Where the API is: this site, unless a preview build named another https origin (or a local one). */
function apiOrigin() {
  const named = params.get('api')
  if (named) {
    try {
      const url = new URL(named)
      if (url.protocol === 'https:' || (url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1'))) return url.origin
    } catch {
      /* not an address */
    }
  }
  return self.location.origin
}

/** The Zoegent page a click opens, on this site only. */
function appPath() {
  const named = params.get('app') || '/'
  return /^\/(?!\/)[A-Za-z0-9/_.-]{0,100}$/.test(named) ? named : '/'
}

const route = (value) => (typeof value === 'string' && ROUTE.test(value) ? value : HOME)

async function whatToShow() {
  try {
    const subscription = await self.registration.pushManager.getSubscription()
    const auth = subscription && subscription.toJSON().keys && subscription.toJSON().keys.auth
    if (!subscription || !auth) return null
    const response = await fetch(apiOrigin() + '/api/zoegent/web-push/latest', {
      method: 'POST',
      credentials: 'omit',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ endpoint: subscription.endpoint, auth }),
    })
    if (!response.ok) return null
    const answer = await response.json()
    return answer && answer.on === true && answer.item && typeof answer.item === 'object' ? answer.item : null
  } catch {
    return null
  }
}

async function show() {
  const item = await whatToShow()
  const title = item && typeof item.title === 'string' && item.title.trim() ? item.title.replace(/\s+/g, ' ').trim().slice(0, 60) : 'Zoegent'
  const body = item && typeof item.body === 'string' && FIXED.has(item.body) ? item.body : HIDDEN
  const url = route(item && item.url)
  // Allow and Deny only on the decide line for one named card; every other notification only opens the app.
  if (body === DECIDE && DECIDE_ROUTE.test(url)) {
    return self.registration.showNotification(title, { body, data: { url }, actions: [{ action: 'allow', title: 'Allow' }, { action: 'deny', title: 'Deny' }] })
  }
  return self.registration.showNotification(title, { body: body === DECIDE ? FIXED_OK : body, data: { url } })
}

self.addEventListener('install', () => { self.skipWaiting() })

self.addEventListener('push', (event) => { event.waitUntil(show()) })

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = route(event.notification.data && event.notification.data.url)
  // Allow or Deny opens the card saying which was pressed; the page asks once more before deciding.
  const pressed = (event.action === 'allow' || event.action === 'deny') && DECIDE_ROUTE.test(url) ? '&act=' + event.action : ''
  const target = new URL(appPath() + url + pressed, self.location.origin)
  event.waitUntil(self.clients.openWindow(target.href))
})

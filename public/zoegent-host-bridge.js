// zoegent.com only. The Orchestree app serves sign-in (and its other pages)
// here, and the Zoegent page is the site's root. The app moves between its own
// pages without asking the server, so after signing in it would draw its own
// home page at "/". When it is about to move to the Zoegent page, this loads
// that address from the server instead, which answers with Zoegent.
;(function () {
  if (window.__zoegentHostBridge) return
  window.__zoegentHostBridge = true

  // "/", "/zoegent", "/zoegent/", "/zoegent/orders", "/zoegent/orders/"
  var ZOEGENT_PAGE = /^\/(?:zoegent(?:\/(?:orders\/?)?)?|zoegent-phone-pilot\.html)?$/

  function zoegentAddress(value) {
    try {
      var url = new URL(value, window.location.href)
      return url.origin === window.location.origin && ZOEGENT_PAGE.test(url.pathname) ? url : null
    } catch (_) {
      return null
    }
  }

  ;['pushState', 'replaceState'].forEach(function (method) {
    var original = window.history[method]
    window.history[method] = function (state, title, url) {
      var address = url == null ? null : zoegentAddress(url)
      if (address) {
        window.location[method === 'replaceState' ? 'replace' : 'assign'](address.href)
        return
      }
      return original.apply(this, arguments)
    }
  })

  window.addEventListener('popstate', function () {
    if (zoegentAddress(window.location.href)) window.location.reload()
  })
})()

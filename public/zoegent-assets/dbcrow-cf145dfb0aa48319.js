// Loaded beside the existing Zoegent app, without altering profile or account state.
export function attachDatabaseSpecialists(doc, win, people, logo) {
  const make = (tag, text, cls) => {
    const el = doc.createElement(tag)
    if (text) el.textContent = text
    if (cls) el.className = cls
    return el
  }
  const group = make('details', null, 'zoe-db')
  const header = make('summary')
  const icon = make('img')
  icon.src = logo
  icon.alt = ''
  icon.width = 31
  icon.height = 23
  const intro = make('span')
  intro.append(
    make('strong', 'DBcrow specialists'),
    make('small', '20 database agents · Open a workflow in DBcrow'),
  )
  header.append(icon, intro, make('span', '⌄', 'zoe-db-chevron'))
  group.append(header)
  const bar = make('div', null, 'zoe-db-bar')
  const query = make('input')
  query.type = 'search'
  query.placeholder = 'Search database specialists'
  query.setAttribute('aria-label', query.placeholder)
  const category = make('select')
  category.setAttribute('aria-label', 'Database specialty group')
  for (const v of ['All specialties', ...new Set(people.map((p) => p.group))])
    category.append(make('option', v))
  const count = make('output')
  const list = make('div', null, 'zoe-db-grid')
  const cards = people.map((person) => {
    const block = make('article')
    block.append(
      make('small', person.group),
      make('h3', person.role),
      make('strong', person.name),
      make('p', person.focus),
    )
    const link = make('a', 'Open in DBcrow ↗')
    link.href =
      'https://dbcrow.com/core?view=flows&specialist=' + encodeURIComponent(person.key) + '&via=zoegent'
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.setAttribute('aria-label', 'Open ' + person.role + ' in DBcrow')
    block.append(link)
    list.append(block)
    return {
      block,
      person,
      text: [person.name, person.key, person.role, person.focus, person.group, 'database dbcrow']
        .join(' ')
        .toLowerCase(),
    }
  })
  function filter() {
    const terms = query.value.toLowerCase().trim().split(/\s+/)
    let n = 0
    for (const card of cards) {
      const matches =
        terms.every((s) => card.text.includes(s)) &&
        (!category.selectedIndex || category.value === card.person.group)
      card.block.hidden = !matches
      if (matches) n++
    }
    count.textContent = n + ' of ' + people.length
  }
  query.addEventListener('input', filter)
  category.addEventListener('change', filter)
  bar.append(query, category, count)
  group.append(
    bar,
    make(
      'p',
      'Choose a check and review its steps before running it. Your data stays in DBcrow.',
      'zoe-db-help',
    ),
    list,
  )
  filter()
  let last = '',
    bound
  function mount() {
    const el = doc.querySelector('.zr-roster__intro')
    if (!el) {
      last = ''
      return
    }
    if (!group.isConnected) el.after(group)
    const target = win.location.hash
    if (last !== target) {
      last = target
      if (
        target.startsWith('#/roster?') &&
        new URLSearchParams(target.split('?')[1]).get('view') === 'dbcrow'
      ) {
        group.open = true
        win.requestAnimationFrame(() => group.scrollIntoView({ block: 'start' }))
      }
    }
    const search = doc.querySelector('.zr-roster__search input')
    if (search && search !== bound) {
      bound = search
      search.addEventListener('input', () => {
        if (!search.value.trim() && !group.open) return
        const q = search.value.trim().toLowerCase()
        if (q.length > 1 && cards.some((c) => c.text.includes(q))) group.open = true
        query.value = search.value
        category.selectedIndex = 0
        filter()
      })
    }
  }
  const obs = new win.MutationObserver(mount)
  obs.observe(doc.getElementById('root'), { childList: true, subtree: true })
  win.addEventListener('hashchange', mount)
  mount()
  return () => {
    obs.disconnect()
    win.removeEventListener('hashchange', mount)
    group.remove()
  }
}

attachDatabaseSpecialists(document,window,[{"id":"nx-713","key":"schema","name":"Edda Solberg","role":"Database Architect","focus":"Map primary keys, column types and relationships before designing a change.","group":"Structure","steps":["health","memory"]},{"id":"nx-714","key":"migration","name":"Bronwen Price","role":"Migration Reviewer","focus":"Identify blocked constraints and inbound references before a migration.","group":"Structure","steps":["approve","memory"]},{"id":"nx-715","key":"drift","name":"Zinnia Khan","role":"Schema Drift Analyst","focus":"Compare the column contract with the last completed inspection and flag drift.","group":"Structure","steps":["memory"]},{"id":"nx-716","key":"lineage","name":"Toshi Kato","role":"Data Lineage Analyst","focus":"Map incoming and outgoing foreign keys to check downstream impact.","group":"Structure","steps":["memory"]},{"id":"nx-717","key":"quality","name":"Auden Reyes","role":"Data Quality Agent","focus":"Check required fields for missing values and track the total.","group":"Trust","steps":["quality","memory"]},{"id":"nx-718","key":"duplicates","name":"Anouk Meijer","role":"Duplicate Detection Agent","focus":"Count repeated non-null values in the selected column before a merge.","group":"Trust","steps":["duplicates","memory"]},{"id":"nx-719","key":"privacy","name":"Bryn Ellis","role":"Data Privacy Reviewer","focus":"Find potentially sensitive column names and check the table’s access posture.","group":"Trust","steps":["access","approve"]},{"id":"nx-720","key":"policy","name":"Ione Chen","role":"Database Access Auditor","focus":"Inspect row policies and distinguish enabled from enforced row security.","group":"Trust","steps":["approve","memory"]},{"id":"nx-721","key":"index","name":"Kepler Rao","role":"Index Advisor","focus":"Rehearse a missing join index and request approval only if the estimate improves.","group":"Performance","steps":["tune"]},{"id":"nx-722","key":"query","name":"Liora Hale","role":"Query Optimization Agent","focus":"Check the read plan, estimate cost and look for missing join indexes.","group":"Performance","steps":["speed","memory"]},{"id":"nx-723","key":"capacity","name":"Vesper Park","role":"Capacity Forecaster","focus":"Measure table and index storage and project the next row count.","group":"Performance","steps":["forecast","memory"]},{"id":"nx-724","key":"anomaly","name":"Opal Martin","role":"Anomaly Detection Agent","focus":"Check volume against completed runs and flag rows with missing values.","group":"Performance","steps":["forecast","quality","memory"]},{"id":"nx-725","key":"memory","name":"Rivka Stein","role":"Agent Memory Curator","focus":"Retrieve prior evidence for the table and retain the current run summary.","group":"Intelligence","steps":["recall","memory"]},{"id":"nx-726","key":"vector","name":"Torin Walsh","role":"Vector Search Specialist","focus":"Inventory vector columns and check for approximate nearest-neighbor indexes.","group":"Intelligence","steps":["memory"]},{"id":"nx-727","key":"ingest","name":"Ansel Vega","role":"Ingestion Validator","focus":"Check for empty loads, missing values and invalid constraints before handoff.","group":"Pipelines","steps":["quality","memory"]},{"id":"nx-728","key":"reporting","name":"Isley Morgan","role":"Lakehouse Reporting Agent","focus":"Build monthly counts from a timestamp and prepare a Lakehouse handoff.","group":"Pipelines","steps":["rollup"]},{"id":"nx-729","key":"repair","name":"Fionn Burke","role":"Self-Healing Data Agent","focus":"Detect drift in a monthly summary and rebuild only the affected aggregate.","group":"Reliability","steps":["rollup","memory"]},{"id":"nx-730","key":"recovery","name":"Clio Silva","role":"Recovery Verifier","focus":"Compare row counts and the schema with a prior run after restoring a branch.","group":"Reliability","steps":["approve","memory"]},{"id":"nx-731","key":"automation","name":"Alden Okafor","role":"Workflow Automation Agent","focus":"Find quality incidents and queue an approved summary for a private endpoint.","group":"Pipelines","steps":["quality","gate","publish"]},{"id":"nx-732","key":"release","name":"Solenne Moreau","role":"Database Release Engineer","focus":"Check the primary key, schema contract and invalid indexes before deployment.","group":"Reliability","steps":["memory"]}],"/zoegent-assets/dbcrow-29d0d717d5a89cb1.svg")

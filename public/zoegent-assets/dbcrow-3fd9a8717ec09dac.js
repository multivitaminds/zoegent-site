// core/zoegent.mjs
var labels = { review: "Findings to review", clear: "No findings reported", empty: "No rows checked" };
var peers = {
  schema: "drift",
  admin: "capacity",
  index: "query",
  lake: "lineage",
  drift: "migration",
  migration: "recovery",
  ingest: "quality",
  quality: "duplicates",
  transform: "quality",
  sync: "replica",
  reporting: "lineage",
  anomaly: "quality",
  memory: "retention",
  vector: "embedding",
  knowledge: "semantic",
  embedding: "semantic",
  connectivity: "policy",
  semantic: "vector",
  security: "policy",
  lineage: "audit",
  retention: "privacy",
  privacy: "security",
  policy: "audit",
  audit: "security",
  cloud: "recovery",
  query: "index",
  capacity: "query",
  recovery: "replica",
  replica: "recovery",
  repair: "admin",
  design: "automation",
  automation: "audit",
  api: "connectivity",
  application: "schema",
  release: "migration",
  duplicates: "transform"
};
var roster = "#/roster?view=dbcrow";
function readCheck(code, people) {
  if (typeof code !== "string" || !/^[a-z]+\.[1-9]\d{0,5}\.(review|empty|clear)$/.test(code)) return null;
  const [key, revision, state] = code.split(".");
  const person = people.find((p) => p.key === key && String(p.revision) === revision);
  if (!person) return null;
  const nextKey = state === "empty" ? key === "admin" ? "policy" : "admin" : state === "clear" ? key === "duplicates" ? "audit" : "duplicates" : peers[key];
  const next = people.find((p) => p.key === nextKey);
  if (!next) return null;
  const advice = state === "empty" ? "Check the source and read access before drawing conclusions." : state === "clear" ? "Cross-check the result against a known sample." : "Inspect the findings in DBcrow and check a copy before making changes.";
  return { person, next, label: labels[state], advice, code };
}
function followUp(check, next) {
  return "https://dbcrow.com/core?view=flows&specialist=" + encodeURIComponent(next.key) + "&via=zoegent#check=" + check.code;
}

// partners/zoegent-collection.js
function attachDatabaseSpecialists(doc, win, people, logo) {
  const make = (tag, text, cls) => {
    const el = doc.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const group = make("details", null, "zoe-db");
  const header = make("summary");
  const icon = make("img");
  icon.src = logo;
  icon.alt = "";
  icon.width = 31;
  icon.height = 23;
  const intro = make("span");
  intro.append(
    make("strong", "DBcrow specialists"),
    make("small", people.length + " database specialists · Open a workflow in DBcrow")
  );
  header.append(icon, intro, make("span", "⌄", "zoe-db-chevron"));
  group.append(header);
  const result = make("section", null, "zoe-db-result");
  result.setAttribute("aria-label", "DBcrow handoff");
  result.setAttribute("aria-live", "polite");
  result.hidden = true;
  group.append(result);
  function displayCheck(hash) {
    const prefix = roster + "&check=";
    result.replaceChildren();
    result.hidden = true;
    if (!hash.startsWith(prefix)) return;
    const check = readCheck(hash.slice(prefix.length), people);
    result.hidden = false;
    const dismiss = make("button", "Dismiss");
    dismiss.type = "button";
    dismiss.addEventListener("click", () => {
      result.hidden = true;
      result.replaceChildren();
      header.focus();
    });
    if (!check) {
      result.append(make("p", "This summary is invalid or outdated. Run the check again in DBcrow."), dismiss);
      return;
    }
    const picker = make("select");
    picker.setAttribute("aria-label", "Next specialist");
    for (const person of people) {
      const option = make("option", person.role + " · " + person.name);
      option.value = person.key;
      picker.append(option);
    }
    picker.value = check.next.key;
    const focus = make("p");
    focus.setAttribute("aria-live", "polite");
    const open = make("a", "Review next check in DBcrow →");
    open.rel = "noreferrer";
    function choose() {
      const next = people.find((p) => p.key === picker.value);
      focus.textContent = next.focus;
      open.href = followUp(check, next);
    }
    picker.addEventListener("change", choose);
    choose();
    result.append(
      make("small", "DBcrow · Shared outcome, unverified"),
      dismiss,
      make("h3", check.person.role + " · " + check.label),
      make("p", check.advice),
      make("strong", "Next specialist"),
      picker,
      focus,
      open
    );
  }
  const bar = make("div", null, "zoe-db-bar");
  const query = make("input");
  query.type = "search";
  query.placeholder = "Search database specialists";
  query.setAttribute("aria-label", query.placeholder);
  const category = make("select");
  category.setAttribute("aria-label", "Database specialty group");
  for (const v of ["All specialties", ...new Set(people.map((p) => p.group))])
    category.append(make("option", v));
  const count = make("output");
  const list = make("div", null, "zoe-db-grid");
  const cards = people.map((person) => {
    const block = make("article");
    block.append(
      make("small", person.group),
      make("h3", person.role),
      make("strong", person.name),
      make("p", person.focus)
    );
    const link = make("a", "Open in DBcrow ↗");
    link.href = "https://dbcrow.com/core?view=flows&specialist=" + encodeURIComponent(person.key) + "&via=zoegent";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "Open " + person.role + " in DBcrow");
    const details = make("details");
    details.append(
      make("summary", "Review permissions"),
      make("p", "Manual start · PostgreSQL · Version " + person.revision),
      make("p", "Checks run on the table you select in DBcrow. Inspect the draft before you approve changes.")
    );
    block.append(details, link);
    list.append(block);
    return {
      block,
      person,
      text: [person.name, person.key, person.role, person.alias, person.specialty, person.focus, person.group, "database dbcrow"].join(" ").toLowerCase()
    };
  });
  function filter() {
    const terms = query.value.toLowerCase().trim().split(/\s+/);
    let n = 0;
    for (const card of cards) {
      const matches = terms.every((s) => card.text.includes(s)) && (!category.selectedIndex || category.value === card.person.group);
      card.block.hidden = !matches;
      if (matches) n++;
    }
    count.textContent = n + " of " + people.length;
  }
  query.addEventListener("input", filter);
  category.addEventListener("change", filter);
  bar.append(query, category, count);
  group.append(
    bar,
    make(
      "p",
      "Choose a check and review its steps before running it. Your data stays in DBcrow.",
      "zoe-db-help"
    ),
    list
  );
  filter();
  let last = "", bound;
  function mount() {
    const el = doc.querySelector(".zr-roster__intro");
    if (!/^#\/roster(?:\?|$)/.test(win.location.hash) && last) {
      last = "";
      result.replaceChildren();
      result.hidden = true;
    }
    if (!el) return;
    if (!group.isConnected) el.after(group);
    const target = win.location.hash;
    if (last !== target) {
      last = target;
      displayCheck(target);
      if (target.startsWith(roster + "&check=")) {
        win.history.replaceState(win.history.state, "", roster);
        last = roster;
      }
      if (target.startsWith("#/roster?") && new URLSearchParams(target.split("?")[1]).get("view") === "dbcrow") {
        group.open = true;
        win.requestAnimationFrame(() => group.scrollIntoView({ block: "start" }));
      }
    }
    const search = doc.querySelector(".zr-roster__search input");
    if (search && search !== bound) {
      bound = search;
      search.addEventListener("input", () => {
        if (!search.value.trim() && !group.open) return;
        const q = search.value.trim().toLowerCase();
        if (q.length > 1 && cards.some((c) => c.text.includes(q))) group.open = true;
        query.value = search.value;
        category.selectedIndex = 0;
        filter();
      });
    }
  }
  const obs = new win.MutationObserver(mount);
  obs.observe(doc.getElementById("root"), { childList: true, subtree: true });
  win.addEventListener("hashchange", mount);
  mount();
  return () => {
    obs.disconnect();
    win.removeEventListener("hashchange", mount);
    group.remove();
  };
}
export {
  attachDatabaseSpecialists
};

attachDatabaseSpecialists(document,window,[{"id":"nx-713","key":"schema","name":"Edda Solberg","role":"Database Architect","focus":"Map primary keys, column types and relationships before designing a change.","group":"Database engineering","steps":["health","memory"],"specialty":"Z001","icon":"Structure","mission":"Designs database architecture, relationships, schemas, constraints and application data models.","revision":2},{"id":"dbcrow-z002","key":"admin","name":"Nora Bell","focus":"Inspect table health, storage persistence and unresolved constraints.","steps":["health","memory"],"specialty":"Z002","role":"Database Administrator","group":"Database engineering","icon":"Structure","mission":"Manages authorized database administration, operational health and maintenance.","revision":1},{"id":"nx-721","key":"index","name":"Kepler Rao","role":"PostgreSQL Engineer","focus":"Rehearse a missing join index and request approval only if the estimate improves.","group":"Database engineering","steps":["tune"],"alias":"Index Advisor","specialty":"Z003","icon":"Structure","mission":"Specializes in PostgreSQL schemas, queries, indexes, extensions and performance.","revision":2},{"id":"dbcrow-z004","key":"lake","name":"Rafi Soto","focus":"Identify partition keys and time fields for an analytical handoff.","steps":["memory"],"specialty":"Z004","role":"Lakehouse Engineer","group":"Database engineering","icon":"Structure","mission":"Designs and maintains analytical tables, distributed compute and Lakehouse infrastructure.","revision":1},{"id":"nx-715","key":"drift","name":"Zinnia Khan","role":"Schema Design Agent","focus":"Compare the column contract with the last completed inspection and flag drift.","group":"Database engineering","steps":["memory"],"alias":"Schema Drift Analyst","specialty":"Z005","icon":"Structure","mission":"Creates, compares and validates schema structures and relationships.","revision":2},{"id":"nx-714","key":"migration","name":"Bronwen Price","role":"Database Migration Agent","focus":"Identify blocked constraints and inbound references before a migration.","group":"Database engineering","steps":["approve","memory"],"alias":"Migration Reviewer","specialty":"Z006","icon":"Structure","mission":"Plans migrations, checks compatibility, validates transferred data and coordinates approved cutovers.","revision":2},{"id":"nx-727","key":"ingest","name":"Ansel Vega","role":"Data Engineer","focus":"Check for empty loads, missing values and invalid constraints before handoff.","group":"Data engineering and intelligence","steps":["quality","memory"],"alias":"Ingestion Validator","specialty":"Z007","icon":"Pipelines","mission":"Builds ingestion, transformation, streaming and analytical pipelines.","revision":2},{"id":"nx-717","key":"quality","name":"Auden Reyes","role":"Data Quality Agent","focus":"Check required fields for missing values and track the total.","group":"Data engineering and intelligence","steps":["quality","memory"],"specialty":"Z008","icon":"Pipelines","mission":"Identifies invalid records, inconsistencies, missing data and duplicates.","revision":2},{"id":"dbcrow-z009","key":"transform","name":"Rhea Malik","focus":"Normalize text in a dry run and count rows affected by trimming.","steps":["memory"],"specialty":"Z009","role":"Data Transformation Agent","group":"Data engineering and intelligence","icon":"Pipelines","mission":"Designs and executes authorized data transformations.","revision":1},{"id":"dbcrow-z010","key":"sync","name":"Emil Hart","focus":"Find stable merge keys and timestamp candidates for incremental sync.","steps":["memory"],"specialty":"Z010","role":"Data Synchronization Agent","group":"Data engineering and intelligence","icon":"Pipelines","mission":"Coordinates reliable synchronization across applications and databases.","revision":1},{"id":"nx-728","key":"reporting","name":"Isley Morgan","role":"Business Intelligence Agent","focus":"Build monthly counts from a timestamp and prepare a Lakehouse handoff.","group":"Data engineering and intelligence","steps":["rollup"],"alias":"Lakehouse Reporting Agent","specialty":"Z011","icon":"Pipelines","mission":"Generates authorized analytical reports, dashboards and business insights.","revision":2},{"id":"nx-724","key":"anomaly","name":"Opal Martin","role":"Predictive Analytics Agent","focus":"Check volume against completed runs and flag rows with missing values.","group":"Data engineering and intelligence","steps":["forecast","quality","memory"],"alias":"Anomaly Detection Agent","specialty":"Z012","icon":"Pipelines","mission":"Develops validated forecasts and predictive analytical workflows.","revision":2},{"id":"nx-725","key":"memory","name":"Rivka Stein","role":"AI Memory Agent","focus":"Retrieve prior evidence for the table and retain the current run summary.","group":"AI memory and agent infrastructure","steps":["recall","memory"],"alias":"Agent Memory Curator","specialty":"Z013","icon":"Intelligence","mission":"Manages persistent, permission-aware agent memory.","revision":2},{"id":"nx-726","key":"vector","name":"Torin Walsh","role":"Vector Database Agent","focus":"Inventory vector columns and check for approximate nearest-neighbor indexes.","group":"AI memory and agent infrastructure","steps":["memory"],"alias":"Vector Search Specialist","specialty":"Z014","icon":"Intelligence","mission":"Designs vector storage, indexes and similarity-search infrastructure.","revision":2},{"id":"dbcrow-z015","key":"knowledge","name":"Kaya Han","focus":"Check text coverage and locate empty records before indexing a collection.","steps":["memory"],"specialty":"Z015","role":"Knowledge Base Agent","group":"AI memory and agent infrastructure","icon":"Intelligence","mission":"Builds and maintains authorized knowledge collections.","revision":1},{"id":"dbcrow-z016","key":"embedding","name":"Noel Wu","focus":"Estimate vector payload size and identify unbounded dimensions.","steps":["memory"],"specialty":"Z016","role":"Embedding Optimization Agent","group":"AI memory and agent infrastructure","icon":"Intelligence","mission":"Evaluates embedding models, indexing strategies, cost and retrieval quality.","revision":1},{"id":"dbcrow-z017","key":"connectivity","name":"Inez Park","focus":"Check the current role’s effective read and write privileges before delegation.","steps":["memory"],"specialty":"Z017","role":"Agent Connectivity Engineer","group":"AI memory and agent infrastructure","icon":"Intelligence","mission":"Configures MCP, APIs, tool permissions and agent-to-database connectivity.","revision":1},{"id":"dbcrow-z018","key":"semantic","name":"Jas Gill","focus":"Check whether text and embedding fields support hybrid retrieval.","steps":["memory"],"specialty":"Z018","role":"Semantic Search Agent","group":"AI memory and agent infrastructure","icon":"Intelligence","mission":"Designs hybrid retrieval, semantic search and relevant data discovery.","revision":1},{"id":"dbcrow-z019","key":"security","name":"Iris Boone","focus":"Review grants to PUBLIC and table owner exemptions from row policies.","steps":["access","approve"],"specialty":"Z019","role":"Database Security Agent","group":"Security, governance and compliance","icon":"Trust","mission":"Detects exposed resources, unsafe configurations and security weaknesses.","revision":1},{"id":"nx-716","key":"lineage","name":"Toshi Kato","role":"Data Governance Agent","focus":"Map incoming and outgoing foreign keys to check downstream impact.","group":"Security, governance and compliance","steps":["memory"],"alias":"Data Lineage Analyst","specialty":"Z020","icon":"Trust","mission":"Maintains ownership, classification, lineage and governance policies.","revision":2},{"id":"dbcrow-z021","key":"retention","name":"Kei Rowe","focus":"Find expiry and deletion fields and record retention gaps for review.","steps":["approve","memory"],"specialty":"Z021","role":"Compliance Agent","group":"Security, governance and compliance","icon":"Trust","mission":"Assists with applicable retention, audit and compliance requirements without making unsupported certification claims.","revision":1},{"id":"nx-719","key":"privacy","name":"Bryn Ellis","role":"Privacy Protection Agent","focus":"Find potentially sensitive column names and check the table’s access posture.","group":"Security, governance and compliance","steps":["access","approve"],"alias":"Data Privacy Reviewer","specialty":"Z022","icon":"Trust","mission":"Identifies unnecessary sensitive-data exposure and recommends minimization controls.","revision":2},{"id":"nx-720","key":"policy","name":"Ione Chen","role":"Access Control Agent","focus":"Inspect row policies and distinguish enabled from enforced row security.","group":"Security, governance and compliance","steps":["approve","memory"],"alias":"Database Access Auditor","specialty":"Z023","icon":"Trust","mission":"Reviews roles, privileges, row-level security and access policies.","revision":2},{"id":"dbcrow-z024","key":"audit","name":"Zara León","focus":"Inventory active audit triggers and capture a schema signature.","steps":["memory"],"specialty":"Z024","role":"Database Audit Agent","group":"Security, governance and compliance","icon":"Trust","mission":"Generates authorized audit evidence and investigates database activity.","revision":1},{"id":"dbcrow-z025","key":"cloud","name":"Alva Reid","focus":"Check server version, permanent storage and migration prerequisites.","steps":["memory"],"specialty":"Z025","role":"Cloud Database Engineer","group":"Infrastructure, performance and recovery","icon":"Reliability","mission":"Designs and provisions authorized cloud database environments.","revision":1},{"id":"nx-722","key":"query","name":"Liora Hale","role":"Database Performance Agent","focus":"Check the read plan, estimate cost and look for missing join indexes.","group":"Infrastructure, performance and recovery","steps":["speed","memory"],"alias":"Query Optimization Agent","specialty":"Z026","icon":"Reliability","mission":"Investigates slow queries, resource bottlenecks and performance opportunities.","revision":2},{"id":"nx-723","key":"capacity","name":"Vesper Park","role":"Cost Optimization Agent","focus":"Measure table and index storage and project the next row count.","group":"Infrastructure, performance and recovery","steps":["forecast","memory"],"alias":"Capacity Forecaster","specialty":"Z027","icon":"Reliability","mission":"Identifies inefficient infrastructure spending and proposes sustainable optimizations.","revision":2},{"id":"nx-730","key":"recovery","name":"Clio Silva","role":"Backup and Recovery Agent","focus":"Compare row counts and the schema with a prior run after restoring a branch.","group":"Infrastructure, performance and recovery","steps":["approve","memory"],"alias":"Recovery Verifier","specialty":"Z028","icon":"Reliability","mission":"Validates backup schedules, recovery procedures and restoration tests.","revision":2},{"id":"dbcrow-z029","key":"replica","name":"Mika Neri","focus":"Check replica identity and key readiness before enabling replication.","steps":["approve","memory"],"specialty":"Z029","role":"Replication and Failover Agent","group":"Infrastructure, performance and recovery","icon":"Reliability","mission":"Manages authorized replication monitoring and failover preparation.","revision":1},{"id":"nx-729","key":"repair","name":"Fionn Burke","role":"Self-Healing Database Agent","focus":"Detect drift in a monthly summary and rebuild only the affected aggregate.","group":"Infrastructure, performance and recovery","steps":["rollup","memory"],"alias":"Self-Healing Data Agent","specialty":"Z030","icon":"Reliability","mission":"Investigates operational problems, tests corrective actions and coordinates approved recovery.","revision":2},{"id":"dbcrow-z031","key":"design","name":"Dara Kim","focus":"Map upstream and downstream dependencies before scheduling steps.","steps":["memory"],"specialty":"Z031","role":"Workflow Architect","group":"Automation and application development","icon":"Performance","mission":"Designs executable automation workflows and dependencies.","revision":1},{"id":"nx-731","key":"automation","name":"Alden Okafor","role":"Database Automation Agent","focus":"Find quality incidents and queue an approved summary for a private endpoint.","group":"Automation and application development","steps":["quality","gate","publish"],"alias":"Workflow Automation Agent","specialty":"Z032","icon":"Performance","mission":"Automates approved recurring database operations.","revision":2},{"id":"dbcrow-z033","key":"api","name":"Ravi Ames","focus":"Build a typed API field contract and flag unsafe numeric conversions.","steps":["memory"],"specialty":"Z033","role":"API Integration Agent","group":"Automation and application development","icon":"Performance","mission":"Creates and validates application-to-database connectivity.","revision":1},{"id":"dbcrow-z034","key":"application","name":"Ida Grey","focus":"Identify required insert fields, generated values and default behavior.","steps":["memory"],"specialty":"Z034","role":"Application Database Engineer","group":"Automation and application development","icon":"Performance","mission":"Builds database infrastructure required by websites and applications.","revision":1},{"id":"nx-732","key":"release","name":"Solenne Moreau","role":"DevOps Database Agent","focus":"Check the primary key, schema contract and invalid indexes before deployment.","group":"Automation and application development","steps":["memory"],"alias":"Database Release Engineer","specialty":"Z035","icon":"Performance","mission":"Coordinates database migrations, CI/CD, deployment and environment management.","revision":2},{"id":"nx-718","key":"duplicates","name":"Anouk Meijer","role":"Database Testing and QA Agent","focus":"Count repeated non-null values in the selected column before a merge.","group":"Automation and application development","steps":["duplicates","memory"],"alias":"Duplicate Detection Agent","specialty":"Z036","icon":"Performance","mission":"Validates schemas, queries, migrations, permissions, performance and application compatibility.","revision":2}],"/zoegent-assets/dbcrow-29d0d717d5a89cb1.svg")

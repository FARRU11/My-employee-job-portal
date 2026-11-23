(() => {
  "use strict";

  const CATEGORIES = ["Engineering", "Design", "Marketing", "Sales", "Finance", "Operations", "Healthcare", "Education"];
  const SEED = [
    { id: 1, title: "Frontend Developer", company: "Pixel Labs", location: "Lahore, PK", salary: "$1.2k - $2k / mo", category: "Engineering", type: "Full-time", description: "Build responsive interfaces with React and TypeScript. Work closely with designers and backend engineers to ship polished features." },
    { id: 2, title: "Backend Engineer (Node.js)", company: "CloudNest", location: "Remote", salary: "$2k - $3.5k / mo", category: "Engineering", type: "Remote", description: "Design REST APIs, work with MongoDB and deploy services on cloud infrastructure. Experience with testing is a plus." },
    { id: 3, title: "UI/UX Designer", company: "Studio North", location: "Karachi, PK", salary: "$900 - $1.5k / mo", category: "Design", type: "Full-time", description: "Create wireframes, prototypes and design systems. Conduct user research and iterate based on feedback." },
    { id: 4, title: "Digital Marketing Executive", company: "BrightReach", location: "Islamabad, PK", salary: "$700 - $1.1k / mo", category: "Marketing", type: "Full-time", description: "Plan and run SEO, email and paid campaigns. Report on performance and optimise conversion funnels." },
    { id: 5, title: "Sales Representative", company: "Marketly", location: "Faisalabad, PK", salary: "Base + commission", category: "Sales", type: "Full-time", description: "Prospect, pitch and close new business. Maintain strong relationships with existing customers." },
    { id: 6, title: "Accounts Assistant", company: "Ledger & Co", location: "Lahore, PK", salary: "$500 - $800 / mo", category: "Finance", type: "Part-time", description: "Handle invoices, reconciliations and monthly reporting using accounting software." },
    { id: 7, title: "Registered Nurse", company: "CareFirst Clinic", location: "Multan, PK", salary: "$800 - $1.2k / mo", category: "Healthcare", type: "Full-time", description: "Provide patient care, administer treatments and maintain accurate records in a busy clinic." },
    { id: 8, title: "Software Engineering Intern", company: "Pixel Labs", location: "Remote", salary: "Stipend", category: "Engineering", type: "Internship", description: "Learn on the job: pair with senior engineers, fix bugs and contribute to real features." },
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const store = {
    get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* storage unavailable */ } },
  };

  let jobs = store.get("jp_jobs", null) || SEED;
  let saved = new Set(store.get("jp_saved", []));
  let applications = store.get("jp_apps", []);
  let view = "jobs";
  let currentJob = null;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const persist = () => { store.set("jp_jobs", jobs); store.set("jp_saved", [...saved]); store.set("jp_apps", applications); };

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function fillCategories() {
    $("#category").innerHTML = `<option value="">All categories</option>` + CATEGORIES.map((c) => `<option>${c}</option>`).join("");
    $("#postCategory").innerHTML = CATEGORIES.map((c) => `<option>${c}</option>`).join("");
  }

  function filtered() {
    const q = $("#q").value.trim().toLowerCase();
    const cat = $("#category").value;
    const type = $("#type").value;
    let pool = jobs;
    if (view === "saved") pool = jobs.filter((j) => saved.has(j.id));
    return pool.filter((j) =>
      (!q || [j.title, j.company, j.location, j.description, j.category].join(" ").toLowerCase().includes(q)) &&
      (!cat || j.category === cat) && (!type || j.type === type));
  }

  function cardHTML(j) {
    const applied = applications.some((a) => a.jobId === j.id);
    return `<article class="card">
      <h3>${esc(j.title)}</h3>
      <div class="company">${esc(j.company)} · ${esc(j.location)}</div>
      <div class="tags"><span class="tag">${esc(j.category)}</span><span class="tag">${esc(j.type)}</span>${j.salary ? `<span class="tag green">${esc(j.salary)}</span>` : ""}</div>
      <p class="desc">${esc(j.description)}</p>
      <div class="actions">
        <button class="btn" data-act="details" data-id="${j.id}">Details</button>
        <button class="btn primary" data-act="apply" data-id="${j.id}" ${applied ? "disabled" : ""}>${applied ? "Applied ✓" : "Apply"}</button>
        <button class="btn star ${saved.has(j.id) ? "on" : ""}" data-act="save" data-id="${j.id}" aria-label="Save job" title="Save job">★</button>
      </div></article>`;
  }

  function appHTML(a) {
    const j = jobs.find((x) => x.id === a.jobId);
    return `<article class="card"><h3>${esc(j ? j.title : "Removed job")}</h3>
      <div class="company">${esc(j ? j.company : "")}</div>
      <div class="tags"><span class="tag green">Submitted ${new Date(a.date).toLocaleDateString()}</span></div>
      <p class="desc">${esc(a.name)} (${esc(a.email)}) ${a.note ? "· " + esc(a.note) : ""}</p></article>`;
  }

  function render() {
    const list = $("#list");
    document.querySelectorAll(".link[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    $("#savedCount").textContent = saved.size;
    $("#appCount").textContent = applications.length;
    $("#viewTitle").textContent = { jobs: "Open positions", saved: "Saved jobs", applications: "My applications" }[view];
    if (view === "applications") {
      list.innerHTML = applications.map(appHTML).join("");
      $("#count").textContent = `${applications.length} application${applications.length === 1 ? "" : "s"}`;
      $("#empty").textContent = "You haven't applied to any jobs yet.";
      $("#empty").hidden = applications.length > 0;
      return;
    }
    const items = filtered();
    list.innerHTML = items.map(cardHTML).join("");
    $("#count").textContent = `${items.length} job${items.length === 1 ? "" : "s"}`;
    $("#empty").textContent = view === "saved" ? "No saved jobs yet. Tap the star on a job to save it." : "No jobs match your search.";
    $("#empty").hidden = items.length > 0;
  }

  function showDetails(job) {
    $("#jobDetail").innerHTML = `<h3>${esc(job.title)}</h3>
      <p class="company">${esc(job.company)} · ${esc(job.location)}</p>
      <div class="tags"><span class="tag">${esc(job.category)}</span><span class="tag">${esc(job.type)}</span>${job.salary ? `<span class="tag green">${esc(job.salary)}</span>` : ""}</div>
      <p>${esc(job.description)}</p>
      <button class="btn primary" type="button" id="detailApply">Apply now</button>`;
    $("#jobDialog").showModal();
    $("#detailApply").onclick = () => { $("#jobDialog").close(); openApply(job); };
  }

  function openApply(job) {
    currentJob = job;
    $("#applyTitle").textContent = `${job.title} at ${job.company}`;
    $("#applyDialog").showModal();
  }

  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-close]");
    if (closeBtn) closeBtn.closest("dialog").close();
    const nav = e.target.closest("[data-view]");
    if (nav) { view = nav.dataset.view; render(); }
    const act = e.target.closest("[data-act]");
    if (!act) return;
    const job = jobs.find((j) => j.id === Number(act.dataset.id));
    if (!job) return;
    if (act.dataset.act === "details") showDetails(job);
    if (act.dataset.act === "apply") openApply(job);
    if (act.dataset.act === "save") {
      saved.has(job.id) ? saved.delete(job.id) : saved.add(job.id);
      persist(); render(); toast(saved.has(job.id) ? "Job saved" : "Removed from saved");
    }
  });

  ["#q", "#category", "#type"].forEach((s) => $(s).addEventListener("input", () => { if (view === "applications") view = "jobs"; render(); }));
  $("#openPost").addEventListener("click", () => $("#postDialog").showModal());
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

  $("#applyForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    applications.push({ jobId: currentJob.id, name: f.get("name").trim(), email: f.get("email").trim(), note: f.get("note").trim(), date: Date.now() });
    persist(); e.target.reset(); $("#applyDialog").close(); render(); toast("Application submitted!");
  });

  $("#postForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const id = jobs.reduce((m, j) => Math.max(m, j.id), 0) + 1;
    jobs = [{ id, title: f.title.trim(), company: f.company.trim(), location: f.location.trim(), salary: f.salary.trim(), category: f.category, type: f.type, description: f.description.trim() }, ...jobs];
    persist(); e.target.reset(); $("#postDialog").close(); view = "jobs"; render(); toast("Job published!");
  });

  fillCategories();
  render();
})();

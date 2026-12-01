"use strict";
// ---------- pages
const PAGES = [
  { id: "dashboard", t: "Dashboard", i: "home" },
  {
    id: "customers",
    t: "Customers",
    i: "users",
    s: "Everyone you can reach, where they came from, and the ways to bring more customers in.",
  },
  { id: "survey-flow", t: "Survey flow", i: "flow" },
  {
    id: "qr",
    t: "QR",
    i: "qr",
    s:
      "Make a QR code with your own questions. A customer scans it and sends a complaint or " +
      "feedback with their details and mobile number. Every form they send shows here.",
  },
  { id: "wheel", t: "Wheel of Fortune", i: "wheel" },
  { id: "kiosk", t: "Kiosks", i: "kiosk" },
  { id: "locations", t: "Locations", i: "pin" },
  {
    id: "divisions",
    t: "Divisions",
    i: "grid",
    s: "The parts of a location: a store, a floor or a department.",
  },
  { id: "portal-settings", t: "Settings", i: "sliders", s: "Your organization, users and languages." },
  { id: "support", t: "Support tickets", i: "buoy", s: "Ask for help and follow your requests." },
];
// The menu, top to bottom: what customers told you, how you ask them, where it runs. Settings and
// support sit at the bottom.
const PG = (id) => PAGES.find((p) => p.id === id),
  NAV = [
    ["Results", ["dashboard", "customers"]],
    ["Collect feedback", ["survey-flow", "qr", "wheel"]],
    ["Stores", ["kiosk", "locations", "divisions"]],
  ],
  FOOT = ["portal-settings", "support"];
// small choices the page remembers for this viewer: which parts are open
const MEM = (() => {
  try {
    return JSON.parse(localStorage.getItem("sg.ui") || "{}") || {};
  } catch (e) {
    return {};
  }
})();
const mem = () => {
  try {
    localStorage.setItem("sg.ui", JSON.stringify(MEM));
  } catch (e) {}
};
function setAcc(id, open) {
  const a = $("#acc-" + id);
  if (!a) return;
  a.classList.toggle("open", open);
  $("#acch-" + id).setAttribute("aria-expanded", String(open));
  $("#accb-" + id).firstElementChild.inert = !open;
  (MEM.acc = MEM.acc || {})[id] = open;
  mem();
}
const REAL = ["dashboard", "customers", "locations", "divisions", "kiosk", "wheel", "survey-flow", "qr"];
function show(id) {
  const p = PG(id) || PAGES[0];
  S.page = p.id;
  if (p.id === "dashboard") render();
  $$(".page").forEach((x) => (x.hidden = true));
  const real = REAL.includes(p.id);
  $(real ? "#p-" + p.id : "#p-next").hidden = false;
  if (!real) {
    $("#nextT").textContent = p.t;
    $("#nextS").textContent = p.s;
    $("#nextI").innerHTML = ic(p.i, 26);
  }
  $$(".nav[data-go]").forEach((b) => {
    const on = b.dataset.go === p.id;
    b.classList.toggle("on", on);
    on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  });
  $("#side").classList.remove("open");
  $("#menubtn").setAttribute("aria-expanded", "false");
  window.scrollTo(0, 0);
  document.title = `${p.t} · Survey Gesture`;
  fitWin();
}
function go(id) {
  if (location.hash.slice(1) === id) show(id);
  else location.hash = id;
}
function initStatic() {
  const nb = (id) => {
    const p = PG(id);
    return `<button type="button" class="nav" data-go="${p.id}">${ic(p.i)}<span>${p.t}</span></button>`;
  };
  $("#nav").innerHTML = NAV.map((g) => `<p class="grp">${g[0]}</p>` + g[1].map(nb).join("")).join("");
  $("#navFoot").innerHTML = FOOT.map(nb).join("");
  $$("[data-ic]").forEach((e) => (e.innerHTML = ic(e.dataset.ic, +e.dataset.s || 18)));
  $("#menubtn").innerHTML = ic("menu");
  if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent))
    $$(".khint").forEach((k) => (k.textContent = "Ctrl K"));
  $$(".acc").forEach((a) => setAcc(a.dataset.acc, !!(MEM.acc && MEM.acc[a.dataset.acc])));
  $$("[data-info]").forEach((e) => (e.outerHTML = info(e.dataset.info)));
  const h = new Date().getHours();
  $("#greet").textContent = `Good ${h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"}, Sample Company`;
}
let toastT;
function toast(m) {
  const t = $("#toast");
  t.textContent = m;
  t.classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("on"), 3200);
}
function closeMenus() {
  $$(".menu").forEach((m) => (m.hidden = true));
  $$(".pop>[aria-expanded=true]").forEach((b) => b.setAttribute("aria-expanded", "false"));
}
let FJ = null;
function act(a) {
  if (!a) return;
  if (a.startsWith("toast:")) toast(a.slice(6));
  else if (a.startsWith("step:")) {
    const id = a.slice(5),
      st = fstep(id);
    if (st.id === "machine" || (st.on && fpath().includes(st))) FLOW.cur = id;
    FLOW.open = st.kind === "start" || st.kind === "end" ? null : id;
    FJ = id;
    renderFlow();
    go("survey-flow");
  } else if (a.startsWith("page:")) go(a.slice(5));
  else if (a.startsWith("qr:")) {
    QRF.tab = a.slice(3);
    renderQR();
    go("qr");
  } else if (a.startsWith("loc:")) {
    S.loc = +a.slice(4);
    render();
    go("dashboard");
    window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" });
  }
}

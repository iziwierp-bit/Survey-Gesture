"use strict";
// ---------- main buttons: default words, the win on hover, an icon that loops
function initWin() {
  $$(".btn.win").forEach((b) => {
    b.setAttribute("aria-label", b.dataset.w0);
    b.innerHTML =
      `<span class="wic">${ic(b.dataset.wi, 18)}</span><span class="wl">` +
      `<span class="w0">${b.dataset.w0}</span>` +
      `<span class="w1" aria-hidden="true">${b.dataset.w1.replace("{n}", D.devices.length)}` +
      `</span></span>`;
  });
  fitWin();
}
function fitWin() {
  $$(".btn.win").forEach((b) => {
    const l = b.querySelector(".wl");
    if (!l || !b.offsetParent) return;
    for (const k of ["w0", "w1"])
      b.style.setProperty(
        "--" + k,
        Math.ceil(l.querySelector("." + k).getBoundingClientRect().width) + 1 + "px",
      );
  });
}
// ---------- quick actions (Command K)
let KO = [],
  KF = [],
  KS = 0,
  KP = null;
function kitems() {
  const it = [],
    add = (g, t, i, run, h) => it.push({ g, t, i, run, h, s: (t + " " + g).toLowerCase() }),
    dash = (f) => () => {
      f();
      render();
      go("dashboard");
    };
  for (const p of PAGES) add("Go to", p.t, p.i, () => go(p.id), S.page === p.id ? "You are here" : "");
  add(
    "See one location",
    "All locations",
    "pin",
    dash(() => (S.loc = -1)),
    S.loc < 0 ? "Showing now" : "",
  );
  L.forEach((l, i) =>
    add(
      "See one location",
      l.name,
      "pin",
      dash(() => (S.loc = i)),
      S.loc === i ? "Showing now" : "",
    ),
  );
  for (const w of WINS)
    add(
      "Change the period",
      w[1],
      "calendar",
      dash(() => (S.win = w[0])),
      S.win === w[0] ? "Showing now" : "",
    );
  for (const st of fpath())
    if (st.kind !== "start" && st.kind !== "end")
      add("Edit a tablet step", st.n, "flow", () => act("step:" + st.id));
  add("Do something", "Export the report", "download", () =>
    toast("Export is not connected in this preview."),
  );
  add("Do something", "Publish the survey to the tablets", "send", () => {
    go("survey-flow");
    toast("Sending changes to the tablets is not connected in this preview.");
  });
  add("Do something", "Play the tablet from the start", "kiosk", () => {
    frestart();
    go("survey-flow");
  });
  add("Do something", "Add a kiosk", "kiosk", () => {
    go("kiosk");
    toast("Adding a kiosk is not connected in this preview. It will create a machine code and a password.");
  });
  return it;
}
function krender() {
  const raw = $("#kq").value,
    q = raw.trim().toLowerCase().split(/\s+/).filter(Boolean);
  KF = KO.filter((a) => q.every((w) => a.s.includes(w)));
  KS = Math.max(0, Math.min(KS, KF.length - 1));
  let g = "";
  $("#klist").innerHTML = KF.length
    ? KF.map(
        (a, i) =>
          (a.g !== g ? ((g = a.g), `<p class="kg" role="presentation">${g}</p>`) : "") +
          `<button type="button" class="ko" role="option" id="ko${i}" ` +
          `aria-selected="${i === KS}" data-ko="${i}" tabindex="-1">${ic(a.i, 18)}` +
          `<span>${esc(a.t)}</span>${a.h ? `<span class="kh">${a.h}</span>` : ""}</button>`,
      ).join("")
    : `<p class="kempty" role="status">Nothing matches “${esc(raw)}”. Try a page, a location ` +
      `or a step.</p>`;
  $("#kq").setAttribute("aria-activedescendant", KF.length ? "ko" + KS : "");
  const x = $("#ko" + KS);
  if (x) x.scrollIntoView({ block: "nearest" });
}
function ksel(i) {
  if (!KF.length) return;
  KS = (i + KF.length) % KF.length;
  $$(".ko").forEach((b, k) => b.setAttribute("aria-selected", String(k === KS)));
  $("#kq").setAttribute("aria-activedescendant", "ko" + KS);
  $("#ko" + KS).scrollIntoView({ block: "nearest" });
}
function kopen() {
  if (!$("#kover").hidden) return;
  closeMenus();
  hideTip();
  KP = document.activeElement;
  KO = kitems();
  KS = 0;
  $("#kq").value = "";
  $("#kover").hidden = false;
  document.documentElement.style.overflow = "hidden";
  krender();
  $("#kq").focus();
}
function kclose(run) {
  if ($("#kover").hidden) return;
  $("#kover").hidden = true;
  document.documentElement.style.overflow = "";
  if (KP && KP.focus) KP.focus();
  KP = null;
  if (run) run();
}

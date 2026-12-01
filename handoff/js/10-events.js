"use strict";
// ---------- events
document.addEventListener("click", (e) => {
  const t = e.target.closest("button,tr.lr");
  if (!$("#kover").hidden) {
    const o = e.target.closest(".ko");
    if (o) kclose(KF[+o.dataset.ko].run);
    else if (e.target.closest("[data-kclose]") || !e.target.closest(".kbox")) kclose();
    return;
  }
  const pill = e.target.closest("#winBtn,#locBtn,#bell");
  if (pill) {
    const m = pill.nextElementSibling,
      open = m.hidden;
    closeMenus();
    m.hidden = !open;
    pill.setAttribute("aria-expanded", String(open));
    return;
  }
  if (!e.target.closest(".menu")) closeMenus();
  if (!t) return;
  if (t.dataset.win) {
    S.win = +t.dataset.win;
    closeMenus();
    render();
    return;
  }
  if (t.dataset.reason !== undefined) {
    S.reason = +t.dataset.reason;
    render();
    return;
  }
  if (t.dataset.loc !== undefined) {
    const i = +t.dataset.loc;
    S.loc = S.loc === i ? -1 : i;
    closeMenus();
    render();
    if (S.page !== "dashboard") go("dashboard");
    e.stopPropagation();
    return;
  }
  if (t.dataset.kopen !== undefined) {
    kopen();
    return;
  }
  if (t.classList.contains("acch")) {
    const id = t.closest(".acc").dataset.acc;
    setAcc(id, t.getAttribute("aria-expanded") !== "true");
    return;
  }
  if (t.id === "attnMore") {
    $("#attn").classList.toggle("all");
    render();
    return;
  }
  if (t.dataset.go) {
    closeMenus();
    go(t.dataset.go);
    return;
  }
  if (t.dataset.act !== undefined) {
    closeMenus();
    act(t.dataset.act);
    return;
  }
  if (t.dataset.toast) {
    toast(t.dataset.toast);
    return;
  }
  if (t.id === "clear") {
    S.loc = -1;
    render();
    return;
  }
  if (t.id === "export") {
    toast("Export is not connected in this preview.");
    return;
  }
  if (t.id === "ar") {
    toast("The Arabic version comes after you approve the English one.");
    return;
  }
  if (t.id === "menubtn") {
    const o = $("#side").classList.toggle("open");
    t.setAttribute("aria-expanded", String(o));
    return;
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("#kover").hidden ? kopen() : kclose();
    return;
  }
  if (!$("#kover").hidden) {
    if (e.key === "Escape") {
      e.preventDefault();
      kclose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      ksel(KS + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      ksel(KS - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (KF[KS]) kclose(KF[KS].run);
    } else if (e.key === "Tab") {
      e.preventDefault();
      $("#kq").focus();
    }
    return;
  }
  if (e.key === "Escape") closeMenus();
});
$("#kq").addEventListener("input", () => {
  KS = 0;
  krender();
});
$("#klist").addEventListener("mousemove", (e) => {
  const o = e.target.closest(".ko");
  if (o && +o.dataset.ko !== KS) ksel(+o.dataset.ko);
});
addEventListener("resize", fitWin);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWin);
const chart = $("#chart");
const pick = (e) => {
  const r = $("#plot").getBoundingClientRect(),
    i = Math.floor(((e.clientX - r.left) / r.width) * CH.n);
  hover(i < 0 || i >= CH.n ? -1 : i);
};
chart.addEventListener("pointermove", pick);
chart.addEventListener("pointerdown", pick);
chart.addEventListener("pointerleave", () => hover(-1));
const tip = $("#tip");
let tipEl = null;
// The tooltip is built from text, never from HTML: its words can come from labels an admin typed.
function showTip(el) {
  tipEl = el;
  tip.textContent = "";
  if (el.dataset.tt) {
    const b = document.createElement("b");
    b.textContent = el.dataset.tt;
    tip.append(b);
  }
  const sp = document.createElement("span");
  sp.textContent = el.dataset.tip;
  tip.append(sp);
  tip.classList.add("on");
  const r = el.getBoundingClientRect(),
    w = tip.offsetWidth,
    h = tip.offsetHeight;
  let x = r.left + r.width / 2 - w / 2,
    y = r.top - h - 10;
  x = Math.max(8, Math.min(innerWidth - w - 8, x));
  if (y < 8) y = r.bottom + 10;
  tip.style.left = x + "px";
  tip.style.top = y + "px";
}
function hideTip() {
  tipEl = null;
  tip.classList.remove("on");
}
document.addEventListener("mouseover", (e) => {
  const el = e.target.closest("[data-tip]");
  if (el) {
    if (el !== tipEl) showTip(el);
  } else if (tipEl) hideTip();
});
document.addEventListener("focusin", (e) => {
  const el = e.target.closest("[data-tip]");
  if (el) showTip(el);
});
document.addEventListener("focusout", hideTip);
addEventListener("scroll", hideTip, { passive: true });
addEventListener("hashchange", () => {
  show(location.hash.slice(1));
  if (FJ && S.page === "survey-flow") {
    const r = $(`[data-frow="${FJ}"]`);
    FJ = null;
    if (r) requestAnimationFrame(() => r.scrollIntoView({ block: "center" }));
  }
});

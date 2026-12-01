"use strict";
// ---------- Stores: locations, the divisions inside them, and the kiosks inside a division. A
// location is a branch or a city. A division is a part of a location: a store, a floor or a
// department. A kiosk is one tablet, and it sits in one division. The locations and kiosks that
// have answers come from the sample data (D.locs, D.devices). What the admin adds here lives in
// this preview only and has no answers yet.
const SMODE = ["Touch and camera", "Only touch", "Only camera"],
  SPAGE = { loc: "locations", div: "divisions", kiosk: "kiosk" };
const SWORD = {
  loc: ["New location", "Add location", "It shows in Locations, ready for its first division."],
  div: ["New division", "Add division", "It shows under its location, ready for its first kiosk."],
  kiosk: ["New kiosk", "Create kiosk", "The system makes a machine code and a password for the tablet."],
};
// open = the add form that is open (loc, div, kiosk). f = what is typed in it. pw = the one
// password on show: {id, v}. modeFor = the kiosk whose answer mode is being changed. seq feeds new
// ids and sample passwords.
const ST = {
  open: null,
  err: "",
  f: { loc: "", div: "", n: "", mode: 0 },
  locs: [],
  divs: [],
  kiosks: [],
  pw: null,
  modeFor: null,
  seq: 0,
};
// the sample: 5 locations, 6 divisions, 8 kiosks. DIVOF says which division of its location each
// kiosk sits in.
(function () {
  const CODE = ["RUH", "JED", "DMM", "MAK", "MED"],
    DIVOF = [[0, 0], [0, 1], [0, 0], [0], [0]],
    MODE = [0, 0, 1, 0, 0, 2, 0, 0];
  let kp = 0;
  L.forEach((l, i) => {
    const part = D.devices.slice(kp, kp + l.kn),
      done = alloc(
        l.r,
        part.map((d) => d.t),
      ),
      nd = Math.max(...DIVOF[i]) + 1;
    ST.locs.push({ id: "l" + i, n: l.name, code: CODE[i], kc: part.length });
    for (let j = 0; j < nd; j++) ST.divs.push({ id: `d${i}_${j}`, loc: "l" + i, n: `Store ${j + 1}` });
    part.forEach((d, j) =>
      ST.kiosks.push({
        id: "k" + (kp + j),
        div: `d${i}_${DIVOF[i][j]}`,
        n: d.n.split(" · ")[1] || d.n,
        code: `${CODE[i]}-0${j + 1}`,
        mode: MODE[kp + j],
        on: d.on,
        t: done[j],
      }),
    );
    kp += l.kn;
  });
})();
const sloc = (id) => ST.locs.find((l) => l.id === id),
  sdiv = (id) => ST.divs.find((d) => d.id === id),
  skiosk = (id) => ST.kiosks.find((k) => k.id === id);
const sdivsOf = (l) => ST.divs.filter((d) => d.loc === l),
  skiosksOf = (d) => ST.kiosks.filter((k) => k.div === d);
const ssame = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const smany = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
// a sample password. It is shown once and never kept on the page.
const spw = () => {
  ST.seq++;
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ",
    n = ST.seq * 7919 + 4421;
  return (
    A[n % 23] +
    A[(n >> 3) % 23] +
    String(n % 10000).padStart(4, "0") +
    "-" +
    A[(n >> 5) % 23] +
    String((n * 3) % 100).padStart(2, "0")
  );
};
// a short code for a new location: three letters of its name, different from every other location
const scode = (n) => {
  let c = (n.toUpperCase().replace(/[^A-Z]/g, "") + "LOC").slice(0, 3),
    k = 1;
  while (ST.locs.some((l) => l.code === c)) c = c.slice(0, 2) + (k++ % 10);
  return c;
};
// one add form. Only the form that is open is drawn; the others are emptied.
function sform(kind) {
  const box = $("#sform-" + kind);
  if (!box) return;
  if (ST.open !== kind) {
    box.innerHTML = "";
    return;
  }
  const f = ST.f,
    W = SWORD[kind],
    opt = (a, cur) =>
      a.map((x) => `<option value="${x.id}"${x.id === cur ? " selected" : ""}>${esc(x.n)}</option>`).join("");
  const locSel =
    `<label class="lbl">Location` +
    `<select class="inp" data-sf="loc">${opt(ST.locs, f.loc)}</select></label>`;
  let h,
    ok = true,
    hint = W[2];
  if (kind === "loc")
    h =
      `<label class="lbl">Name of the location<input class="inp" data-sf="n" ` +
      `value="${esc(f.n)}" placeholder="A city or a branch" autocomplete="off"></label>`;
  else if (kind === "div")
    h =
      locSel +
      `<label class="lbl">Name of the division<input class="inp" data-sf="n" ` +
      `value="${esc(f.n)}" placeholder="A store, a floor or a department" ` +
      `autocomplete="off"></label>`;
  else {
    const dv = sdivsOf(f.loc);
    ok = dv.length > 0;
    if (!ok) hint = `${sloc(f.loc).n} has no division yet. Add a division first.`;
    h =
      locSel +
      `<label class="lbl">Division<select class="inp" data-sf="div"${ok ? "" : " disabled"}>` +
      (ok ? opt(dv, f.div) : "<option>No division yet</option>") +
      `</select></label><label class="lbl">Name of the kiosk<input class="inp" data-sf="n" ` +
      `value="${esc(f.n)}" placeholder="Such as Kiosk 3, or where it stands" ` +
      `autocomplete="off"></label>` +
      `<div class="fby"><span>Customers answer by</span>` +
      `<div class="seg" role="group" aria-label="How customers answer">` +
      SMODE.map(
        (m, i) => `<button type="button" aria-pressed="${f.mode === i}" data-smode="${i}">${m}</button>`,
      ).join("") +
      `</div></div>`;
  }
  box.innerHTML =
    `<section class="card addbox" role="group" aria-label="${W[0]}">` +
    `<h2 class="q">${W[0]}</h2><div class="agrid">${h}</div>` +
    (ST.err ? `<p class="serr" role="alert">${esc(ST.err)}</p>` : "") +
    `<div class="foot"><p class="mu sm">${esc(hint)}</p><div class="acts">` +
    `<button class="ghost" type="button" data-sclose style="margin:0">Cancel</button>` +
    `<button class="btn" type="button" data-sadd="${kind}" data-ok="${ok ? 1 : 0}"` +
    (ok && f.n.trim() ? "" : " disabled") +
    `>${W[1]}</button></div></div></section>`;
}
// open a form. pre = {loc, div}: the place it is opened for, when it is opened from a row.
function sopen(kind, pre) {
  pre = pre || {};
  ST.open = kind;
  ST.err = "";
  ST.f = { loc: pre.loc || ST.locs[0].id, div: pre.div || "", n: "", mode: 0 };
  if (kind === "kiosk" && !ST.f.div) {
    const d = sdivsOf(ST.f.loc)[0];
    ST.f.div = d ? d.id : "";
  }
  Object.keys(SPAGE).forEach(sform);
  const b = $("#sform-" + kind),
    first = b && b.querySelector(kind === "loc" || pre.loc ? 'input[data-sf="n"]' : 'select[data-sf="loc"]');
  if (first) first.focus({ preventScroll: false });
}
// close the form. back = give the keyboard focus back to the button that opened it.
function sclose(back) {
  const k = ST.open;
  if (!k) return;
  ST.open = null;
  ST.err = "";
  Object.keys(SPAGE).forEach(sform);
  if (back) {
    const b = $(`#p-${SPAGE[k]} [data-sopen="${k}"]`);
    if (b) b.focus();
  }
}
function sfail(kind, msg) {
  ST.err = msg;
  sform(kind);
  const i = $(`#sform-${kind} input[data-sf="n"]`);
  if (i) {
    i.focus();
    i.select();
  }
}
function sadd(kind) {
  const f = ST.f,
    n = f.n.trim();
  if (!n || ST.open !== kind) return;
  if (kind === "loc") {
    const x = ST.locs.find((l) => ssame(l.n, n));
    if (x) {
      sfail(kind, `There is already a location called ${x.n}.`);
      return;
    }
    ST.locs.push({ id: "ln" + ++ST.seq, n, code: scode(n), kc: 0, added: 1 });
  } else if (kind === "div") {
    const x = sdivsOf(f.loc).find((d) => ssame(d.n, n));
    if (x) {
      sfail(kind, `${sloc(f.loc).n} already has a division called ${x.n}.`);
      return;
    }
    ST.divs.push({ id: "dn" + ++ST.seq, loc: f.loc, n, added: 1 });
  } else {
    const d = sdiv(f.div);
    if (!d) return;
    const l = sloc(d.loc);
    l.kc++;
    const id = "kn" + ++ST.seq;
    ST.kiosks.push({
      id,
      div: d.id,
      n,
      code: `${l.code}-${String(l.kc).padStart(2, "0")}`,
      mode: f.mode,
      on: false,
      wait: 1,
      t: 0,
    });
    ST.pw = { id, v: spw() };
  }
  sclose(true);
  renderStores();
  toast(`${n} is added. It stays in this preview only.`);
}
function sdel(what, id) {
  if (what === "div") {
    if (skiosksOf(id).length) return;
    ST.divs = ST.divs.filter((d) => d.id !== id);
  } else {
    const k = skiosk(id);
    if (!k || !k.wait) return;
    ST.kiosks = ST.kiosks.filter((x) => x.id !== id);
    if (ST.pw && ST.pw.id === id) ST.pw = null;
  }
  renderStores();
}
// the divisions, each under its location
function renderDivs() {
  let h = "";
  ST.locs.forEach((l) => {
    const dv = sdivsOf(l.id);
    h +=
      `<tr class="sgrp" data-loc="${l.id}"><td colspan="5"><span class="b">${esc(l.n)}</span>` +
      `<span class="mu sm">` +
      (dv.length ? smany(dv.length, "division") : "No division yet") +
      `</span>` +
      (dv.length
        ? ""
        : `<button class="ghost" type="button" data-sdivfor="${l.id}" style="margin:0">Add a ` +
          `division</button>`) +
      `</td></tr>`;
    dv.forEach((d) => {
      const ks = skiosksOf(d.id),
        done = ks.reduce((n, k) => n + (k.t || 0), 0),
        off = ks.filter((k) => !k.on && !k.wait).length,
        wait = ks.filter((k) => k.wait).length;
      h +=
        `<tr data-div="${d.id}" data-locname="${esc(l.n)}" data-kiosks="${ks.length}" ` +
        `data-done="${done}"><td><span class="dn b">${esc(d.n)}</span></td><td>` +
        (ks.length
          ? smany(ks.length, "kiosk") +
            (off ? `<span class="mu">, ${off} offline</span>` : "") +
            (wait ? `<span class="mu">, ${wait} waiting</span>` : "")
          : '<span class="mu">No kiosk yet</span>') +
        `</td><td>` +
        (done ? fmt(done) : '<span class="mu">No answers yet</span>') +
        `</td>` +
        `<td>` +
        `<button class="ghost" type="button" data-skiosk="${d.id}" style="margin:0">Add a kiosk` +
        `</button></td><td>` +
        `<button class="ghost sdel" type="button" data-sdel="div:${d.id}" style="margin:0"` +
        (ks.length
          ? ' aria-disabled="true" data-tt="It holds kiosks" data-tip="Remove its kiosks first. A ' +
            'division with kiosks cannot be removed."'
          : "") +
        `>Remove</button></td></tr>`;
    });
  });
  $("#divRows").innerHTML = h;
}
function renderKiosks() {
  const on = ST.kiosks.filter((k) => k.on).length,
    wait = ST.kiosks.filter((k) => k.wait).length;
  $("#devSum").textContent =
    `${on} of ${ST.kiosks.length} kiosks are online right now.` +
    (wait
      ? ` ${wait} ` + (wait === 1 ? "is waiting for its tablet" : "are waiting for their tablets") + `.`
      : "") +
    ` Each tablet signs in once with its machine code and password.`;
  $("#devs").innerHTML = ST.kiosks
    .map((k) => {
      const d = sdiv(k.div),
        l = sloc(d.loc),
        pw = ST.pw && ST.pw.id === k.id ? ST.pw.v : "";
      return (
        `<section class="card dev lift${k.wait ? " wait" : ""}" data-kiosk="${k.id}">` +
        `<div class="kl"><span class="kic">${ic("kiosk", 18)}</span>` +
        `<span class="kn">${esc(l.n)} · ${esc(k.n)}</span></div>` +
        `<div class="kr"><span class="mu">Division</span>` +
        `<span class="b">${esc(d.n)}</span></div>` +
        `<div class="kr"><span class="mu">Status</span>` +
        (k.wait
          ? '<span class="st wt"><i></i>Waiting for the tablet</span>'
          : `<span class="st${k.on ? "" : " off"}">` +
            `<i></i>${k.on ? "Online" : "Offline since 09:12"}</span>`) +
        `</div>` +
        `<div class="kr" data-tt="Machine code" data-tip="Typed into the tablet once, on its ` +
        `first screen, together with the password."><span class="mu">Machine code</span>` +
        `<span class="b kcode">${k.code}</span></div>` +
        `<div class="kr" data-tt="How customers answer" data-tip="Touch and camera, only ` +
        `touch, or only camera. The tablet shows the matching screens.">` +
        `<span class="mu">Answer by</span><span class="b">${SMODE[k.mode]}</span></div>` +
        `<div class="kr"><span class="mu">Finished this month</span>` +
        `<span class="b">${k.t ? fmt(k.t) : k.wait ? "None yet" : "0"}</span></div>` +
        (pw
          ? `<div class="pwbox" role="status"><span class="mu sm">Password, shown once</span>` +
            `<span class="pwv">${pw}</span><span class="mu sm">Type the machine code and this ` +
            `password on the tablet's first screen.</span>` +
            `<button class="ghost" type="button" data-spwok="${k.id}">I have typed it in</button>` +
            `</div>`
          : "") +
        (ST.modeFor === k.id
          ? `<div class="seg" role="group" aria-label="How customers answer">` +
            SMODE.map(
              (m, i) =>
                `<button type="button" aria-pressed="${k.mode === i}" data-skmode="${k.id}:${i}">${m}` +
                `</button>`,
            ).join("") +
            `</div>`
          : "") +
        `<div class="foot">` +
        `<button class="ghost" type="button" data-sreset="${k.id}">Reset password</button>` +
        `<button class="ghost" type="button" data-smodefor="${k.id}" ` +
        `aria-expanded="${ST.modeFor === k.id}">Change mode</button>` +
        (k.wait ? `<button class="ghost sdel" type="button" data-sdel="kiosk:${k.id}">Remove</button>` : "") +
        `</div></section>`
      );
    })
    .join("");
}
// locations the admin added: a row for each under the sample locations (called after every drawing
// of that list)
function renderNewLocs() {
  const tb = $("#locRows2");
  if (!tb) return;
  $$("#locRows2 tr.newloc").forEach((r) => r.remove());
  tb.insertAdjacentHTML(
    "beforeend",
    ST.locs
      .filter((l) => l.added)
      .map(
        (l) =>
          `<tr class="newloc" data-loc="${l.id}"><td><span class="b">${esc(l.n)}</span></td>` +
          `<td colspan="4"><span class="mu">No answers yet. ` +
          (sdivsOf(l.id).length ? smany(sdivsOf(l.id).length, "division") : "No division yet") +
          `.</span></td><td><button class="ghost" type="button" data-sdivfor="${l.id}" ` +
          `style="margin:0">Add a division</button></td></tr>`,
      )
      .join(""),
  );
}
function renderStores() {
  renderDivs();
  renderKiosks();
  renderNewLocs();
  Object.keys(SPAGE).forEach(sform);
}
// show a page at once and open one of its forms (go() alone would show the page a moment later)
function sgoOpen(kind, pre) {
  const id = SPAGE[kind];
  if (location.hash.slice(1) !== id) location.hash = id;
  show(id);
  sopen(kind, pre);
}
document.addEventListener("click", (e) => {
  const t = e.target.closest(
    "[data-sopen],[data-sclose],[data-sadd],[data-smode],[data-sdel],[data-skiosk]," +
      "[data-sdivfor],[data-sreset],[data-spwok],[data-smodefor],[data-skmode]",
  );
  if (!t) return;
  const d = t.dataset;
  if (t.getAttribute("aria-disabled") === "true") return; // shown as not available: the tooltip says why
  if (d.sopen) {
    ST.open === d.sopen ? sclose(true) : sopen(d.sopen);
  } else if ("sclose" in d) sclose(true);
  else if (d.sadd) sadd(d.sadd);
  else if (d.smode) {
    ST.f.mode = +d.smode;
    sform("kiosk");
    const b = $(`#sform-kiosk [data-smode="${d.smode}"]`);
    if (b) b.focus();
  } else if (d.sdel) {
    const m = d.sdel.split(":");
    sdel(m[0], m[1]);
  } else if (d.skiosk) {
    const v = sdiv(d.skiosk);
    if (v) sgoOpen("kiosk", { loc: v.loc, div: v.id });
  } else if (d.sdivfor) sgoOpen("div", { loc: d.sdivfor });
  else if (d.sreset) {
    ST.pw = { id: d.sreset, v: spw() };
    renderKiosks();
  } else if (d.spwok) {
    ST.pw = null;
    renderKiosks();
  } else if (d.smodefor) {
    ST.modeFor = ST.modeFor === d.smodefor ? null : d.smodefor;
    renderKiosks();
    const b = $(
      `#devs [data-kiosk="${d.smodefor}"] ` + (ST.modeFor ? '.seg [aria-pressed="true"]' : "[data-smodefor]"),
    );
    if (b) b.focus();
  } else if (d.skmode) {
    const m = d.skmode.split(":"),
      k = skiosk(m[0]);
    if (k) k.mode = +m[1];
    ST.modeFor = null;
    renderKiosks();
    const b = $(`#devs [data-kiosk="${m[0]}"] [data-smodefor]`);
    if (b) b.focus();
  }
});
// typing does not draw the form again, so the field keeps its focus: only the button and the
// message follow
document.addEventListener("input", (e) => {
  const t = e.target;
  if (!t.dataset || t.dataset.sf !== "n" || !ST.open) return;
  ST.f.n = t.value;
  const b = $(`#sform-${ST.open} [data-sadd]`);
  if (b) b.disabled = !(t.value.trim() && b.dataset.ok === "1");
  const m = $(`#sform-${ST.open} .serr`);
  if (m) {
    m.remove();
    ST.err = "";
  }
});
document.addEventListener("change", (e) => {
  const t = e.target,
    k = ST.open;
  if (!k || !t.dataset || !t.matches("select[data-sf]")) return;
  if (t.dataset.sf === "loc") {
    ST.f.loc = t.value;
    if (k === "kiosk") {
      const d = sdivsOf(t.value)[0];
      ST.f.div = d ? d.id : "";
    }
    ST.err = "";
    sform(k);
    const s = $(`#sform-${k} select[data-sf="loc"]`);
    if (s) s.focus();
  } else ST.f.div = t.value;
});
document.addEventListener("keydown", (e) => {
  if (!ST.open) return;
  if (e.key === "Escape") {
    e.preventDefault();
    sclose(true);
  } else if (e.key === "Enter" && e.target.matches && e.target.matches('input[data-sf="n"]')) {
    e.preventDefault();
    sadd(ST.open);
  }
});

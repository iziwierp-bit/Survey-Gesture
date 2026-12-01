"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const IC = {
  home:
    '<path d="M3.5 10.8 12 3.8l8.5 7V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-5.7H9.2v5.7H5A1.5 1.5 ' +
    '0 0 1 3.5 19z"/>',
  pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  grid:
    '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/>' +
    '<rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/>' +
    '<rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/>' +
    '<rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
  kiosk: '<rect x="5.5" y="3" width="13" height="14" rx="2.2"/><path d="M12 17v4M8.5 21h7"/>',
  qr:
    '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/>' +
    '<rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/>' +
    '<rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/>' +
    '<path d="M13.5 13.5h2.6v2.6M20 13.5v2.6M13.5 20h2.6M17.4 17.4H20V20"/>',
  wheel:
    '<g class="spin"><g stroke="none">' +
    '<path fill="#1F68FC" d="M12 12.5V4.2a8.3 8.3 0 0 1 7.19 4.15z"/>' +
    '<path fill="#8B5CF6" d="M12 12.5l7.19-4.15a8.3 8.3 0 0 1 0 8.3z"/>' +
    '<path fill="#E54BC4" d="M12 12.5l7.19 4.15A8.3 8.3 0 0 1 12 20.8z"/>' +
    '<path fill="#F2A93B" d="M12 12.5v8.3a8.3 8.3 0 0 1-7.19-4.15z"/>' +
    '<path fill="#7FA6FD" d="M12 12.5l-7.19 4.15a8.3 8.3 0 0 1 0-8.3z"/>' +
    '<path fill="#C3D6FE" d="M12 12.5L4.81 8.35A8.3 8.3 0 0 1 12 4.2z"/></g><path d="M12 ' +
    '4.2v16.6M4.81 8.35l14.38 8.3M19.19 8.35 4.81 16.65" stroke="#fff" stroke-width="1"/>' +
    '<circle cx="12" cy="12.5" r="8.3" stroke="#023FBA" stroke-opacity=".28" ' +
    'stroke-width="1"/><circle cx="12" cy="12.5" r="2.5" fill="#fff" stroke="none"/>' +
    '<circle cx="12" cy="12.5" r="1.1" fill="#023FBA" stroke="none"/></g>' +
    '<path d="M9.3 1h5.4L12 7z" fill="currentColor" stroke="#fff" stroke-width="1.3"/>',
  sliders:
    '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/>' +
    '<circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  buoy:
    '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.4"/>' +
    '<path d="M6 6l3.600 3.600M14.400 14.400 18 18M18 6l-3.600 3.600M9.600 14.400 6 18"/>',
  bell: '<path d="M6.500 16.500V11a5.500 5.500 0 0 1 11 0v5.500l1.500 2h-14zM10 20.500a2 2 0 0 0 4 0"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
  chev: '<path d="M6 9.500l6 6 6-6"/>',
  chevr: '<path d="M9.500 6l6 6-6 6"/>',
  download: '<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 20h14"/>',
  users:
    '<circle cx="9" cy="8.5" r="3.3"/><path d="M2.800 19.500c.500-3.300 3-5.300 ' +
    "6.200-5.300s5.700 2 6.200 5.300M15.500 5.400a3.300 3.300 0 0 1 0 6.200M17.700 " +
    '14.600c1.900.700 3.200 2.400 3.500 4.900"/>',
  msg:
    '<path d="M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 ' +
    '2.500 0 0 1-2.500 2.500H10l-4.500 4v-4A2.500 2.500 0 0 1 4 13.500z"/>',
  alert: '<path d="M12 4.500 20.500 19.500h-17zM12 10v4.500M12 17.200v.100"/>',
  smile:
    '<circle cx="12" cy="12" r="8.5"/><path d="M8.300 13.800c.900 1.500 2.200 2.200 3.700 ' +
    '2.200s2.800-.700 3.700-2.200M9 9.800v.200M15 9.800v.200"/>',
  down: '<path d="M3.500 7.500l5.500 5.500 4-4 7.500 7.500M15 16.500h5.500V11"/>',
  star:
    '<path d="M12 3.800l2.500 5.300 5.700.700-4.200 4 1.100 5.700L12 16.700l-5.100 2.800L8 ' +
    '13.800l-4.200-4 5.700-.700z"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8v.1"/>',
  grip:
    '<g fill="currentColor" stroke="none"><circle cx="9" cy="6" r="1.4"/>' +
    '<circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/>' +
    '<circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/>' +
    '<circle cx="15" cy="18" r="1.4"/></g>',
  lock:
    '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2"/>' +
    '<path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  dn: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  fwd: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  camera: '<path d="M4 8.5h3l1.5-2.5h7L17 8.5h3v10H4z"/><circle cx="12" cy="13" r="3.2"/>',
  flow:
    '<rect x="4" y="3.5" width="16" height="4.5" rx="1.5"/>' +
    '<rect x="4" y="9.75" width="16" height="4.5" rx="1.5"/>' +
    '<rect x="4" y="16" width="16" height="4.5" rx="1.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  bottle: '<rect x="7" y="9" width="10" height="11.5" rx="2.5"/><path d="M10 9V6.5h4V9M9.5 4h5v2.5h-5z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  send: '<path d="M21 3 3 10.5l7 3 3 7z"/><path d="M10 13.5 15 9"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',
  pointer: '<path d="M5 3.500l13 8.200-5.600 1.200 3.200 6.400-2.400 1.200-3.200-6.400L5 18z"/>',
};
const ic = (n, s = 20) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
  `stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ` +
  `aria-hidden="true">${IC[n]}</svg>`;
const eyes = (c) =>
  `<ellipse cx="14" cy="16.5" rx="2" ry="2.6" fill="${c}"/>` +
  `<ellipse cx="26" cy="16.5" rx="2" ry="2.6" fill="${c}"/>`;
const ln = (d, c, w = 2.6) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const FACE = {
  Great: [
    "#FFCF3F",
    ln("M11.3 17q2.7-3.4 5.4 0", "#5A2C06") +
      ln("M23.3 17q2.7-3.4 5.4 0", "#5A2C06") +
      '<path d="M11.5 22.5h17c0 5.2-3.8 8.5-8.5 8.5s-8.5-3.3-8.5-8.5z" fill="#7A1E12"/><path ' +
      'd="M15.3 28.3c1.3-1.3 2.9-1.9 4.7-1.9s3.4.6 4.7 1.9c-1.3 1.7-2.9 2.6-4.7 ' +
      '2.6s-3.400-.900-4.700-2.600z" fill="#F2695A"/>',
  ],
  Good: ["#FFCF3F", eyes("#5A2C06") + ln("M12.5 23c2 3.4 4.5 5 7.5 5s5.500-1.600 7.500-5", "#5A2C06")],
  Okay: ["#FFA94D", eyes("#5A2C06") + ln("M14 26.500h12", "#5A2C06")],
  Bad: [
    "#F4695C",
    eyes("#4A0D14") +
      ln("M10.500 11.500l6 2.300", "#4A0D14", 2.2) +
      ln("M29.500 11.500l-6 2.300", "#4A0D14", 2.2) +
      ln("M13.500 29c1.700-3 3.900-4.400 6.500-4.400s4.800 1.400 6.500 4.400", "#4A0D14"),
  ],
};
const face = (k, s = 32) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">` +
  `<circle cx="20" cy="20" r="19" fill="${FACE[k][0]}"/><ellipse cx="15" cy="11" rx="9" ` +
  `ry="5.500" fill="#fff" fill-opacity=".28"/>${FACE[k][1]}</svg>`;
const TIPS = {
  journey: [
    "The tablet survey",
    "How many customers reach each part of the survey. The small number shows how many " +
      "left before that part.",
  ],
  reason: [
    "Reason for not buying",
    "The answers to “What stopped you from buying today?”. Each answer is saved with a " +
      "fixed reason code.",
  ],
  fol: [
    "Follow-up question",
    "The question changes with the reason. Click a reason on the left to see its follow-up answers.",
  ],
  dial: [
    "Emoji question",
    "The share of answers to “How was your visit today?” that were Great or Good. Higher is better.",
  ],
  trend: [
    "Emoji question over time",
    "Each point is the average of the last 3 days, so one quiet day does not bend the " +
      "line. The dotted line is the period before.",
  ],
  who: [
    "Visit type, gender and age",
    "The three details the tablet asks before the questions. Counts every customer who gave them.",
  ],
  number: [
    "Mobile number",
    "Customers who typed their number on the tablet. Offers may go only to those who " +
      "ticked the WhatsApp box.",
  ],
  product: [
    "Product question",
    "Shown only to a returning customer the system recognises, about the product from their last visit.",
  ],
  fb: ["Written comment", "The newest comments from the last screen of the survey."],
  locs: ["Locations", "Your branches, ranked by visit rating. Click a row to see only that location."],
  attn: ["Needs attention", "The few things worth acting on today, most urgent first."],
};
const info = (k) =>
  `<button class="info" type="button" aria-label="${TIPS[k][0]}: ${TIPS[k][1]}" ` +
  `data-tt="${TIPS[k][0]}" data-tip="${TIPS[k][1]}">${ic("info", 18)}</button>`;
const L = D.locs,
  S = { page: "dashboard", loc: -1, win: 24, reason: -1 };
const dt = (d) => new Date(2026, 9, 8 + d),
  dm = (d) => dt(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
  wd = (d) => dt(d).toLocaleDateString("en-GB", { weekday: "long" });
const rng = (a, b) =>
  dt(a).getMonth() === dt(b - 1).getMonth() ? `${dt(a).getDate()} – ${dm(b - 1)}` : `${dm(a)} – ${dm(b - 1)}`;
const WINS = [
  [24, "This month"],
  [14, "Last 14 days"],
  [7, "Last 7 days"],
];
function alloc(total, w) {
  const sw = w.reduce((a, b) => a + b, 0),
    ex = w.map((x) => (total * x) / sw),
    fl = ex.map(Math.floor);
  const rem = total - fl.reduce((a, b) => a + b, 0);
  ex.map((x, i) => [x - fl[i], i])
    .sort((p, q) => q[0] - p[0])
    .slice(0, rem)
    .forEach((p) => fl[p[1]]++);
  return fl;
}
function per(i, a, b) {
  const l = L[i];
  let r = 0,
    s = 0,
    c = 0,
    k = 0;
  for (let d = a; d < b; d++) {
    const x = D.R[i][d];
    r += x;
    s += D.S[i][d];
    c += x * (d < 24 ? l.pc / l.pr : l.c / l.r);
    k += x * l.ks;
  }
  return { r, s, c, k };
}
function rowsFor(N) {
  const a = 48 - N;
  return L.map((l, i) => {
    const c = per(i, a, 48),
      p = per(i, a - N, a),
      pct = c.r ? (100 * c.s) / c.r : 0,
      pp = p.r ? (100 * p.s) / p.r : 0,
      great = Math.round((c.s * l.g) / (l.g + l.gd)),
      okay = Math.round(((c.r - c.s) * l.ok) / (l.ok + l.bad));
    return {
      i,
      name: l.name,
      r: c.r,
      s: c.s,
      c: c.c,
      k: c.k,
      pr: p.r,
      ps: p.s,
      pc: p.c,
      pct,
      pp,
      ch: pct - pp,
      great,
      good: c.s - great,
      okay,
      bad: c.r - c.s - okay,
    };
  });
}
const MONTH = rowsFor(24);
// sample mixes for what each tablet screen collects, one entry per location
const FX = {
  start: [127, 122, 131, 119, 138],
  lost: [
    [30, 45, 25],
    [28, 44, 28],
    [33, 46, 21],
    [27, 43, 30],
    [35, 47, 18],
  ],
  visit: [
    [46, 34, 20],
    [41, 36, 23],
    [52, 31, 17],
    [38, 37, 25],
    [55, 30, 15],
  ],
  gender: [
    [58, 42],
    [49, 51],
    [63, 37],
    [55, 45],
    [66, 34],
  ],
  age: [
    [9, 34, 41, 16],
    [12, 38, 36, 14],
    [8, 30, 44, 18],
    [7, 28, 43, 22],
    [10, 33, 40, 17],
  ],
  num: [64, 68, 57, 61, 52],
  consent: [78, 81, 72, 76, 69],
  known: [41, 44, 35, 48, 30],
  reason: [
    [38, 24, 22, 16],
    [33, 26, 25, 16],
    [44, 22, 20, 14],
    [26, 33, 24, 17],
    [47, 23, 17, 13],
  ],
  fol: [
    [52, 31, 17],
    [61, 39],
    [27, 24, 33, 16],
  ],
  prod: [
    ["Amber Dusk", 30, [52, 30, 12, 6]],
    ["Royal Oud", 24, [58, 27, 10, 5]],
    ["White Musk", 19, [44, 33, 15, 8]],
    ["Rose Attar", 15, [39, 31, 19, 11]],
    ["Citrus Bloom", 12, [35, 30, 22, 13]],
  ],
};
const addv = (a, b) => a.map((x, k) => x + b[k]);
function flowLoc(x) {
  const i = x.i,
    f = x.r,
    st = Math.round((f * FX.start[i]) / 100),
    lost = alloc(st - f, FX.lost[i]),
    s1 = st - lost[0],
    s2 = s1 - lost[1],
    num = Math.round((s2 * FX.num[i]) / 100),
    known = Math.round((num * FX.known[i]) / 100),
    reason = alloc(f, FX.reason[i]),
    pn = alloc(
      Math.round(known * 0.82),
      FX.prod.map((p) => p[1]),
    );
  return {
    st,
    s1,
    s2,
    f,
    num,
    skip: s2 - num,
    consent: Math.round((num * FX.consent[i]) / 100),
    known,
    visit: alloc(s1, FX.visit[i]),
    gender: alloc(s1, FX.gender[i]),
    age: alloc(s1, FX.age[i]),
    reason,
    folR: reason.map((n, k) => alloc(n, FX.fol[folOf(k)])),
    prod: pn.map((n, k) => alloc(n, FX.prod[k][2])),
  };
}
function flowSum(rows) {
  const z = rows.map(flowLoc),
    F = {};
  for (const k of ["st", "s1", "s2", "f", "num", "skip", "consent", "known"])
    F[k] = z.reduce((q, x) => q + x[k], 0);
  for (const k of ["visit", "gender", "age", "reason"])
    F[k] = z.reduce(
      (q, x) => addv(q, x[k]),
      z[0][k].map(() => 0),
    );
  for (const k of ["folR", "prod"])
    F[k] = z[0][k].map((_, j) =>
      z.reduce(
        (q, x) => addv(q, x[k][j]),
        z[0][k][j].map(() => 0),
      ),
    );
  return F;
}
const ids = () => (S.loc < 0 ? L.map((_, i) => i) : [S.loc]);
function model() {
  const N = S.win,
    a = 48 - N,
    rows = rowsFor(N),
    sel = rows.filter((x) => ids().includes(x.i)),
    t = (k) => sel.reduce((q, x) => q + x[k], 0);
  const M = {
    N,
    a,
    rows,
    r: t("r"),
    s: t("s"),
    pr: t("pr"),
    ps: t("ps"),
    c: Math.round(t("c")),
    pc: Math.round(t("pc")),
    k: Math.round(t("k")),
    great: t("great"),
    good: t("good"),
    okay: t("okay"),
    bad: t("bad"),
  };
  M.pct = M.r ? (100 * M.s) / M.r : 0;
  M.pp = M.pr ? (100 * M.ps) / M.pr : 0;
  M.ch = M.pct - M.pp;
  const day = (d) => {
    let r = 0,
      s = 0;
    for (const i of ids()) {
      r += D.R[i][d];
      s += D.S[i][d];
    }
    return [r, s];
  };
  const roll = (d) => {
    let r = 0,
      s = 0;
    for (let k = Math.max(0, d - 2); k <= d; k++) {
      const v = day(k);
      r += v[0];
      s += v[1];
    }
    return r ? (100 * s) / r : M.pct;
  };
  M.days = [];
  for (let d = a; d < 48; d++) M.days.push({ d, r: day(d)[0], v: roll(d), pv: roll(d - N) });
  M.F = flowSum(sel);
  return M;
}
const sign = (v, dec = 1, unit = " pts") =>
  (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(dec) + unit;
const dchip = (v, dec, unit) =>
  `<span class="chip ` + (Math.abs(v) < 0.05 ? "" : v > 0 ? "pos" : "neg") + `">${sign(v, dec, unit)}</span>`;
const prevV = {};
function count(id, to, suf = "") {
  const el = document.getElementById(id);
  if (!el) return;
  const from = prevV[id] ?? 0;
  prevV[id] = to;
  const t0 = performance.now(),
    dur = RM ? 0 : 700;
  (function f(t) {
    const k = dur ? Math.min(1, Math.max(0, (t - t0) / dur)) : 1,
      e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(from + (to - from) * e) + suf;
    if (k < 1) requestAnimationFrame(f);
  })(t0);
}
function smooth(p) {
  const k = p.length;
  if (k < 2) return "";
  const d = [],
    m = [];
  for (let i = 0; i < k - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  m.push(d[0]);
  for (let i = 1; i < k - 1; i++)
    m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  m.push(d[k - 2]);
  let s = `M${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}`;
  for (let i = 0; i < k - 1; i++) {
    const h = p[i + 1][0] - p[i][0];
    s +=
      `C` +
      (p[i][0] + h / 3).toFixed(2) +
      ` ` +
      (p[i][1] + (m[i] * h) / 3).toFixed(2) +
      ` ` +
      (p[i + 1][0] - h / 3).toFixed(2) +
      ` ` +
      (p[i + 1][1] - (m[i + 1] * h) / 3).toFixed(2) +
      ` ${p[i + 1][0].toFixed(2)} ${p[i + 1][1].toFixed(2)}`;
  }
  return s;
}

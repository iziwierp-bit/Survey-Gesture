"use strict";
// ---------- Wheel of Fortune: a lucky draw among the client's customers, built like the survey
// flow. The admin sets the draw up in a step list on the left, tries it on the store tablet in the
// middle, and reads on the right what the system does. One tap on the screen starts the wheel. The
// system picks the winner the moment the wheel starts, and nobody (the admin included) can choose
// one. The wheel carries no names: while it turns, names from the whole list run through a name
// window, so nobody thinks only a few people are in the draw. The tablet never shows a full name, a
// full mobile number or a person's draw code.
const WG = [
  ["The draw", "What it is, who is in it and what they can win."],
  ["On the store screen", "What customers see on the tablet."],
  ["After the draw", "The system does this by itself."],
];
// where the people come from, with sample numbers of people
const WSRC = [
  ["tablet", "Tablet answers", 820],
  ["qr", "QR feedback forms", 310],
  ["list", "Your uploaded list", 110],
];
// sample first names. The preview builds its people from these and a family initial.
const WNAMES = [
    "Noura",
    "Omar",
    "Sara",
    "Faisal",
    "Layla",
    "Khalid",
    "Maha",
    "Yousef",
    "Reem",
    "Ali",
    "Huda",
    "Tariq",
    "Abdulrahman",
    "Mohammed",
    "Fatimah",
    "Hassan",
    "Lina",
    "Sultan",
    "Dana",
    "Bader",
    "Rana",
    "Saad",
    "Jana",
    "Nasser",
    "Aisha",
    "Ibrahim",
    "Salma",
    "Turki",
    "Ghada",
    "Mansour",
    "Hind",
    "Waleed",
    "Shahad",
    "Ziyad",
    "Amal",
    "Rakan",
  ],
  WFAM = "ABDFGHJKMNQRSTWZ";
const WPRIZE_MAX = 5,
  WWIN_MAX = 20,
  WCUT = 12; // prizes in a draw, winners of one prize, letters of a first name on the screen
// one spin: how long the wheel turns (ms), how many full turns it makes, and how long the winner
// stays in the name window before the winner card covers it (ms). The turn is long on purpose: a
// short one feels as if the list was not run through.
const WSPIN = 9000,
  WTURNS = 13,
  WHOLD = 1000;
// the air round the wheel: a soft glow and two rings of light streaks. Each turns a share of the
// wheel's own turn, so it moves while the wheel moves and stops when the wheel stops.
const WAIR = [
  ["wglow", 0.12],
  ["wair", 0.36],
  ["wair b", 0.22],
];
// ready messages for the winner, in the words people in Saudi Arabia use: Mabrook
// (congratulations), Alf Mabrook (a thousand congratulations). The button says Yalla (let's go).
const WMSGS = ["Mabrook!", "Alf Mabrook!", "Congratulations!"];
// confetti: the colours of the product, and how many pieces fall when the winner card opens
const WCONF = ["#1F68FC", "#E54BC4", "#8B5CF6", "#F2A93B", "#7FA6FD"],
  WCONF_N = 28;
const WONE =
  ' aria-disabled="true" data-tt="Always one source" data-tip="A draw needs people. ' +
  'Switch another source on first."';
const WWHY = {
  details: "Every draw has a name and a day.",
  people: "A draw needs people.",
  prizes: "A draw needs at least one prize.",
  rules: "The system always picks the winner.",
  wheel: "The wheel is the draw.",
  win: "Every spin ends by naming its winner.",
};
const WSTUB = {
  people: [
    "users",
    "People is next in line",
    "Everyone in the draw, one row for each mobile number, with where they joined: a " +
      "tablet, a QR form or your uploaded list. You will upload a list here and see who was " +
      "left out: repeated numbers, wrong numbers and staff.",
  ],
};
const WGIFT = (s) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
  `stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
  `<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 ` +
  `1h12a1 1 0 0 0 1-1v-8M12 8S10.5 3 8 3a2.5 2.5 0 0 0 0 5h4zM12 8s1.5-5 4-5a2.5 2.5 0 0 ` +
  `1 0 5h-4z"/></svg>`;
// g = the group in the list: 0 the draw, 1 the store screen, 2 after the draw. lock = cannot be
// switched off. view = what the live tablet shows: wheel, win (the winner card), board, done. k =
// the spin that comes next.
const WH = {
  tab: "draw",
  open: null,
  live: 1,
  view: "wheel",
  spinning: false,
  run: 0,
  rot: 0,
  k: 0,
  won: [],
  pick: null,
  name: "Monthly draw",
  day: "Last Friday of the month, 8:00 pm",
  lic: "",
  msg: "Mabrook!",
  msgar: "ألف مبروك",
  waitq: "The lucky draw starts soon",
  waits: "Answer the survey to join.",
  src: { tablet: 1, qr: 1, list: 1 },
  once: 1,
  past: 0,
  last4: 1,
  confetti: 1,
  sound: 1,
  prizes: [
    { n: "Gift set", w: 1 },
    { n: "Voucher", w: 2 },
    { n: "Discount offer", w: 2 },
  ],
  steps: [
    {
      id: "details",
      g: 0,
      n: "Draw details",
      lock: 1,
      on: 1,
      x:
        "You can make a draw at any time: every month, for a sale, for National Day. It runs " +
        "on the store screens only while it is live.",
    },
    {
      id: "people",
      g: 0,
      n: "People",
      lock: 1,
      on: 1,
      x:
        "People who answer on a tablet or send a QR form join by themselves. Each mobile " +
        "number is in the draw once and gets a private draw code.",
    },
    {
      id: "prizes",
      g: 0,
      n: "Prizes and winners",
      lock: 1,
      on: 1,
      x:
        "You choose how many winners each prize has. The last prize in the list is drawn " +
        "first, so the top prize comes last.",
    },
    {
      id: "rules",
      g: 0,
      n: "Rules",
      lock: 1,
      on: 1,
      x:
        "The system picks every winner by chance, with the same chance for each person. Nobody " +
        "can choose or change a winner.",
    },
    {
      id: "wait",
      g: 1,
      n: "Waiting screen",
      on: 1,
      x: "Shown on the store screen before the draw is live, so customers know how to join.",
    },
    {
      id: "wheel",
      g: 1,
      n: "Wheel",
      lock: 1,
      on: 1,
      x:
        "The system picks the winner the moment the wheel starts. While it turns, names from " +
        "the whole list run through the name window, then it stops on the winner.",
    },
    {
      id: "win",
      g: 1,
      n: "Winner announcement",
      lock: 1,
      on: 1,
      x:
        "The screen shows a first name and the last 4 digits only. The winner gets their draw " +
        "code by WhatsApp, and it is never shown here.",
    },
    {
      id: "board",
      g: 1,
      n: "Winners board",
      on: 1,
      x: "After the last winner the screen lists every prize with its winner, the top prize first.",
    },
    {
      id: "tell",
      g: 2,
      n: "Tell the winner",
      on: 1,
      x:
        "The winner gets a WhatsApp message with the prize, the store, their draw code and the " +
        "last day to collect. The cashier scans the code.",
    },
    {
      id: "again",
      g: 2,
      n: "Draw again",
      on: 0,
      x: "A prize not collected in 7 days goes back on the wheel for a new spin.",
    },
  ],
};
const wstep = (id) => WH.steps.find((s) => s.id === id);
const wcount = () => WSRC.reduce((n, s) => n + (WH.src[s[0]] ? s[2] : 0), 0);
const wfmt = (n) => n.toLocaleString("en-US");
const wplural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
// the spins of one draw, in order: the last prize first, each prize once for each of its winners
const wqueue = () => {
  const q = [];
  for (let i = WH.prizes.length - 1; i >= 0; i--) for (let j = 0; j < WH.prizes[i].w; j++) q.push(i);
  return q;
};
// a first name as the screen shows it: at most WCUT letters
const wshort = (n) => {
  const a = [...String(n)];
  return a.length > WCUT ? a.slice(0, WCUT).join("") + "…" : String(n);
};
// sample person number i of the draw. The last 4 digits differ for every person.
const wfirst = (i) => WNAMES[i % WNAMES.length];
const wperson = (i) => ({
  i,
  first: wfirst(i),
  fam: WFAM[(i * 5 + Math.floor(i / WNAMES.length) * 3) % WFAM.length],
  last4: String((i * 7919 + 4417) % 10000).padStart(4, "0"),
});
const wrand = (n) => Math.floor(Math.random() * n);
const whaswon = (i) => WH.once && WH.won.some((w) => w.i === i);
// preview only: while each person may win once, a first name wins once too, so a tester never takes
// two people for one. The real rule is one prize for each mobile number. It stops when the sample
// names run out.
const wnamewon = (i) => WH.once && WH.won.length < WNAMES.length && WH.won.some((w) => w.first === wfirst(i));
// a person as the name window and the winner card show them: first name and one letter
const wname = (w) => `${wshort(w.first)} ${w.fam}.`;
// the step the tablet is showing right now
const wviewStep = () =>
  !WH.live
    ? wstep("wait").on
      ? "wait"
      : "details"
    : WH.view === "wheel"
      ? "wheel"
      : WH.view === "board"
        ? "board"
        : "win";
const wcol = (t) => {
  const S = [
      [31, 104, 252],
      [139, 92, 246],
      [229, 75, 196],
    ],
    s = Math.min(1.999, t * 2),
    i = Math.floor(s);
  return "rgb(" + S[i].map((x, c) => Math.round(x + (S[i + 1][c] - x) * (s - i))) + ")";
};
function wedit(s) {
  let h = "";
  const note = (i, t) => `<div class="note">${ic(i, 18)}<span>${t}</span></div>`,
    inp = (l, f) => `<label class="lbl">${l}<input class="inp" data-wf="${f}" value="${esc(WH[f])}"></label>`,
    sw = (l, k) =>
      `<div class="swrow"><span>${l}</span><button type="button" class="sw" role="switch" ` +
      `aria-checked="${!!WH[k]}" aria-label="${l}" data-wrule="${k}"></button></div>`;
  if (s.id === "details")
    h =
      inp("Name of the draw", "name") +
      `<div class="wocc" role="group" aria-label="Ready names">` +
      ["Monthly draw", "Sale draw", "National Day draw"]
        .map((o) => `<button type="button" class="chip" data-wocc="${o}">${o}</button>`)
        .join("") +
      `</div>` +
      inp("Draw day and time", "day") +
      inp("Licence number", "lic") +
      note("info", "The licence number shows at the bottom of the store screen.");
  else if (s.id === "people") {
    const one = WSRC.filter((x) => WH.src[x[0]]).length === 1;
    h =
      WSRC.map(
        (x) =>
          `<div class="swrow"><span>${x[1]}<br>` +
          `<span class="mu sm" style="font-weight:500">${wfmt(x[2])} people</span></span><button ` +
          `type="button" class="sw" role="switch" aria-checked="${!!WH.src[x[0]]}" ` +
          `aria-label="${x[1]}" data-wsrc="${x[0]}"` +
          (one && WH.src[x[0]] ? WONE : "") +
          `></button></div>`,
      ).join("") +
      '<button type="button" class="ghost qadd" data-toast="Uploading a file is not ' +
      'connected in this preview.">Upload Excel or CSV</button>' +
      note(
        "info",
        "A list has one row for each person: name and mobile number. Each mobile number is in " +
          "the draw once, and staff numbers stay out.",
      ) +
      note("lock", "Each person gets a private draw code when they join. The store screen never shows it.");
  } else if (s.id === "prizes") {
    const t = wqueue().length;
    h =
      '<div class="lbl">Prizes, the top prize first</div>' +
      WH.prizes
        .map(
          (p, j) =>
            `<div class="orow wpr"><span class="rank">${j + 1}</span>` +
            `<input class="inp" data-wpn="${j}" value="${esc(p.n)}" aria-label="Prize ${j + 1}">` +
            `<button type="button" class="mini" data-wpw="${j}:-1" aria-label="One winner fewer ` +
            `for prize ${j + 1}"` +
            (p.w <= 1 ? " disabled" : "") +
            `>−</button><span class="wnum" tabindex="0" data-tt="Winners" data-tip="How many ` +
            `people win this prize.">${p.w}</span><button type="button" class="mini" ` +
            `data-wpw="${j}:1" aria-label="One winner more for prize ${j + 1}"` +
            (p.w >= WWIN_MAX ? " disabled" : "") +
            `>+</button>` +
            (WH.prizes.length > 1
              ? `<button type="button" class="mini" data-wpdel="${j}" aria-label="Remove ` +
                `prize ${j + 1}">×</button>`
              : "") +
            `</div>`,
        )
        .join("") +
      (WH.prizes.length < WPRIZE_MAX
        ? '<button type="button" class="ghost qadd" data-wpadd="1">+ Add a prize</button>'
        : `<p class="mu sm">${WPRIZE_MAX} prizes is the most this preview holds.</p>`) +
      `<p class="b sm">${wplural(t, "winner")} in all</p>`;
  } else if (s.id === "rules")
    h =
      sw("One prize for each person", "once") +
      sw("Leave out people who won an earlier draw", "past") +
      note(
        "lock",
        "The system picks every winner by chance. Nobody can choose or change a winner, the " +
          "admin included.",
      );
  else if (s.id === "wait") h = inp("Title", "waitq") + inp("Second line", "waits");
  else if (s.id === "wheel")
    h =
      note(
        "pointer",
        "Customers start the wheel with one tap on the screen. It turns for about 9 seconds " +
          "while names from the whole list run through the name window.",
      ) +
      sw("Ticking and winner sound", "sound") +
      note(
        "kiosk",
        "The wheel plays on the tablet only. Connect the tablet to a TV to show it bigger. Set " +
          "the volume on the tablet.",
      );
  else if (s.id === "win")
    h =
      inp("Message", "msg") +
      `<div class="wocc" role="group" aria-label="Ready messages">` +
      WMSGS.map((o) => `<button type="button" class="chip" data-wmsg="${o}">${o}</button>`).join("") +
      `</div><label class="lbl">Arabic line under it` +
      `<input class="inp" data-wf="msgar" dir="rtl" lang="ar" value="${esc(WH.msgar)}">` +
      `</label>` +
      sw("Show the last 4 digits of the mobile number", "last4") +
      sw("Confetti", "confetti") +
      note("lock", "The screen never shows the full name, the full number or the draw code.");
  else if (s.id === "tell")
    h = note(
      "msg",
      "“You won in our lucky draw. Show your draw code at the store before the last day to " +
        "collect.” The system adds the prize, the store, the code and the day.",
    );
  return `<div class="fedit">${h}<p class="mu sm fx">${s.x}</p></div>`;
}
function renderWList() {
  const cur = WH.open || wviewStep(),
    t = wqueue().length,
    on = WSRC.filter((s) => WH.src[s[0]]).length;
  let h = "",
    k = 0;
  const desc = {
    details: WH.name,
    people: `${wfmt(wcount())} people from ${wplural(on, "source")}`,
    prizes: `${wplural(WH.prizes.length, "prize")}, ${wplural(t, "winner")}`,
    rules: WH.once ? "One prize for each person" : "A person can win more than once",
    wait: WH.waitq,
    wheel: WH.sound ? "One tap, with sound" : "One tap, sound off",
    win: WH.msg,
    board: "Every prize with its winner",
    tell: "WhatsApp with the draw code",
    again: "If a prize is not collected",
  };
  WG.forEach((g, gi) => {
    // the store screen has its own switch beside its name: the draw runs there only while it is
    // live
    const right =
      gi === 1
        ? `<span class="swrow" style="gap:8px"><span class="mu sm">Live</span><button ` +
          `type="button" class="sw" role="switch" aria-checked="${!!WH.live}" aria-label="The ` +
          `draw is live on the store screens" data-wlive="1"></button></span>`
        : "";
    h +=
      `<div class="fgh"><div style="flex:1 1 100%;min-width:0"><div class="swrow">` +
      `<p class="eyebrow">${g[0]}</p>${right}</div><p class="mu sm">${g[1]}</p></div></div>`;
    WH.steps
      .filter((s) => s.g === gi)
      .forEach((s) => {
        const open = WH.open === s.id,
          num = s.on ? ++k : "–";
        h +=
          `<div class="frow` +
          (cur === s.id ? " sel" : "") +
          `${s.on ? "" : " off"}" data-wrow="${s.id}"><div class="frh">` +
          `<span class="grip lock" aria-hidden="true"></span>` +
          `<button type="button" class="fname" data-wsel="${s.id}" aria-expanded="${open}">` +
          `<span class="rank">${num}</span><span class="at"><span class="b">${s.n}</span>` +
          `<span class="mu sm">${esc(desc[s.id])}</span></span></button>` +
          (s.lock
            ? `<span class="lockic" tabindex="0" data-tt="Always on" ` +
              `data-tip="${WWHY[s.id]}">${ic("lock", 16)}</span>`
            : `<button type="button" class="sw" role="switch" aria-checked="${!!s.on}" ` +
              `aria-label="${s.n}" data-wsw="${s.id}"></button>`) +
          `</div>${open ? wedit(s) : ""}</div>`;
      });
  });
  $("#wsteps").innerHTML = h;
}
// the wheel: 12 plain slices in the colours of the logo. It carries no names. Fine lines part the
// slices, and a ring of small pegs runs round the edge, so the turn shows and the marker at the top
// has something to tick against. The disc that turns (#wturn) is a picture of its own, so the
// browser turns it smoothly. The rim, the shading and the shine (svg.wrim) stay still, which gives
// the wheel depth.
function wsvg() {
  const R = 100,
    N = 12,
    step = (2 * Math.PI) / N,
    VB = 'viewBox="-112 -112 224 224"',
    P = (a, r) => (r * Math.cos(a)).toFixed(2) + " " + (r * Math.sin(a)).toFixed(2);
  let s = "",
    l = "",
    pegs = "";
  for (let i = 0; i < N; i++) {
    const a0 = i * step - Math.PI / 2 - step / 2,
      a1 = a0 + step;
    s +=
      `<path class="ws" d="M0 0L${P(a0, R)}A${R} ${R} 0 0 1 ${P(a1, R)}Z" fill="` +
      wcol(1 - Math.abs(1 - (2 * i) / N)) +
      `"` +
      (i % 2 ? ' fill-opacity=".84"' : "") +
      `/>`;
    l += `M0 0L${P(a0, R)}`;
  }
  const M = 36;
  for (let i = 0; i < M; i++) {
    const [x, y] = P((i * 2 * Math.PI) / M - Math.PI / 2 - step / 2, 94.6).split(" ");
    pegs += `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.15 : 1.9}"/>`;
  }
  return (
    `<div id="wwheel" role="img" aria-label="The wheel">` +
    `<svg id="wturn" ${VB} style="transform:rotate(${WH.rot}deg)">` +
    `<circle r="100" fill="#fff"/>${s}` +
    `<path d="${l}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".7"/>` +
    `<circle r="89.4" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".5"/>` +
    `<g fill="#fff">${pegs}</g></svg>` +
    `<svg class="wrim" ${VB} aria-hidden="true"><defs>` +
    `<radialGradient id="wdome" cx="50%" cy="42%" r="60%">` +
    `<stop offset="0" stop-color="#fff" stop-opacity=".2"/>` +
    `<stop offset=".58" stop-color="#fff" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="#0B1B4A" stop-opacity=".24"/></radialGradient>` +
    `<radialGradient id="wshine" cx="30%" cy="18%" r="52%">` +
    `<stop offset="0" stop-color="#fff" stop-opacity=".34"/>` +
    `<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="wring" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#1F68FC"/><stop offset=".55" stop-color="#8B5CF6"/>` +
    `<stop offset="1" stop-color="#E54BC4"/></linearGradient></defs>` +
    `<circle r="100" fill="url(#wdome)"/><circle r="100" fill="url(#wshine)"/>` +
    `<circle r="103" fill="none" stroke="#fff" stroke-width="5.4"/>` +
    `<circle r="106.9" fill="none" stroke="url(#wring)" stroke-width="1.5"/></svg></div>`
  );
}
// the glow and the lines of air, each at the share of the turn it has reached
const wairs = () =>
  WAIR.map(
    (a) =>
      `<span class="${a[0]}" data-wk="${a[1]}" aria-hidden="true" style="transform:rotate(` +
      (WH.rot * a[1]).toFixed(1) +
      `deg)"><i></i></span>`,
  ).join("");
function renderWTab() {
  const fresh = WH.fresh;
  WH.fresh = 0;
  const q = wqueue(),
    total = q.length,
    who = (w) => `${esc(w.first)} ${esc(w.fam)}.`;
  const lang =
    '<button type="button" class="tlang" data-toast="The Arabic screens come next, after ' +
    'the English is approved." aria-label="Language: English. Arabic comes next.">' +
    '<span class="on">English</span><span lang="ar">العربية</span></button>';
  const head = `<div class="th"><img src="logo.png" alt="Survey Gesture" width="80" height="30">${lang}</div>`,
    lic = WH.lic.trim() ? `<p class="wlic">Licence no. ${esc(WH.lic.trim())}</p>` : "";
  let b;
  if (!WH.live)
    b = wstep("wait").on
      ? `<div class="tstart" id="wwait"><span class="tmark"><i></i></span>` +
        `<p class="teb">${esc(WH.name)}</p><p class="tq">${esc(WH.waitq)}</p>` +
        `<p class="tsub" style="margin:0">${esc(WH.waits)}</p><div class="wprizes">` +
        WH.prizes.map((p) => `<span class="chip">${esc(p.n)}: ${wplural(p.w, "winner")}</span>`).join("") +
        `</div><p class="tsub" style="margin:0">Draw day: ${esc(WH.day)}</p><div class="tqr">` +
        `<span class="box">${QR}</span>` +
        `<span>Scan to join from your phone.</span></div>${lic}</div>`
      : `<div class="tstart"><span class="tmark"><i></i></span>` +
        `<p class="tq">${esc(WH.name)}</p><p class="tsub" style="margin:0">The tablet shows ` +
        `the survey as usual until the draw is live.</p></div>`;
  else if (WH.view === "board")
    b =
      `<div class="wboard" id="wboard"><p class="teb">${esc(WH.name)}</p>` +
      `<p class="tq" style="font-size:22px;line-height:28px">Our winners</p>` +
      `<div class="wblist">` +
      WH.won
        .slice()
        .sort((x, y) => x.p - y.p)
        .map(
          (w) =>
            `<div class="wbrow"><span class="wgift sm">${WGIFT(16)}</span><div>` +
            `<b>${esc(WH.prizes[w.p].n)}</b>` +
            `<small>${who(w)}${WH.last4 ? `, mobile ending ${w.last4}` : ""}</small></div></div>`,
        )
        .join("") +
      `</div>` +
      `<button type="button" class="tsec" style="align-self:center" data-wnav="restart">Done` +
      `</button>${lic}</div>`;
  else if (WH.view === "done")
    b =
      `<div class="tstart"><span class="tmark"><i></i></span>` +
      `<p class="tq">The draw is finished</p>` +
      `<p class="tsub" style="margin:0">Thank you for joining.</p>` +
      `<button type="button" class="tsec" data-wnav="restart">Done</button>${lic}</div>`;
  else {
    const win = WH.view === "win",
      w = WH.pick,
      dis = win || WH.spinning ? " disabled" : "",
      pz = WH.prizes[q[Math.min(WH.k, total - 1)]];
    b =
      `<div class="tstart wstage">` +
      `<p class="teb">Now drawing, winner ${WH.k + 1} of ${total}</p>` +
      `<p class="tq wpz">${esc(pz.n)}</p><div class="wwrap${win ? " won" : ""}" id="wwrap" ` +
      `style="--wspin:${WSPIN}ms">${wairs()}${wsvg()}<span class="wptr" id="wkick">` +
      `<i></i></span>` +
      `<div class="wroll ${win ? "hit" : "idle"}" id="wroll" aria-hidden="true">` +
      `<span class="wrin"><span class="wnm" id="wrolln">` +
      (win && w ? esc(wname(w)) : `${wfmt(wcount())} people in this draw`) +
      `</span></span></div></div>` +
      `<p class="tsub" id="wsub" style="margin:0">Everyone has the same chance.</p>` +
      `<button type="button" class="tbtn pri wide" data-wspin="tap"${dis}>Yalla, spin!` +
      `</button>${lic}</div>`;
    // the winner card. "fresh" is true only for the first drawing after the wheel stops: then the
    // card comes in and the confetti falls. Later drawings of the same card (the admin typing, a
    // switch) show it still.
    if (win && w) {
      let cf = "";
      for (let i = 0; i < WCONF_N; i++) {
        const y = (i * 53 + 7) % 100;
        cf +=
          `<i style="left:${(i * 37 + 11) % 100}%;top:${y}%;` +
          `background:${WCONF[i % WCONF.length]};rotate:${((i * 47) % 360) - 180}deg;` +
          `--d:${(i * 61) % 700}ms;--f:` +
          -Math.round(y * 6.6 + 60) +
          `px"></i>`;
      }
      b +=
        `<div class="wpop${fresh ? " in" : ""}" id="wpop" role="status">` +
        (WH.confetti ? `<div class="wcf" aria-hidden="true">${cf}</div>` : "") +
        `<div class="wcard"><p class="teb">Winner ${WH.k + 1} of ${total}</p>` +
        `<p class="wcongr">${esc(WH.msg)}</p>` +
        (WH.msgar.trim() ? `<p class="wcongar" lang="ar" dir="rtl">${esc(WH.msgar.trim())}</p>` : "") +
        `<p class="wwin">${esc(wname(w))}</p>` +
        (WH.last4 ? `<p class="wlast">Mobile ending ${w.last4}</p>` : "") +
        `<div class="wprow"><span class="wgift">${WGIFT(20)}</span><div>` +
        `<b>${esc(WH.prizes[w.p].n)}</b>` +
        `<small>Collect it at Jeddah, Store 1</small></div></div>` +
        (wstep("tell").on
          ? '<p class="tsub" style="margin:0">Your draw code is on its way by WhatsApp.</p>'
          : "") +
        `<button type="button" class="tbtn pri wide" data-wnav="next">` +
        (WH.k + 1 < total ? "Next winner" : wstep("board").on ? "See all winners" : "Finish") +
        `${ic("fwd", 14)}</button></div></div>`;
    }
  }
  $("#wtab").innerHTML =
    (WH.live && (WH.view === "wheel" || WH.view === "win") ? head : `<div class="th end">${lang}</div>`) + b;
}
function renderWSide() {
  const s = wstep(WH.open || wviewStep()),
    total = wqueue().length,
    chips = [`${wfmt(wcount())} people in the draw`, `${WH.won.length} of ${wplural(total, "winner")} named`];
  WH.won.forEach((w) =>
    chips.push(
      `${WH.prizes[w.p].n}: ${w.first} ${w.fam}., ` +
        (wstep("tell").on ? "draw code sent by WhatsApp" : "your team calls the winner"),
    ),
  );
  $("#wside").innerHTML =
    `<div><p class="eyebrow">What the system does here</p>` +
    `<p style="margin-top:4px">${s.x}</p></div><div class="hr"></div><div>` +
    `<p class="eyebrow">In this test</p><div class="saved" style="margin-top:8px">` +
    chips.map((x) => `<span class="chip">${esc(x)}</span>`).join("") +
    `</div>` +
    `<p class="mu sm" style="margin-top:8px">Test spins use sample names and are not saved.` +
    `</p></div>`;
}
// the tablet is left alone while the wheel turns, so the turn is not cut short
function wshow() {
  renderWList();
  if (!WH.spinning) renderWTab();
  renderWSide();
  fitTab();
}
function renderWheel() {
  const draw = WH.tab === "draw",
    stub = $("#wstub");
  $$("#p-wheel [data-wtab]").forEach((b) => {
    if (b.closest(".qtabs")) b.setAttribute("aria-pressed", String(b.dataset.wtab === WH.tab));
  });
  for (const sel of ["#wsteps", "#wflow .ftabcol", "#wflow .finfo", "#wflow .facts"]) $(sel).hidden = !draw;
  stub.hidden = draw;
  if (draw) {
    wshow();
    return;
  }
  stub.classList.toggle("empty", WH.tab !== "winners" || !WH.won.length);
  if (WH.tab === "winners") {
    renderWWin(stub);
    return;
  }
  const x = WSTUB[WH.tab];
  stub.innerHTML =
    `<span class="kic">${ic(x[0], 26)}</span><h2 class="q">${x[1]}</h2>` +
    `<p class="mu" style="max-width:460px">${x[2]}</p>` +
    `<button class="btn" type="button" data-wtab="draw">Back to the draw</button>`;
}
// ---------- Winners: the winners of this draw, in the order the wheel picked them. Read only: the
// system picked them, and nobody can add, remove or change one. A row shows a first name, one
// letter and the last 4 digits, as the store screen does. The draw code is never shown. In this
// preview the rows come from the spins of the test run.
function renderWWin(box) {
  const q = wqueue(),
    won = WH.won,
    left = q.slice(won.length),
    tell = wstep("tell").on;
  if (!won.length) {
    box.innerHTML =
      `<span class="kic">${ic("star", 26)}</span><h2 class="q">No winners yet</h2><p ` +
      `class="mu" style="max-width:460px">Start the wheel on the store screen. Each spin ` +
      `adds its winner here, with the prize and the time of the pick.</p>` +
      `<button class="btn" type="button" data-wtab="draw">Go to the draw</button>`;
    return;
  }
  const hm = (d) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    tip = (t, x, l) => `<span class="chip idle" tabindex="0" data-tt="${t}" data-tip="${x}">${l}</span>`;
  const msg = tell
    ? tip(
        "Message to the winner",
        "Sending by WhatsApp is not connected in this preview. In the live system the winner " +
          "gets the prize, the store, their draw code and the last day to collect.",
        "Not sent in this preview",
      )
    : tip(
        "Message to the winner",
        "Tell the winner is switched off in the steps of this draw.",
        "Switched off",
      );
  const got = tip(
    "Prize collected",
    "It changes to Collected when the cashier scans the draw code of the winner.",
    "Not collected yet",
  );
  const rest = [...new Set(left)]
    .map(
      (i) =>
        `${esc(WH.prizes[i].n)}` +
        (left.filter((x) => x === i).length > 1 ? " (" + left.filter((x) => x === i).length + ")" : ""),
    )
    .join(", ");
  box.innerHTML =
    `<div class="foot" style="align-self:stretch"><div><h2 class="q">Who won?</h2><p ` +
    `class="mu sm" style="margin-top:4px">${won.length} of ` +
    wplural(q.length, "winner") +
    ` drawn in this test run of ${esc(WH.name)}.` +
    (left.length ? ` Still to draw: ${rest}.` : " The draw is complete.") +
    `</p></div>` +
    `<button class="ghost" type="button" data-wtab="draw" style="margin:0">Back to the draw` +
    `</button></div>
<div class="tw" style="align-self:stretch"><table class="ctbl"><thead>` +
    `<tr><th>Winner</th><th>Mobile</th><th>Prize</th><th>Picked</th><th>Message</th>` +
    `<th>Prize collected</th></tr></thead><tbody>` +
    won
      .map(
        (w, k) =>
          `<tr data-won="${k}"><td><span class="cn b">${esc(wname(w))}</span></td>` +
          `<td>05•• ••• ${w.last4}</td><td>${esc(WH.prizes[w.p] ? WH.prizes[w.p].n : "–")}</td>` +
          `<td>Today, ${hm(w.t)}</td><td>${msg}</td><td>${got}</td></tr>`,
      )
      .join("") +
    `</tbody></table></div>
<p class="mu sm" style="align-self:stretch">The system picked ` +
    `every winner. Nobody can add, remove or change a winner here. Draw codes are never ` +
    `shown: each winner gets theirs by WhatsApp.</p>`;
}
// the name window works like a reel: the name that was showing leaves at the top while the next one
// comes up from below. Fast names are a blur; as the wheel slows, each name can be read. "land" is
// the winner: it stops with a small bounce. gap is the time until the next name (ms), which sets
// how fast the move is.
function wroll(text, land, gap) {
  const el = $("#wrolln");
  if (!el) return;
  if (!land && el.animate) {
    const old = el.cloneNode(true),
      d = Math.max(50, Math.min((gap || 60) * 0.9, 260));
    old.removeAttribute("id");
    old.className = "wnm wout";
    el.parentNode.appendChild(old);
    old.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "translateY(-105%)", opacity: 0 },
      ],
      { duration: d, easing: "ease-in" },
    ).onfinish = () => old.remove();
    el.textContent = text;
    el.animate(
      [
        { transform: "translateY(105%)", opacity: 0.2 },
        { transform: "none", opacity: 1 },
      ],
      { duration: d, easing: "ease-out" },
    );
    return;
  }
  $$("#wroll .wout").forEach((o) => o.remove());
  el.textContent = text;
  if (land && el.animate)
    el.animate([{ transform: "scale(.8)" }, { transform: "scale(1.16)" }, { transform: "none" }], {
      duration: 480,
      easing: "cubic-bezier(.2,.9,.3,1)",
    });
}
// the marker at the top of the wheel kicks each time a name ticks past, like the flapper of a real
// wheel
function wkick(gap) {
  const m = $("#wkick");
  if (m && m.animate)
    m.animate([{ transform: "none" }, { transform: "rotate(-17deg)", offset: 0.35 }, { transform: "none" }], {
      duration: Math.max(55, Math.min(gap * 0.95, 180)),
      easing: "ease-out",
    });
}
// ---------- sound: a tick for every name that runs past, and a chime for the winner. It is made in
// the browser, so there are no sound files to load. Browsers allow sound only after a touch or a
// click, and the tap that starts the wheel is that touch. Where sound is not available the wheel
// stays silent and the draw runs as usual. n counts the sounds that were really started.
const WSND = { ctx: null, out: null, n: { tick: 0, win: 0 } };
function wsctx() {
  try {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    if (!WSND.ctx) {
      const c = new A(),
        lim = c.createDynamicsCompressor(),
        g = c.createGain();
      g.gain.value = 0.7;
      g.connect(lim);
      lim.connect(c.destination);
      WSND.ctx = c;
      WSND.out = g;
    }
    if (WSND.ctx.state === "suspended") WSND.ctx.resume().catch(() => {});
    return WSND.ctx;
  } catch (e) {
    return null;
  }
}
// one tick: a short, dry click, a little different each time so a run of them does not sound like a
// machine
function wtick(c, out, t) {
  const o = c.createOscillator(),
    g = c.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(1250 + Math.random() * 110, t);
  o.frequency.exponentialRampToValueAtTime(620, t + 0.03);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.3, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.06);
}
// the winner: four notes going up, then the same four together
function wchime(c, out, t) {
  const N = [523.25, 659.25, 783.99, 1046.5];
  const note = (f, at, len, vol) => {
    [
      [f, "triangle", vol],
      [f * 2, "sine", vol * 0.3],
    ].forEach((v) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = v[1];
      o.frequency.value = v[0];
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(v[2], at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(g);
      g.connect(out);
      o.start(at);
      o.stop(at + len + 0.02);
    });
  };
  N.forEach((f, i) => note(f, t + i * 0.09, 0.5, 0.2));
  N.forEach((f) => note(f, t + 0.42, 1.2, 0.13));
}
const WPLAY = { tick: wtick, win: wchime };
// a tick is dropped when the sound is not running yet. The chime waits a moment for it, but never
// plays late.
function wsound(kind) {
  if (!WH.sound) return;
  const c = wsctx();
  if (!c) return;
  const asked = performance.now();
  const play = () => {
    if (c.state !== "running" || performance.now() - asked > 400) return;
    try {
      WPLAY[kind](c, WSND.out, c.currentTime + 0.01);
      WSND.n[kind]++;
    } catch (e) {}
  };
  if (c.state === "running") play();
  else if (kind !== "tick") c.resume().then(play, () => {});
}
// one spin: the system picks first. Then the wheel turns, the air round it moves, the marker ticks,
// and names from the whole list roll through the name window: fast at first, slower near the end.
// The last name is the winner: the window lights up, and the winner card follows.
function wspin() {
  const q = wqueue();
  if (WH.spinning || !WH.live || WH.view !== "wheel" || WH.k >= q.length) return;
  const n = wcount();
  if (WH.once && WH.won.length >= n) return; // nobody is left to win
  let i,
    tries = 0;
  do {
    i = wrand(n);
    tries++;
  } while (whaswon(i) || (tries < 2000 && wnamewon(i))); // the same chance for everyone who can still win
  WH.pick = { ...wperson(i), p: q[WH.k], t: new Date() };
  WH.spinning = true;
  WH.rot += 360 * WTURNS + wrand(360);
  const run = WH.run,
    t0 = performance.now(),
    wrap = $("#wwrap"),
    turn = $("#wturn"),
    box = $("#wroll");
  $$("#wtab [data-wspin]").forEach((b) => {
    b.disabled = true;
  });
  if (turn) turn.style.transform = `rotate(${WH.rot}deg)`;
  $$("#wwrap [data-wk]").forEach((a) => {
    a.style.transform = `rotate(${(WH.rot * a.dataset.wk).toFixed(1)}deg)`;
  });
  const done = () => {
    if (run !== WH.run) return;
    WH.spinning = false;
    WH.won.push(WH.pick);
    WH.view = "win";
    WH.fresh = 1;
    wshow();
    wfocus('[data-wnav="next"]');
  };
  if (WH.sound) wsctx(); // this tap is the touch that lets the browser play sound
  if (RM) {
    wsound("win");
    setTimeout(done, 30);
    return;
  } // reduced motion: no turning, no air and no running names, the winner shows at once
  if (wrap) wrap.classList.add("go");
  if (box) box.className = "wroll go fast";
  const sub = $("#wsub");
  if (sub) sub.textContent = `Shuffling ${wfmt(n)} names`; // says out loud that the whole list is in play
  // a new name every 60 ms for the first 55% of the turn, then slower and slower, about two a
  // second at the end
  const F = 0.55,
    tick = () => {
      if (run !== WH.run) return;
      const e = performance.now() - t0,
        left = WSPIN - e,
        gap = e < WSPIN * F ? 60 : 60 + Math.pow((e - WSPIN * F) / (WSPIN * (1 - F)), 2) * 480;
      if (left <= gap) {
        setTimeout(
          () => {
            if (run !== WH.run) return;
            if (wrap) wrap.classList.replace("go", "won");
            if (box) box.className = "wroll hit now";
            if (sub) sub.textContent = "We have a winner";
            wroll(wname(WH.pick), true);
            wkick(180);
            wsound("win");
            setTimeout(done, WHOLD);
          },
          Math.max(0, left),
        );
        return;
      }
      if (box && gap > 110) box.classList.remove("fast"); // slow enough to read: the blur goes
      wroll(wname(wperson(wrand(n))), false, gap);
      wkick(gap);
      wsound("tick");
      setTimeout(tick, gap);
    };
  tick();
}
function wnext() {
  if (WH.view !== "win") return;
  WH.k++;
  WH.view = WH.k < wqueue().length ? "wheel" : wstep("board").on ? "board" : "done";
  wshow();
  wfocus('[data-wspin],[data-wnav="restart"]');
}
// after the tablet is drawn again, the keyboard focus goes to its next button, unless the person is
// working elsewhere
function wfocus(sel) {
  const a = document.activeElement;
  if (a && a !== document.body && !a.closest("#wtab")) return;
  const b = $("#wtab " + sel.split(",").join(",#wtab "));
  if (b) b.focus({ preventScroll: true });
}
// a new test run. Any change to the people, the prizes or the rules starts one, so earlier test
// winners never mix in.
function wrestart() {
  Object.assign(WH, { k: 0, won: [], view: "wheel", spinning: false, pick: null, run: WH.run + 1 });
  wshow();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest(
    "[data-wtab],[data-wsel],[data-wsw],[data-wlive],[data-wsrc],[data-wpw],[data-wpdel]," +
      "[data-wpadd],[data-wrule],[data-wocc],[data-wmsg],[data-wspin],[data-wnav]",
  );
  if (!t) return;
  const d = t.dataset;
  if (t.getAttribute("aria-disabled") === "true") return; // shown as not available: the tooltip says why
  if (d.wtab) {
    WH.tab = d.wtab;
    renderWheel();
  } else if (d.wsel) {
    WH.open = WH.open === d.wsel ? null : d.wsel;
    wshow();
    if (WH.open)
      requestAnimationFrame(() => {
        const r = $(`[data-wrow="${d.wsel}"]`);
        if (r) r.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" });
      });
  } else if (d.wsw) {
    const s = wstep(d.wsw);
    s.on = s.on ? 0 : 1;
    if (d.wsw === "board" && (WH.view === "board" || WH.view === "done")) WH.view = s.on ? "board" : "done";
    wshow();
  } else if (d.wlive) {
    WH.live = WH.live ? 0 : 1;
    wrestart();
  } else if (d.wsrc) {
    WH.src[d.wsrc] = WH.src[d.wsrc] ? 0 : 1;
    wrestart();
  } else if (d.wpw) {
    const m = d.wpw.split(":"),
      p = WH.prizes[+m[0]];
    if (!p) return;
    p.w = Math.max(1, Math.min(WWIN_MAX, p.w + +m[1]));
    wrestart();
  } else if (d.wpdel) {
    if (WH.prizes.length < 2 || !WH.prizes[+d.wpdel]) return;
    WH.prizes.splice(+d.wpdel, 1);
    wrestart();
  } else if (d.wpadd) {
    if (WH.prizes.length >= WPRIZE_MAX) return;
    WH.prizes.push({ n: `Prize ${WH.prizes.length + 1}`, w: 1 });
    wrestart();
  } else if (d.wrule) {
    WH[d.wrule] = WH[d.wrule] ? 0 : 1;
    if (d.wrule === "once") wrestart();
    else wshow();
  } else if (d.wocc) {
    WH.name = d.wocc;
    wshow();
  } else if (d.wmsg) {
    WH.msg = d.wmsg;
    wshow();
  } else if (d.wspin) wspin();
  else if (d.wnav) {
    if (d.wnav === "restart") wrestart();
    else if (d.wnav === "next") wnext();
  }
});
document.addEventListener("input", (e) => {
  const t = e.target,
    d = t.dataset;
  // only the tablet and the side are drawn again while typing, so the field keeps its focus
  if (d.wf) {
    WH[d.wf] = t.value;
    if (!WH.spinning) renderWTab();
  } else if (d.wpn) {
    const p = WH.prizes[+d.wpn];
    if (p) {
      p.n = t.value;
      if (!WH.spinning) renderWTab();
      renderWSide();
    }
  }
});

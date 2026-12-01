"use strict";
// ---------- survey flow (the tablet steps, in the order of the tablet design)
const RCODE = ["PRICE", "QUALITY", "CHOICE", "BRAND"];
const FOL = [
  {
    k: "Budget buyer",
    when: "the price",
    q: "What would help you most?",
    o: ["A discount on my next visit", "A smaller size at a lower price", "Paying in instalments"],
  },
  {
    k: "Collector",
    when: "not the right choice",
    q: "Shall we send you a private invitation to try new products before launch?",
    o: ["Yes, invite me", "Not now"],
  },
  {
    k: "Visitor",
    when: "quality or brand",
    q: "What were you looking for today?",
    o: ["A brand you do not have", "A lower-priced option", "A longer-lasting perfume", "I was only looking"],
  },
];
const folOf = (r) => (r === 0 ? 0 : r === 2 ? 1 : 2);
const MODES = [
  ["both", "Both", "Gesture and touch", "Customers can raise their fingers or tap the screen."],
  ["touch", "Touch", "Touch only", "Customers tap the screen. The camera stays off."],
  ["gesture", "Gesture", "Gesture only", "Customers raise their fingers. Nobody touches the screen."],
];
const AFTER = [
  "The answers are saved with the location, the kiosk, the date and the reason code",
  "Each answer shows on the dashboard, in the card of its step",
  "Customers who left a number go on the customer list, with their WhatsApp choice",
];
const FG = [
  ["Tablet sign-in", "Once per tablet. The codes come from the Kiosks page."],
  ["Before we start", "You can switch these on or off and change their order."],
  ["Mobile number", "Always after the details and before the questions."],
  ["Questions", "AI chooses these for each customer."],
  ["End", ""],
];
const FLOW = {
  mode: "both",
  cur: "machine",
  open: null,
  ai: 0,
  hold: false,
  ans: {},
  phone: "",
  consent: false,
  steps: [
    {
      id: "machine",
      g: 0,
      n: "Machine code",
      kind: "machine",
      lock: 1,
      on: 1,
      x:
        "Each tablet signs in once with its own machine code and password. You create both on " +
        "the Kiosks page. After that the tablet opens on the welcome screen every time.",
    },
    {
      id: "welcome",
      g: 1,
      n: "Welcome",
      kind: "start",
      lock: 1,
      on: 1,
      eb: "Welcome",
      q: "Your opinion matters to us",
      sub: "A few quick questions about your visit today.",
      x: "The tablet waits on this screen. A raised hand or a tap starts the survey.",
    },
    {
      id: "visit",
      g: 1,
      n: "Visit type",
      kind: "choice",
      mv: 1,
      on: 1,
      eb: "Before we start",
      q: "Have you visited us before?",
      o: ["This is my first visit", "I have visited before", "I am a regular customer"],
      x: "Shows on the dashboard under “Who are they?”. It tells new visitors from regular customers.",
    },
    {
      id: "gender",
      g: 1,
      n: "Gender",
      kind: "choice",
      mv: 1,
      on: 1,
      eb: "Before we start",
      q: "I am a…",
      o: ["Man", "Woman"],
      x: "Shows on the dashboard under “Who are they?”.",
    },
    {
      id: "age",
      g: 1,
      n: "Age",
      kind: "choice",
      mv: 1,
      on: 1,
      eb: "Before we start",
      q: "How old are you?",
      o: ["Under 20", "20 to 29", "30 to 49", "50 or over"],
      x: "Shows on the dashboard under “Who are they?”.",
    },
    {
      id: "mobile",
      g: 2,
      n: "Mobile number",
      kind: "phone",
      lock: 1,
      on: 1,
      skip: 1,
      eb: "Before we start",
      q: "Your mobile number",
      sub: "We use it to recognise you and choose your questions.",
      x:
        "The system checks the number against your customer list to tell a returning customer " +
        "from a new one, then chooses the questions. The number goes on the customer list, and " +
        "offers may go only to customers who tick the box.",
    },
    {
      id: "ai",
      g: 3,
      n: "AI picks the questions",
      kind: "start",
      lock: 1,
      on: 1,
      eb: "Chosen for you",
      x:
        "Returning customer: questions about what they bought and what to improve. New " +
        "customer: questions about their choices.",
    },
    {
      id: "emoji",
      g: 3,
      n: "Emoji question",
      kind: "faces",
      on: 1,
      q: "How was your visit today?",
      o: ["Great", "Good", "Okay", "Bad"],
      x: "Shows on the dashboard as the visit rating.",
    },
    {
      id: "reason",
      g: 3,
      n: "Reason for not buying",
      kind: "choice",
      lock: 1,
      on: 1,
      q: "What stopped you from buying today?",
      o: [
        "The price",
        "Quality or how long it lasts",
        "Not the right choice for me",
        "My preferred brand is missing",
      ],
      x:
        "Saved as a fixed reason code, and shown on the dashboard under “Why did they not " +
        "buy?”. The reason decides the follow-up question.",
    },
    {
      id: "follow",
      g: 3,
      n: "Follow-up question",
      kind: "follow",
      on: 1,
      x:
        "This question changes with the reason the customer gave. The answers show on the " +
        "dashboard under “What would bring them back?”.",
    },
    {
      id: "product",
      g: 3,
      n: "Product question",
      kind: "faces",
      on: 1,
      q: "You chose this product on your last visit. How do you like it?",
      o: ["Great", "Good", "Okay", "Bad"],
      x:
        "Shown only to a returning customer the system recognises, with the product from the " +
        "last visit.",
    },
    {
      id: "comment",
      g: 3,
      n: "Written comment",
      kind: "comment",
      on: 1,
      eb: "Last step",
      q: "Any other comments?",
      sub: "Optional",
      x: "Shows on the dashboard under “What did they write?”.",
    },
    {
      id: "thanks",
      g: 4,
      n: "Thank you",
      kind: "end",
      lock: 1,
      on: 1,
      q: "Thank you!",
      sub: "Your opinion helps us serve you better.",
      x:
        "The answers are saved and show on the dashboard. After 5 seconds the tablet goes back " +
        "to the welcome screen for the next customer.",
    },
  ],
};
const QR =
  '<svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">' +
  '<g stroke="#023FBA" stroke-width="2"><rect x="2" y="2" width="9" height="9" rx="2"/>' +
  '<rect x="19" y="2" width="9" height="9" rx="2"/>' +
  '<rect x="2" y="19" width="9" height="9" rx="2"/></g><g fill="#023FBA">' +
  '<rect x="5.2" y="5.2" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="22.2" y="5.2" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="5.2" y="22.2" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="14" y="2" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="14" y="8" width="2.6" height="5" rx=".6"/>' +
  '<rect x="18" y="14" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="14" y="17" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="22" y="18" width="2.6" height="5" rx=".6"/>' +
  '<rect x="17.5" y="22" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="25.4" y="14" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="25.4" y="25.4" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="14" y="25.4" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="2" y="14" width="2.6" height="2.6" rx=".6"/>' +
  '<rect x="8" y="14" width="2.6" height="2.6" rx=".6"/></g></svg>';
const AV = [
  '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">' +
    '<circle cx="32" cy="32" r="32" fill="#E6EEFF"/><clipPath id="avm">' +
    '<circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#avm)">' +
    '<path d="M10 66c0-13 9-20 22-20s22 7 22 20z" fill="#fff" stroke="#D5DDEE"/>' +
    '<path d="M17 44c-3-18 3-31 15-31s18 13 15 31l-5 6H22z" fill="#fff" stroke="#D5DDEE"/>' +
    '<ellipse cx="32" cy="33" rx="8.5" ry="11" fill="#EDC7A2"/><path d="M21.5 20.5q10.5-5 ' +
    '21 0" fill="none" stroke="#1B1B1F" stroke-width="3" stroke-linecap="round"/></g></svg>',
  '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">' +
    '<circle cx="32" cy="32" r="32" fill="#E6EEFF"/><clipPath id="avw">' +
    '<circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#avw)">' +
    '<path d="M8 66c0-14 9-21 24-21s24 7 24 21z" fill="#1B1B1F"/>' +
    '<path d="M18 46c-4-18 2-32 14-32s18 14 14 32l-4 6H22z" fill="#1B1B1F"/>' +
    '<ellipse cx="32" cy="33" rx="8" ry="10.5" fill="#EDC7A2"/></g></svg>',
];
const BOTTLE =
  '<svg width="56" height="78" viewBox="0 0 60 84" aria-hidden="true">' +
  '<rect x="22" y="2" width="16" height="12" rx="2.5" fill="#23242B"/>' +
  '<rect x="25" y="14" width="10" height="7" fill="#B9BECB"/><rect x="8" y="21" ' +
  'width="44" height="60" rx="8" fill="#F6EBD8" stroke="#D9C39B" stroke-width="1.5"/>' +
  '<rect x="13" y="36" width="34" height="40" rx="4" fill="#C2741B"/>' +
  '<rect x="13" y="36" width="34" height="9" rx="4" fill="#E0A04A"/>' +
  '<rect x="15" y="26" width="5" height="46" rx="2.5" fill="#fff" opacity=".35"/></svg>';
const FK = ["Great", "Good", "Okay", "Bad"];
const fstep = (id) => FLOW.steps.find((s) => s.id === id);
const returning = () => FLOW.ans.visit !== 0 && !FLOW.ans.skipped;
const fpath = () =>
  FLOW.steps.filter((s) => s.id !== "machine" && s.on && !(s.id === "product" && !returning()));
const QIDS = ["emoji", "reason", "follow", "product"];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
function hand(n, s = 30) {
  const xs = [13, 18.2, 23.4, 28.6];
  let f = "";
  xs.forEach((x, i) => {
    const up = n > i,
      d = Math.abs(1.5 - i) * 1.6;
    f += `<rect x="${x}" y="${up ? 5 + d : 20}" width="4.2" height="${up ? 21 - d : 6}" rx="2.1"/>`;
  });
  const th =
    n >= 5
      ? '<rect x="4.4" y="19" width="4.2" height="13" rx="2.1" transform="rotate(-38 6.5 30)"/>'
      : '<rect x="8.6" y="24" width="4.2" height="8" rx="2.1" transform="rotate(-22 10.7 30)"/>';
  return (
    `<svg width="${s}" height="${Math.round(s * 1.1)}" viewBox="0 0 40 44" ` +
    `aria-hidden="true"><g fill="#F6B98C" stroke="#C4703F" stroke-width="1.1">${th}${f}` +
    `<rect x="12" y="23" width="21.8" height="16.5" rx="6"/></g></svg>`
  );
}
function fdesc(s) {
  if (s.id === "machine") return "Entered once, when the tablet is set up";
  if (s.id === "ai") return "Welcome back, or a welcome for a new customer";
  if (s.id === "follow") return "Changes with the reason";
  if (s.kind === "end") return s.sub;
  return s.q;
}
function fedit(s) {
  let h = "";
  if (s.id === "machine")
    h +=
      `<div class="note">${ic("kiosk", 18)}` +
      `<span>Every tablet has its own machine code and password.</span></div><button ` +
      `type="button" class="ghost" style="margin:0;align-self:flex-start" ` +
      `data-go="kiosk">Open Kiosks${ic("chevr", 16)}</button>`;
  if (s.q !== undefined && s.kind !== "start" && s.kind !== "end")
    h += `<label class="lbl">Question<input class="inp" data-fq="${s.id}" value="${esc(s.q)}"></label>`;
  if (s.o)
    h +=
      `<div class="lbl">Answers</div>` +
      s.o
        .map(
          (o, j) =>
            `<div class="orow"><span class="rank">${j + 1}</span><input class="inp" ` +
            `data-fo="${s.id}:${j}" value="${esc(o)}" aria-label="Answer ${j + 1}"></div>` +
            (s.id === "reason"
              ? `<div class="ometa"><span class="chip" tabindex="0" data-tt="Reason code" ` +
                `data-tip="The fixed code saved with every answer. You can change the wording, the ` +
                `code stays, so reports stay reliable.">${RCODE[j]}</span>` +
                `<span class="mu sm">Follow-up: ${FOL[folOf(j)].k}</span></div>`
              : ""),
        )
        .join("");
  if (s.id === "reason")
    h +=
      `<div class="note">${ic("lock", 18)}` +
      `<span>Each reason leads to one follow-up question.</span></div>`;
  if (s.id === "mobile")
    h +=
      `<div class="note">${ic("lock", 18)}` +
      `<span>“I agree to receive offers on WhatsApp.” Without this tick, no offer is sent.` +
      `</span></div><div class="swrow"><span>The customer can skip this step</span><button ` +
      `type="button" class="sw" role="switch" aria-checked="${!!s.skip}" aria-label="The ` +
      `customer can skip this step" data-fskip="1"></button></div>`;
  if (s.id === "follow")
    h += FOL.map(
      (f) =>
        `<div class="note col"><span class="b">${f.k} · when the reason is ${f.when}</span>` +
        `<span>${f.q}</span><span class="mu sm">${f.o.join(" · ")}</span></div>`,
    ).join("");
  if (s.mv)
    h +=
      `<div style="display:flex;gap:8px;align-items:center"><button type="button" ` +
      `class="mini" data-fmv="${s.id}:-1" aria-label="Move ${s.n} ` +
      `up">${ic("up", 14)}</button><button type="button" class="mini" data-fmv="${s.id}:1" ` +
      `aria-label="Move ${s.n} down">${ic("dn", 14)}</button>` +
      `<span class="mu sm">Move this step up or down</span></div>`;
  return `<div class="fedit${FLOW.cur === s.id ? " same" : ""}">${h}<p class="mu sm fx">${s.x}</p></div>`;
}
function renderFlowList() {
  const path = fpath();
  let h = "";
  FG.forEach((g, gi) => {
    const right =
      gi === 3
        ? `<button type="button" class="ghost" style="margin:0" ` +
          `data-fai="open">${ic("star", 16)}Write with AI</button>`
        : "";
    h +=
      `<div class="fgh"><div>` +
      `<p class="eyebrow">${g[0]}</p>${g[1] ? `<p class="mu sm">${g[1]}</p>` : ""}` +
      `</div>${right}</div>`;
    if (gi === 3 && FLOW.ai)
      h +=
        `<div class="note col" style="gap:10px">` +
        `<label class="lbl" style="width:100%">What do you want to learn?` +
        `<input class="inp" id="aigoal" value="Why do customers leave without buying?"></label>` +
        (FLOW.ai === 2
          ? '<div class="shim" style="width:90%"></div><div class="shim" style="width:70%"></div>' +
            '<div class="shim" style="width:80%"></div>'
          : FLOW.ai === 3
            ? `<span class="chip warn">Sample suggestion</span>` +
              ["emoji", "reason", "product"]
                .map((id) => `<span>${ic("check", 16)} ${esc(fstep(id).q)}</span>`)
                .join("") +
              `<span>${ic("check", 16)} One follow-up that changes with the reason</span>` +
              `<div style="display:flex;gap:16px"><button type="button" class="btn" data-toast="In ` +
              `the real system AI writes the questions in English and Arabic, and you approve them ` +
              `before they go to the tablets.">Use these</button>` +
              `<button type="button" class="ghost" data-fai="close">Close</button></div>`
            : `<div style="display:flex;gap:16px">` +
              `<button type="button" class="btn" data-fai="go">${ic("star", 18)}Suggest questions` +
              `</button><button type="button" class="ghost" data-fai="close">Close</button></div>`) +
        `</div>`;
    FLOW.steps
      .filter((s) => s.g === gi)
      .forEach((s) => {
        const i = path.findIndex((x) => x.id === s.id),
          open = FLOW.open === s.id;
        const tag =
          s.id === "reason"
            ? '<span class="chip warn">Decides the follow-up</span>'
            : s.id === "ai"
              ? '<span class="chip">AI</span>'
              : s.id === "product"
                ? '<span class="chip">Returning customers only</span>'
                : "";
        const why =
          s.id === "reason"
            ? "The follow-up question depends on this answer, so it cannot be switched off."
            : s.id === "mobile"
              ? "Without this step the system cannot recognise a returning customer."
              : "This step is part of every survey.";
        h +=
          `<div class="frow` +
          (FLOW.cur === s.id ? " sel" : "") +
          `${s.on ? "" : " off"}" data-frow="${s.id}"` +
          (s.mv ? ' draggable="true"' : "") +
          `><div class="frh">` +
          (s.mv
            ? `<span class="grip" data-tt="Drag to reorder" data-tip="Drag this step up or down ` +
              `inside Before we start.">${ic("grip", 16)}</span>`
            : '<span class="grip lock" aria-hidden="true"></span>') +
          `<button type="button" class="fname" data-fsel="${s.id}" aria-expanded="${open}">` +
          `<span class="rank">` +
          (s.id === "machine" ? ic("lock", 14) : i >= 0 ? i + 1 : "–") +
          `</span><span class="at"><span class="b">${s.n}</span>` +
          `<span class="mu sm">${esc(fdesc(s))}` +
          `</span>${tag ? `<span class="tags">${tag}</span>` : ""}</span></button>` +
          (s.lock
            ? `<span class="lockic" tabindex="0" data-tt="Always on" ` +
              `data-tip="${why}">${ic("lock", 16)}</span>`
            : `<button type="button" class="sw" role="switch" aria-checked="${!!s.on}" ` +
              `aria-label="Show the step ${s.n}" data-fsw="${s.id}"></button>`) +
          `</div>${open ? fedit(s) : ""}</div>`;
      });
  });
  h +=
    `<div class="fgh"><div><p class="eyebrow">After the survey</p>` +
    `<p class="mu sm">The system does this by itself.</p></div></div>` +
    `<div class="note col after" style="gap:10px">` +
    AFTER.map((x, k) => `<div><span class="rank">${k + 1}</span><span>${x}</span></div>`).join("") +
    `</div>`;
  $("#fsteps").innerHTML = h;
  $$(".fmode").forEach((el) => {
    el.innerHTML = MODES.map(
      (m) =>
        `<button type="button" aria-pressed="${FLOW.mode === m[0]}" data-fmode="${m[0]}" ` +
        `data-tt="${m[2]}" data-tip="${m[3]}">${m[1]}</button>`,
    ).join("");
  });
}
function renderTablet() {
  const path = fpath();
  let s = FLOW.cur === "machine" ? fstep("machine") : path.find((x) => x.id === FLOW.cur) || path[0];
  FLOW.cur = s.id;
  const i = path.indexOf(s),
    a = FLOW.ans,
    g = FLOW.mode !== "touch",
    t = FLOW.mode !== "gesture",
    qs = path.filter((x) => QIDS.includes(x.id)),
    qi = qs.indexOf(s);
  const eb = qi >= 0 ? `Question ${qi + 1} of ${qs.length}` : s.eb || "";
  const lang =
    `<button type="button" class="tlang" data-toast="The Arabic screens come next, after ` +
    `the English is approved." aria-label="Language: English. Arabic comes next.">` +
    `<span class="on">English</span><span lang="ar">العربية</span></button>`;
  const head = `<div class="th"><img src="logo.png" alt="Survey Gesture" width="80" height="30">${lang}</div>`,
    headEnd = `<div class="th end">${lang}</div>`;
  const prog =
    `<div class="tprog">` +
    path
      .slice(1, -1)
      .map((_, k) => `<i class="${k < i ? "on" : ""}"></i>`)
      .join("") +
    `</div>`;
  const camTip =
    'data-tt="Camera" data-tip="Shows the customer their own hand, so they see the gesture being read."';
  const cam = g ? `<span class="tcam" ${camTip}>${ic("camera", 24)}</span>` : "";
  const mark = '<span class="tmark"><i></i></span>';
  const qr =
    `<div class="tqr"><span class="box">${QR}</span>` +
    `<span>Complaint or feedback? Scan the code.</span></div>`;
  const pill = (k) =>
    g ? `<span class="tpill"><span class="tnum">${k + 1}</span>${hand(k + 1, 17)}</span>` : "";
  const hint = g
    ? `<div class="thint"><span class="tring" id="tring">` +
      `<svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">` +
      `<circle cx="17" cy="17" r="15" stroke="#E6EEFF" stroke-width="3"/><circle class="v" ` +
      `cx="17" cy="17" r="15" stroke="#1F68FC" stroke-width="3" stroke-linecap="round" ` +
      `pathLength="100"/></svg>${hand(2, 15)}</span><span>` +
      `<span class="b">Raise your fingers to answer</span><br>` +
      `<span class="mu">Hold for 2 seconds</span></span></div>`
    : "";
  const nav = (l, r, dis) =>
    `<div class="tnav"><button type="button" class="tbtn" data-tnav="` +
    (l === "Skip" ? "skip" : "-1") +
    `">` +
    (l === "Back" ? ic("back", 14) : "") +
    `${l}</button><button type="button" class="tbtn pri" ` +
    `data-tnav="1"${dis ? " disabled" : ""}>${r}${ic("fwd", 14)}</button></div>`;
  const anav = (key) => (t ? nav("Back", "Next", a[key] === undefined) : "");
  const qrow = (q, sub, c) =>
    `<div class="tqrow"><div><p class="teb">${eb}</p>` +
    `<p class="tq">${esc(q)}</p>${sub ? `<p class="tsub">${esc(sub)}</p>` : ""}` +
    `</div>${c || ""}</div>`;
  const list = (o, key) =>
    `<div class="topts">` +
    o
      .map(
        (x, k) =>
          `<button type="button" class="topt` +
          (a[key] === k ? " on" : "") +
          `" data-topt="${key}:${k}">` +
          (g ? `<span class="thand">${hand(k + 1, 26)}<span class="tnum">${k + 1}</span></span>` : "") +
          `<span>${esc(x)}</span><span class="tradio"></span></button>`,
      )
      .join("") +
    `</div>`;
  const cards = (o, key, cls, top) =>
    `<div class="tgrid ${cls}">` +
    o
      .map(
        (x, k) =>
          `<button type="button" class="topt card` +
          (a[key] === k ? " on" : "") +
          `" data-topt="${key}:${k}">${top ? top(x, k) : ""}` +
          `<span class="tl">${esc(x)}</span>${pill(k)}</button>`,
      )
      .join("") +
    `</div>`;
  const begin = (inner, extra) =>
    `<div class="tstart">` +
    (g ? `<span class="tcam abs" ${camTip}>${ic("camera", 22)}</span>` : "") +
    `${mark}${inner}` +
    (g
      ? `<button type="button" class="traise" data-tnav="1">${hand(5, 20)}Raise your hand to ` +
        `start</button>`
      : "") +
    `${g && t ? '<span class="mu sm">Or</span>' : ""}` +
    (t
      ? `<button type="button" class="tbtn pri wide" data-tnav="1">Tap here to ` +
        `start${ic("fwd", 14)}</button>`
      : "") +
    `${extra}</div>`;
  let b = "",
    h = head + prog;
  if (s.kind === "machine") {
    h = headEnd;
    b =
      `<div class="tstart">${mark}<div class="tform"><div class="tfl">Machine Code` +
      `<span class="tfield">Enter Machine code</span></div><div class="tfl">Password` +
      `<span class="tfield">Enter Password</span></div>` +
      `<button type="button" class="tbtn pri wide" data-tnav="1">Next${ic("fwd", 14)}` +
      `</button></div>${qr}</div>`;
  } else if (s.kind === "start") {
    h = headEnd;
    const ai = s.id === "ai",
      title = ai ? (returning() ? "Welcome back!" : "Welcome!") : s.q,
      sub = ai ? `We have chosen ${qs.length} quick question${qs.length === 1 ? "" : "s"} for you.` : s.sub;
    b = begin(
      String(ai ? '<span class="tchip">Chosen for you</span>' : `<p class="teb">${s.eb}</p>`) +
        `<p class="tq">${esc(title)}</p><p class="tsub" style="margin:0">${esc(sub)}</p>`,
      ai ? "" : qr,
    );
  } else if (s.kind === "choice")
    b =
      qrow(s.q, "", cam) +
      (s.id === "gender"
        ? cards(s.o, s.id, "two", (x, k) => AV[k] || "")
        : s.id === "age"
          ? cards(s.o, s.id, "")
          : list(s.o, s.id)) +
      `<div class="tfoot">${hint}${anav(s.id)}</div>`;
  else if (s.kind === "faces" && s.id === "product")
    b =
      `<div class="tqrow" style="min-height:0;align-items:center">` +
      `<p class="teb">${eb}</p>${cam}</div><div class="tprodc">` +
      `<span class="tchip">From your last visit</span>${BOTTLE}<span>Amber Dusk</span></div>` +
      `<p class="tq" style="font-size:16px;line-height:21px;margin-top:10px">${esc(s.q)}</p>` +
      cards(s.o, s.id, "four", (x, k) => face(FK[k] || "Okay", 30)) +
      `<div class="tfoot">${hint}${anav(s.id)}</div>`;
  else if (s.kind === "faces")
    b =
      qrow(s.q, "", cam) +
      cards(s.o, s.id, "", (x, k) => face(FK[k] || "Okay", 46)) +
      `<div class="tfoot">${hint}${anav(s.id)}</div>`;
  else if (s.kind === "follow") {
    const f = FOL[folOf(a.reason === undefined ? 0 : a.reason)];
    b =
      qrow(f.q, "", f.q.length > 40 ? "" : cam) +
      list(f.o, "follow") +
      `<div class="tfoot">${hint}${anav("follow")}</div>`;
  } else if (s.kind === "phone") {
    const d = FLOW.phone,
      shown = d ? (d.slice(0, 2) + " " + d.slice(2, 5) + " " + d.slice(5)).trim() : "";
    b =
      qrow(s.q, s.sub) +
      `<div class="tphone"><span>+966</span>` +
      `<span${d ? "" : ' class="mu"'}>${shown || "5X XXX XXXX"}</span></div><button ` +
      `type="button" class="tcheck` +
      (FLOW.consent ? " on" : "") +
      `" data-tcon="1" role="checkbox" aria-checked="${FLOW.consent}">` +
      `<i>${ic("check", 12)}</i>I agree to receive offers on WhatsApp.</button>` +
      `<div class="tkeys">` +
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "Clear", "0", "⌫"]
        .map(
          (k) =>
            `<button type="button" data-tkey="${k}"` +
            (k === "⌫" ? ' aria-label="Delete the last digit"' : "") +
            `${k === "Clear" ? ' style="font-size:13px"' : ""}>${k}</button>`,
        )
        .join("") +
      `</div><div class="tfoot">` +
      (s.skip ? nav("Skip", "Continue", d.length < 9) : nav("Back", "Continue", d.length < 9)) +
      `</div>`;
  } else if (s.kind === "comment")
    b =
      qrow(s.q, s.sub) +
      `<textarea class="tarea" id="fcomment" placeholder="Type your comment here…" ` +
      `aria-label="Comment">${esc(a.comment || "")}</textarea>` +
      `<div class="tfoot">${nav("Skip", "Send")}</div>`;
  else {
    h = head;
    b =
      `<div class="tstart">${face("Great", 104)}<p class="tq">${esc(s.q)}</p>` +
      `<p class="tsub" style="margin:0">${esc(s.sub)}</p><button type="button" class="tsec" ` +
      `data-tnav="restart" data-tt="Back to the start" data-tip="The tablet goes back to the ` +
      `welcome screen by itself after 5 seconds. Click to go back now.">5 ` +
      `seconds</button></div>`;
  }
  $("#tablet").innerHTML = h + b;
  if (FLOW.hold && g)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const r = $("#tring");
        if (r) r.classList.add("go");
      }),
    );
}
function renderFlowSide() {
  const s = fstep(FLOW.cur),
    a = FLOW.ans,
    v = fstep("visit"),
    saved = [];
  if (a.visit !== undefined) saved.push(v.o[a.visit]);
  if (a.gender !== undefined) saved.push(fstep("gender").o[a.gender]);
  if (a.age !== undefined) saved.push(fstep("age").o[a.age]);
  if (a.skipped) saved.push("No number: no offer can be sent");
  else if (a.phone)
    saved.push(FLOW.consent ? "Number given: offers allowed" : "Number given: no offers, box not ticked");
  if (a.emoji !== undefined) saved.push("Visit: " + fstep("emoji").o[a.emoji]);
  if (a.reason !== undefined) saved.push("Reason code: " + RCODE[a.reason]);
  if (a.follow !== undefined && a.reason !== undefined)
    saved.push(FOL[folOf(a.reason)].k + ": " + FOL[folOf(a.reason)].o[a.follow]);
  if (a.product !== undefined) saved.push("Product: " + fstep("product").o[a.product]);
  if (a.comment) saved.push("Comment written");
  $("#fside").innerHTML =
    `<div><p class="eyebrow">What the system does here</p>` +
    `<p style="margin-top:4px">${s.x}</p></div><div class="hr"></div><div>` +
    `<p class="eyebrow">Saved from this test</p><div class="saved" style="margin-top:8px">` +
    (saved.length
      ? saved.map((x) => `<span class="chip">${esc(x)}</span>`).join("")
      : '<span class="mu sm">Answer on the tablet and each answer appears here.</span>') +
    `</div></div>`;
}
// the tablet scales to the window, so the whole screen with its Next button is visible on a 13-inch
// laptop
function fitTab() {
  $$(".flow").forEach((f) => {
    const t = f.querySelector(".tab");
    if (!t || !f.offsetParent) return;
    const c = f.querySelector(".fctl"),
      top = f.getBoundingClientRect().top + scrollY + (c && c.offsetParent ? c.offsetHeight + 12 : 0);
    const z = Math.max(
      0.74,
      Math.min(1, innerWidth >= 720 ? (innerHeight - top - 8) / 670 : 1, f.clientWidth / 384),
    );
    t.parentElement.style.setProperty("--z", z.toFixed(3));
  });
}
function renderFlow() {
  renderFlowList();
  renderTablet();
  renderFlowSide();
  fitTab();
}
addEventListener("resize", fitTab);
if (window.ResizeObserver) {
  const ro = new ResizeObserver(() => requestAnimationFrame(fitTab));
  $$(".flow").forEach((f) => ro.observe(f));
}
function ffollow() {
  if (innerWidth < 720) return;
  const r = $(`[data-frow="${FLOW.cur}"]`),
    m = RM ? "auto" : "smooth";
  if (!r) return;
  if (FLOW.cur === "machine" || FLOW.cur === fpath()[0].id) {
    scrollTo({ top: 0, behavior: m });
    return;
  }
  const b = r.getBoundingClientRect();
  if (b.top < 96 || b.bottom > innerHeight - 96) r.scrollIntoView({ block: "center", behavior: m });
}
function fgo(d) {
  const p = fpath();
  if (FLOW.cur === "machine") {
    if (d > 0) FLOW.cur = p[0].id;
    renderFlow();
    ffollow();
    return;
  }
  const i = p.findIndex((s) => s.id === FLOW.cur),
    n = Math.max(0, Math.min(p.length - 1, i + d));
  FLOW.cur = p[n].id;
  renderFlow();
  ffollow();
}
function frestart() {
  FLOW.ans = {};
  FLOW.phone = "";
  FLOW.consent = false;
  FLOW.hold = false;
  FLOW.cur = fpath()[0].id;
  renderFlow();
  ffollow();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest(
    "[data-fsel],[data-fsw],[data-fmv],[data-fskip],[data-fmode],[data-topt],[data-tkey]," +
      "[data-tnav],[data-tcon],[data-fai]",
  );
  if (!t) return;
  const d = t.dataset;
  if (d.fsel) {
    const s = fstep(d.fsel);
    if (s.id === "machine" || (s.on && fpath().includes(s))) FLOW.cur = s.id;
    FLOW.open = FLOW.open === s.id ? null : s.id;
    renderFlow();
    if (FLOW.open)
      requestAnimationFrame(() => {
        const r = $(`[data-frow="${s.id}"]`);
        if (r) r.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" });
      });
  } else if (d.fsw) {
    const s = fstep(d.fsw);
    s.on = s.on ? 0 : 1;
    renderFlow();
  } else if (d.fmv) {
    const p = d.fmv.split(":"),
      a = FLOW.steps,
      i = a.findIndex((s) => s.id === p[0]),
      j = i + +p[1];
    if (a[j] && a[j].mv) {
      const x = a[i];
      a[i] = a[j];
      a[j] = x;
      renderFlow();
    }
  } else if (d.fskip) {
    const s = fstep("mobile");
    s.skip = s.skip ? 0 : 1;
    renderFlow();
  } else if (d.fmode) {
    FLOW.mode = d.fmode;
    renderFlow();
  } else if (d.fai) {
    if (d.fai === "open") FLOW.ai = FLOW.ai ? 0 : 1;
    else if (d.fai === "close") FLOW.ai = 0;
    else {
      FLOW.ai = 2;
      setTimeout(
        () => {
          if (FLOW.ai === 2) {
            FLOW.ai = 3;
            renderFlowList();
          }
        },
        RM ? 0 : 1100,
      );
    }
    renderFlowList();
  } else if (d.topt) {
    if (FLOW.hold) return;
    const p = d.topt.split(":"),
      a = FLOW.ans;
    if (p[0] === "reason" && a.reason !== +p[1]) delete a.follow;
    a[p[0]] = +p[1];
    FLOW.hold = true;
    renderTablet();
    renderFlowSide();
    setTimeout(
      () => {
        FLOW.hold = false;
        fgo(1);
      },
      RM ? 0 : FLOW.mode === "touch" ? 350 : 760,
    );
  } else if (d.tkey) {
    let p = FLOW.phone;
    if (d.tkey === "Clear") p = "";
    else if (d.tkey === "⌫") p = p.slice(0, -1);
    else if (p.length < 9) p += d.tkey;
    FLOW.phone = p;
    renderTablet();
  } else if (d.tcon) {
    FLOW.consent = !FLOW.consent;
    renderTablet();
    renderFlowSide();
  } else if (d.tnav) {
    if (d.tnav === "restart") frestart();
    else if (d.tnav === "skip") {
      if (FLOW.cur === "mobile") {
        FLOW.ans.skipped = true;
        FLOW.ans.phone = false;
      }
      fgo(1);
    } else {
      if (FLOW.cur === "mobile" && d.tnav === "1") {
        FLOW.ans.skipped = false;
        FLOW.ans.phone = true;
      }
      fgo(+d.tnav);
    }
  }
});
document.addEventListener("input", (e) => {
  const t = e.target,
    d = t.dataset;
  if (d.fq) {
    fstep(d.fq).q = t.value;
    renderTablet();
  } else if (d.fo) {
    const p = d.fo.split(":");
    fstep(p[0]).o[+p[1]] = t.value;
    renderTablet();
    renderFlowSide();
  } else if (t.id === "fcomment") {
    FLOW.ans.comment = t.value;
    renderFlowSide();
  }
});
let fdrag = null;
document.addEventListener("dragstart", (e) => {
  const r = e.target.closest && e.target.closest("[data-frow]");
  if (r && r.draggable) {
    fdrag = r.dataset.frow;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", fdrag);
    r.classList.add("drag");
  }
});
document.addEventListener("dragover", (e) => {
  const r = e.target.closest && e.target.closest("[data-frow]");
  if (fdrag && r && fstep(r.dataset.frow).mv) e.preventDefault();
});
document.addEventListener("drop", (e) => {
  const r = e.target.closest && e.target.closest("[data-frow]");
  if (fdrag && r && fstep(r.dataset.frow).mv && r.dataset.frow !== fdrag) {
    e.preventDefault();
    const a = FLOW.steps,
      i = a.findIndex((s) => s.id === fdrag),
      x = a.splice(i, 1)[0];
    a.splice(
      a.findIndex((s) => s.id === r.dataset.frow) +
        (i <= a.findIndex((s) => s.id === r.dataset.frow) ? 1 : 0),
      0,
      x,
    );
    renderFlow();
  }
  fdrag = null;
});
document.addEventListener("dragend", () => {
  fdrag = null;
  $$(".drag").forEach((x) => x.classList.remove("drag"));
});

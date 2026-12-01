"use strict";
// ---------- QR form: what a customer fills in on their own phone after scanning the code. Built
// like the survey flow: the admin edits a step list on the left, tries it on a live preview in the
// middle, and reads on the right what the system does with each answer. One choice at the start
// opens one of two paths: a complaint (ends with a ticket number) or feedback (ends with a
// thank-you).
const QG = [
  ["Start", "Every form opens here."],
  ["If they choose Complaint", "A complaint opens a ticket for your team."],
  ["If they choose Feedback", "The answers join your dashboard. No ticket is opened."],
];
const QAFTER = [
  "A complaint opens a ticket in the Inbox, marked with the location and division of the QR code",
  "Feedback is counted for the dashboard with the other answers",
  "A customer who left a number goes on the customer list, with their WhatsApp choice",
];
const QOWN_MAX = 5,
  QANS_MIN = 2,
  QANS_MAX = 5;
// the kinds of step that ask the customer something. A feedback form keeps at least one of them
// switched on.
const QASK = ["faces", "choice", "text"];
// sample ticket number, and the line a customer reads when they sent a complaint without a number:
// the form must not promise a call that nobody can make
const QTICKET = "C-1043",
  QNONUM = "Our team will look into it.";
const QONE =
  ' aria-disabled="true" data-tt="Always one question" data-tip="A feedback form asks at ' +
  'least one question. Switch another question on first."';
const QOWNX = "A question of your own. Its answers are counted for the dashboard.";
const QWHY = {
  start: "Every form starts with this choice.",
  cmsg: "A complaint needs a message your team can read.",
  cwho: "Your team needs a way to answer. Inside, you can make the number optional.",
  cend: "Every complaint ends by showing its ticket number.",
  fend: "Every form ends with a message.",
};
const QSTUB = {
  inbox: [
    "msg",
    "Inbox is next in line",
    "Every form customers send will be listed here. A complaint opens as a ticket with " +
      "three steps: Open, In progress, Solved. Feedback is listed to read.",
  ],
  codes: [
    "qr",
    "QR codes is next in line",
    "One code for each location and division. You will see where each code is published, " +
      "on a tablet or in print, how many scans and forms it has, and you can download or " +
      "print it.",
  ],
};
// g = the group in the list: 0 start, 1 complaint path, 2 feedback path. lock = cannot be switched
// off. own = a question the admin wrote.
const QRF = {
  tab: "form",
  cur: "start",
  open: null,
  path: null,
  hold: false,
  ans: {},
  name: "",
  num: "",
  msg: "",
  consent: false,
  seq: 2,
  pc: 1,
  pf: 1,
  steps: [
    {
      id: "start",
      g: 0,
      n: "Start",
      kind: "pick",
      lock: 1,
      on: 1,
      q: "How can we help?",
      sub: "It takes one minute.",
      o: ["I have a complaint", "I want to give feedback"],
      x: "The customer chooses what to send. A choice you switch off is not offered.",
    },
    {
      id: "ctopic",
      g: 1,
      n: "What it is about",
      kind: "choice",
      on: 1,
      q: "What is your complaint about?",
      o: ["Staff", "Product", "Price", "Waiting time", "Something else"],
      x: "Saved as the topic of the complaint, so your team can sort tickets by it.",
    },
    {
      id: "cmsg",
      g: 1,
      n: "What happened",
      kind: "text",
      lock: 1,
      on: 1,
      q: "Tell us what happened",
      x: "The message your team reads when it opens the ticket.",
    },
    {
      id: "cwho",
      g: 1,
      n: "Name and mobile number",
      kind: "who",
      lock: 1,
      on: 1,
      req: 1,
      q: "How can we reach you?",
      sub: "We use your number to answer this complaint.",
      x:
        "Your team calls or messages this number. It also links the complaint to the same " +
        "customer on the customer list.",
    },
    {
      id: "cend",
      g: 1,
      n: "Complaint received",
      kind: "end",
      lock: 1,
      on: 1,
      q: "We received your complaint",
      sub: "We will contact you within 48 hours.",
      x: "A ticket opens in the Inbox with the status Open, and the customer sees its number.",
    },
    {
      id: "frate",
      g: 2,
      n: "Emoji rating",
      kind: "faces",
      on: 1,
      q: "How was your visit today?",
      o: ["Great", "Good", "Okay", "Bad"],
      x: "Counted with the visit rating, marked as coming from the QR code.",
    },
    {
      id: "fq1",
      g: 2,
      n: "Your question",
      kind: "choice",
      own: 1,
      on: 1,
      q: "Was our staff helpful?",
      o: ["Yes", "No"],
      x: QOWNX,
    },
    {
      id: "fq2",
      g: 2,
      n: "Your question",
      kind: "choice",
      own: 1,
      on: 1,
      q: "Did you find what you wanted?",
      o: ["Yes", "Not everything", "No"],
      x: QOWNX,
    },
    {
      id: "fmsg",
      g: 2,
      n: "Written comment",
      kind: "text",
      on: 1,
      q: "Anything you want to tell us?",
      sub: "Optional",
      x: "Shows with the written comments, marked as coming from the QR code.",
    },
    {
      id: "fwho",
      g: 2,
      n: "Name and mobile number",
      kind: "who",
      on: 1,
      req: 0,
      q: "Would you like to hear from us?",
      sub: "Leave your number to hear about offers.",
      x:
        "The number goes on the customer list. Offers may go only to customers who tick the " +
        "WhatsApp box.",
    },
    {
      id: "fend",
      g: 2,
      n: "Thank you",
      kind: "end",
      lock: 1,
      on: 1,
      q: "Thank you for your feedback!",
      sub: "Your opinion helps us serve you better.",
      x: "The answers are saved. No ticket is opened, and nobody has to act.",
    },
  ],
};
const qstep = (id) => QRF.steps.find((s) => s.id === id);
const qpathOf = (s) => (s.g === 1 ? "c" : s.g === 2 ? "f" : null);
const qon = (p) => (p === "c" ? QRF.pc : QRF.pf);
// the id of the only feedback question still switched on, or null when there are more
const qlast = () => {
  const f = QRF.steps.filter((s) => s.g === 2 && s.on && QASK.includes(s.kind));
  return f.length === 1 ? f[0].id : null;
};
// the screens a customer walks through: the start, then the steps of the path they picked
const qpath = () => [
  qstep("start"),
  ...(QRF.path ? QRF.steps.filter((s) => s.on && qpathOf(s) === QRF.path) : []),
];
// whether the customer may go on from this step
function qblocked(s) {
  if (s.kind === "choice" || s.kind === "faces") return QRF.ans[s.id] === undefined;
  if (s.kind === "text") return s.lock ? !QRF.msg.trim() : false;
  if (s.kind === "who") {
    const n = QRF.num.length;
    return s.req ? n < 9 : n > 0 && n < 9;
  }
  return false;
}
// what the phone says under a half-typed number
const qhint = () => {
  const n = QRF.num.length;
  return n > 0 && n < 9 ? `${9 - n} more digit${n === 8 ? "" : "s"}` : "";
};
const qdesc = (s) => (s.kind === "end" ? s.sub : s.q);
const qtag = (s) =>
  s.id === "cend"
    ? '<span class="chip">Opens a ticket</span>'
    : s.kind === "who"
      ? s.req
        ? '<span class="chip warn">Number required</span>'
        : '<span class="chip">Can be skipped</span>'
      : s.own
        ? '<span class="chip">Your own question</span>'
        : "";
function qedit(s) {
  let h =
    `<label class="lbl">${s.kind === "end" ? "Message" : "Question"}` +
    `<input class="inp" data-qq="${s.id}" value="${esc(s.q)}"></label>`;
  if (s.sub !== undefined && s.kind !== "text")
    h +=
      `<label class="lbl">Second line` +
      `<input class="inp" data-qs="${s.id}" value="${esc(s.sub)}"></label>`;
  if (s.o) {
    const w = s.kind === "pick" ? "Choice" : "Answer";
    h +=
      `<div class="lbl">${w}s</div>` +
      s.o
        .map(
          (o, j) =>
            `<div class="orow"><span class="rank">${j + 1}</span><input class="inp" ` +
            `data-qo="${s.id}:${j}" value="${esc(o)}" aria-label="${w} ${j + 1}"></div>`,
        )
        .join("");
  }
  if (s.own) {
    h +=
      `<div class="fby"><span>Customers answer with</span>` +
      `<div class="seg" role="group" aria-label="Kind of answer"><button type="button" ` +
      `aria-pressed="${s.kind === "choice"}" data-qtype="${s.id}:choice">Boxes</button>` +
      `<button type="button" aria-pressed="${s.kind === "faces"}" ` +
      `data-qtype="${s.id}:faces">Faces</button></div></div>`;
    if (s.kind === "choice")
      h +=
        `<div style="display:flex;gap:8px;align-items:center"><button type="button" ` +
        `class="mini" data-qans="${s.id}:1" aria-label="Add an answer"` +
        (s.o.length >= QANS_MAX ? " disabled" : "") +
        `>+</button><button type="button" class="mini" data-qans="${s.id}:-1" ` +
        `aria-label="Remove the last answer"` +
        (s.o.length <= QANS_MIN ? " disabled" : "") +
        `>−</button>` +
        `<span class="mu sm">Add or remove an answer, ${QANS_MIN} to ${QANS_MAX}</span></div>`;
    h +=
      `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button ` +
      `type="button" class="mini" data-qmv="${s.id}:-1" aria-label="Move this question ` +
      `up">${ic("up", 14)}</button><button type="button" class="mini" data-qmv="${s.id}:1" ` +
      `aria-label="Move this question down">${ic("dn", 14)}</button>` +
      `<span class="mu sm">Move up or down</span><button type="button" class="ghost" ` +
      `style="margin:0 0 0 auto" data-qdel="${s.id}"` +
      (s.id === qlast() ? QONE : "") +
      `>Remove this question</button></div>`;
  }
  if (s.kind === "who")
    h +=
      `<div class="swrow"><span>The customer must give a mobile number</span><button ` +
      `type="button" class="sw" role="switch" aria-checked="${!!s.req}" aria-label="The ` +
      `customer must give a mobile number" data-qreq="${s.id}"></button></div>` +
      `<div class="note">${ic(s.id === "fwho" ? "lock" : "info", 18)}<span>` +
      (s.id === "fwho"
        ? "“I agree to receive offers on WhatsApp.” Without this tick, no offer is sent."
        : "The WhatsApp offers tick is not shown with a complaint.") +
      `</span></div>`;
  if (s.id === "cend")
    h +=
      `<div class="note">${ic("lock", 18)}<span>The system adds the ticket number.` +
      (qstep("cwho").req ? "" : ` If the customer leaves no number, the second line reads: “${QNONUM}”`) +
      `</span></div>`;
  return `<div class="fedit">${h}<p class="mu sm fx">${s.x}</p></div>`;
}
function renderQList() {
  const own = QRF.steps.filter((s) => s.own),
    addAfter = own.length ? own.at(-1).id : "frate",
    last = qlast();
  let h = "";
  QG.forEach((g, gi) => {
    const p = gi === 1 ? "c" : gi === 2 ? "f" : null,
      only = p && qon(p) && !qon(p === "c" ? "f" : "c"),
      away = p && !qon(p);
    let k = 1;
    // a path has its own switch beside its name: the admin decides whether customers are offered it
    // at all
    const right = p
      ? `<span class="swrow" style="gap:8px"><span class="mu sm">Offered</span><button ` +
        `type="button" class="sw" role="switch" aria-checked="${!!qon(p)}" aria-label="Offer ` +
        (p === "c" ? "complaints" : "feedback") +
        ` to customers" data-qpath="${p}"` +
        (only
          ? ' aria-disabled="true" data-tt="Always one choice" data-tip="At least one of the two ' +
            'choices stays on, or the form would have nothing to ask."'
          : "") +
        `></button></span>`
      : "";
    h +=
      `<div class="fgh"><div style="flex:1 1 100%;min-width:0"><div class="swrow">` +
      `<p class="eyebrow">${g[0]}</p>${right}</div><p class="mu sm">${g[1]}</p></div></div>`;
    QRF.steps
      .filter((s) => s.g === gi)
      .forEach((s) => {
        const open = QRF.open === s.id,
          num = s.id === "start" ? 1 : s.on && !away ? ++k : "–",
          name = s.own ? `Your question ${own.indexOf(s) + 1}` : s.n,
          tag = qtag(s);
        h +=
          `<div class="frow` +
          (QRF.cur === s.id ? " sel" : "") +
          `${s.on ? "" : " off"}${away ? " away" : ""}" data-qrow="${s.id}"><div class="frh">` +
          `<span class="grip lock" aria-hidden="true"></span>` +
          `<button type="button" class="fname" data-qsel="${s.id}" aria-expanded="${open}">` +
          `<span class="rank">${num}</span><span class="at"><span class="b">${name}</span>` +
          `<span class="mu sm">${esc(qdesc(s))}` +
          `</span>${tag ? `<span class="tags">${tag}</span>` : ""}</span></button>` +
          (s.lock
            ? `<span class="lockic" tabindex="0" data-tt="Always on" ` +
              `data-tip="${QWHY[s.id]}">${ic("lock", 16)}</span>`
            : `<button type="button" class="sw" role="switch" aria-checked="${!!s.on}" ` +
              `aria-label="Ask the step ${name}" data-qsw="${s.id}"` +
              (s.id === last ? QONE : "") +
              `></button>`) +
          `</div>${open ? qedit(s) : ""}</div>`;
        if (s.id === addAfter)
          h +=
            own.length < QOWN_MAX
              ? '<button type="button" class="ghost qadd" data-qadd="1">+ Add a question</button>'
              : `<p class="mu sm">${QOWN_MAX} questions of your own is the most a short form should ` +
                `ask.</p>`;
      });
  });
  h +=
    `<div class="fgh"><div><p class="eyebrow">After the form is sent</p>` +
    `<p class="mu sm">The system does this by itself.</p></div></div>` +
    `<div class="note col after" style="gap:10px">` +
    QAFTER.map((x, i) => `<div><span class="rank">${i + 1}</span><span>${x}</span></div>`).join("") +
    `</div>`;
  $("#qsteps").innerHTML = h;
}
function renderPhone() {
  const path = qpath(),
    s = path.find((x) => x.id === QRF.cur) || path[0];
  QRF.cur = s.id;
  const i = path.indexOf(s),
    a = QRF.ans,
    mid = path.slice(1, -1),
    sends = path[i + 1] && path[i + 1].kind === "end",
    go = sends ? "Send" : "Next";
  const lang =
    '<button type="button" class="tlang" data-toast="The Arabic form comes next, after the ' +
    'English is approved." aria-label="Language: English. Arabic comes next.">' +
    '<span class="on">English</span><span lang="ar">العربية</span></button>';
  const head =
    `<span class="pnotch" aria-hidden="true"></span><div class="th">` +
    `<img src="logo.png" alt="Survey Gesture" width="80" height="30">${lang}</div>`;
  const prog =
    `<div class="tprog">` + mid.map((_, k) => `<i class="${k < i ? "on" : ""}"></i>`).join("") + `</div>`;
  const nav = (l, r) =>
    `<div class="tnav"><button type="button" class="tbtn" data-pnav="` +
    (l === "Skip" ? "skip" : "-1") +
    `">` +
    (l === "Back" ? ic("back", 14) : "") +
    `${l}</button><button type="button" class="tbtn pri" data-pnav="1"` +
    (qblocked(s) ? " disabled" : "") +
    `>${r}${ic("fwd", 14)}</button></div>`;
  const qrow = (q, sub) =>
    `<div class="tqrow"><div><p class="teb">Step ${i} of ${mid.length}</p>` +
    `<p class="tq">${esc(q)}</p>${sub ? `<p class="tsub">${esc(sub)}</p>` : ""}</div></div>`;
  let b;
  if (s.kind === "pick") {
    const picks = [QRF.pc && ["c", s.o[0], "alert", "r"], QRF.pf && ["f", s.o[1], "msg", ""]].filter(Boolean);
    b =
      head +
      `<div class="tstart"><span class="tmark"><i></i></span><span class="pwhere" ` +
      `tabindex="0" data-tt="Where the code is" data-tip="Every QR code belongs to one ` +
      `location and division, so the form knows where it was ` +
      `scanned.">${ic("pin", 12)}Jeddah, Store 1</span><p class="tq">${esc(s.q)}</p>` +
      `<p class="tsub" style="margin:0">${esc(s.sub)}</p><div class="ppick">` +
      picks
        .map(
          (x) =>
            `<button type="button" class="topt" data-ppick="${x[0]}">` +
            `<span class="pic ${x[3]}">${ic(x[2], 20)}</span><span>${esc(x[1])}</span></button>`,
        )
        .join("") +
      `</div></div>`;
  } else if (s.kind === "choice")
    b =
      head +
      prog +
      qrow(s.q) +
      `<div class="topts">` +
      s.o
        .map(
          (x, k) =>
            `<button type="button" class="topt` +
            (a[s.id] === k ? " on" : "") +
            `" data-popt="${s.id}:${k}"><span>${esc(x)}</span><span class="tradio"></span></button>`,
        )
        .join("") +
      `</div><div class="tfoot">${nav("Back", go)}</div>`;
  else if (s.kind === "faces")
    b =
      head +
      prog +
      qrow(s.q) +
      `<div class="tgrid">` +
      s.o
        .map(
          (x, k) =>
            `<button type="button" class="topt card` +
            (a[s.id] === k ? " on" : "") +
            `" data-popt="${s.id}:${k}">` +
            face(FK[k] || "Okay", 46) +
            `<span class="tl">${esc(x)}</span></button>`,
        )
        .join("") +
      `</div><div class="tfoot">${nav("Back", go)}</div>`;
  else if (s.kind === "text")
    b =
      head +
      prog +
      qrow(s.q, s.sub) +
      `<textarea class="tarea" id="pmsg" placeholder="Type here…" aria-label="Your ` +
      `message">${esc(QRF.msg)}</textarea><div class="tfoot">${nav("Back", go)}</div>`;
  else if (s.kind === "who")
    b =
      head +
      prog +
      qrow(s.q, s.sub) +
      `<input class="tinp" id="pname" placeholder="Your name" aria-label="Your name" ` +
      `value="${esc(QRF.name)}" autocomplete="off"><label class="pnum"><span>+966</span>` +
      `<input id="pnum" inputmode="numeric" placeholder="5X XXX XXXX" aria-label="Mobile ` +
      `number" value="${esc(QRF.num)}" autocomplete="off"></label>` +
      `<p class="tsub phint" id="phint" aria-live="polite">${qhint()}</p>` +
      (QRF.path === "f"
        ? `<button type="button" class="tcheck${QRF.consent ? " on" : ""}" data-pcon="1" ` +
          `role="checkbox" aria-checked="${QRF.consent}">` +
          `<i>${ic("check", 12)}</i>I agree to receive offers on WhatsApp.</button>`
        : "") +
      `<div class="tfoot">${nav(s.req ? "Back" : "Skip", go)}</div>`;
  else {
    const c = QRF.path === "c",
      sub = c && QRF.num.length < 9 ? QNONUM : s.sub; // no number, no promise to call
    b =
      head +
      `<div class="tstart">` +
      (c ? `<span class="pok">${ic("check", 44)}</span>` : face("Great", 104)) +
      `<p class="tq">${esc(s.q)}</p>` +
      (c ? `<div class="tticket">Your ticket number<b>${QTICKET}</b></div>` : "") +
      `<p class="tsub" style="margin:0">${esc(sub)}</p>` +
      `<button type="button" class="tsec" data-pnav="restart">Done</button></div>`;
  }
  $("#qphone").innerHTML = b;
}
function renderQSide() {
  const s = qstep(QRF.cur),
    a = QRF.ans,
    saved = [],
    c = QRF.path === "c",
    sent = s.kind === "end",
    own = QRF.steps.filter((x) => x.own);
  if (QRF.path)
    saved.push(
      c
        ? sent
          ? `Complaint: ticket ${QTICKET} opened`
          : "Complaint: a ticket will open"
        : "Feedback: no ticket",
    );
  for (const st of QRF.steps)
    if (st.o && a[st.id] !== undefined)
      saved.push(
        (st.id === "ctopic"
          ? "About: "
          : st.id === "frate"
            ? "Visit: "
            : st.own
              ? `Question ${own.indexOf(st) + 1}: `
              : "") + st.o[a[st.id]],
      );
  if (QRF.msg.trim()) saved.push("Message written");
  if (QRF.name.trim()) saved.push("Name given");
  if (QRF.num.length === 9)
    saved.push(
      c
        ? "Number given: to answer the complaint"
        : QRF.consent
          ? "Number given: offers allowed"
          : "Number given: no offers, box not ticked",
    );
  else if (sent && qpath().some((x) => x.kind === "who"))
    saved.push(c ? "No number: no call back" : "No number: no offer can be sent");
  $("#qside").innerHTML =
    `<div><p class="eyebrow">What the system does here</p>` +
    `<p style="margin-top:4px">${s.x}</p></div><div class="hr"></div><div>` +
    `<p class="eyebrow">Saved from this test</p><div class="saved" style="margin-top:8px">` +
    (saved.length
      ? saved.map((x) => `<span class="chip">${esc(x)}</span>`).join("")
      : '<span class="mu sm">Answer on the phone and each answer appears here.</span>') +
    `</div></div>`;
}
function qshow() {
  renderQList();
  renderPhone();
  renderQSide();
  fitTab();
}
function renderQR() {
  const form = QRF.tab === "form",
    stub = $("#qstub");
  $$("#p-qr [data-qtab]").forEach((b) => {
    if (b.closest(".qtabs")) b.setAttribute("aria-pressed", String(b.dataset.qtab === QRF.tab));
  });
  for (const sel of ["#qsteps", "#qflow .ftabcol", "#qflow .finfo", "#qflow .facts"]) $(sel).hidden = !form;
  stub.hidden = form;
  if (form) {
    qshow();
    return;
  }
  const x = QSTUB[QRF.tab];
  stub.innerHTML =
    `<span class="kic">${ic(x[0], 26)}</span><h2 class="q">${x[1]}</h2>` +
    `<p class="mu" style="max-width:460px">${x[2]}</p>` +
    `<button class="btn" type="button" data-qtab="form">Back to the form</button>`;
}
function qfollow() {
  if (innerWidth < 720) return;
  const r = $(`[data-qrow="${QRF.cur}"]`),
    m = RM ? "auto" : "smooth";
  if (!r) return;
  if (QRF.cur === "start") {
    scrollTo({ top: 0, behavior: m });
    return;
  }
  const b = r.getBoundingClientRect();
  if (b.top < 96 || b.bottom > innerHeight - 96) r.scrollIntoView({ block: "center", behavior: m });
}
function qgo(d) {
  const p = qpath(),
    i = p.findIndex((s) => s.id === QRF.cur);
  QRF.cur = p[Math.max(0, Math.min(p.length - 1, i + d))].id;
  qshow();
  qfollow();
}
function qrestart() {
  Object.assign(QRF, {
    ans: {},
    name: "",
    num: "",
    msg: "",
    consent: false,
    path: null,
    hold: false,
    cur: "start",
  });
  qshow();
  qfollow();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest(
    "[data-qtab],[data-qsel],[data-qsw],[data-qpath],[data-qmv],[data-qadd],[data-qdel]," +
      "[data-qtype],[data-qans],[data-qreq],[data-ppick],[data-popt],[data-pnav],[data-pcon]",
  );
  if (!t) return;
  const d = t.dataset;
  if (t.getAttribute("aria-disabled") === "true") return; // shown as not available: the tooltip says why
  if (d.qtab) {
    QRF.tab = d.qtab;
    renderQR();
  } else if (d.qsel) {
    const s = qstep(d.qsel),
      p = qpathOf(s);
    // the phone follows the list: it shows the chosen step when a customer could reach it
    if (!p) QRF.cur = "start";
    else if (qon(p) && s.on) {
      QRF.path = p;
      QRF.cur = s.id;
    }
    QRF.open = QRF.open === s.id ? null : s.id;
    qshow();
    if (QRF.open)
      requestAnimationFrame(() => {
        const r = $(`[data-qrow="${s.id}"]`);
        if (r) r.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" });
      });
  } else if (d.qsw) {
    const s = qstep(d.qsw);
    s.on = s.on ? 0 : 1;
    qshow();
  } else if (d.qpath) {
    if (d.qpath === "c") QRF.pc = QRF.pc ? 0 : 1;
    else QRF.pf = QRF.pf ? 0 : 1;
    if (QRF.path === d.qpath && !qon(d.qpath)) qrestart();
    else qshow();
  } else if (d.qmv) {
    const m = d.qmv.split(":"),
      a = QRF.steps,
      i = a.findIndex((s) => s.id === m[0]),
      j = i + +m[1];
    if (a[j] && a[j].own) {
      const x = a[i];
      a[i] = a[j];
      a[j] = x;
      qshow();
    }
  } else if (d.qadd) {
    const own = QRF.steps.filter((s) => s.own);
    if (own.length >= QOWN_MAX) return;
    const id = "fq" + ++QRF.seq,
      at = QRF.steps.findIndex((s) => s.id === (own.length ? own.at(-1).id : "frate")) + 1;
    QRF.steps.splice(at, 0, {
      id,
      g: 2,
      n: "Your question",
      kind: "choice",
      own: 1,
      on: 1,
      q: "Write your question here",
      o: ["Good", "Bad"],
      x: QOWNX,
    });
    QRF.open = id;
    if (QRF.pf) {
      QRF.path = "f";
      QRF.cur = id;
    }
    qshow();
  } else if (d.qdel) {
    const i = QRF.steps.findIndex((s) => s.id === d.qdel);
    if (i < 0 || !QRF.steps[i].own) return;
    QRF.steps.splice(i, 1);
    delete QRF.ans[d.qdel];
    if (QRF.open === d.qdel) QRF.open = null;
    qshow();
  } else if (d.qtype) {
    const m = d.qtype.split(":"),
      s = qstep(m[0]);
    if (!s.own || s.kind === m[1]) return;
    s.kind = m[1];
    if (m[1] === "faces") {
      s.boxes = s.o;
      s.o = ["Great", "Good", "Okay", "Bad"];
    } else if (s.boxes) {
      s.o = s.boxes;
      delete s.boxes;
    } // the written answers come back with the boxes
    delete QRF.ans[s.id];
    qshow();
  } else if (d.qans) {
    const m = d.qans.split(":"),
      s = qstep(m[0]);
    if (!s.own || s.kind !== "choice") return;
    if (+m[1] > 0 && s.o.length < QANS_MAX) s.o.push("New answer");
    else if (+m[1] < 0 && s.o.length > QANS_MIN) s.o.pop();
    delete QRF.ans[s.id];
    qshow();
  } else if (d.qreq) {
    const s = qstep(d.qreq);
    s.req = s.req ? 0 : 1;
    qshow();
  } else if (d.ppick) {
    Object.assign(QRF, { path: d.ppick, ans: {}, msg: "" });
    qgo(1);
  } else if (d.popt) {
    if (QRF.hold) return;
    const m = d.popt.split(":");
    QRF.ans[m[0]] = +m[1];
    QRF.hold = true;
    renderPhone();
    renderQSide();
    setTimeout(
      () => {
        QRF.hold = false;
        qgo(1);
      },
      RM ? 0 : 350,
    );
  } else if (d.pcon) {
    QRF.consent = !QRF.consent;
    renderPhone();
    renderQSide();
    const b = $("#qphone [data-pcon]");
    if (b) b.focus();
  } else if (d.pnav) {
    if (d.pnav === "restart") qrestart();
    else if (d.pnav === "skip") {
      Object.assign(QRF, { name: "", num: "", consent: false });
      qgo(1);
    } else qgo(+d.pnav);
  }
});
document.addEventListener("input", (e) => {
  const t = e.target,
    d = t.dataset;
  if (d.qq) {
    qstep(d.qq).q = t.value;
    renderPhone();
  } else if (d.qs) {
    qstep(d.qs).sub = t.value;
    renderPhone();
  } else if (d.qo) {
    const m = d.qo.split(":");
    qstep(m[0]).o[+m[1]] = t.value;
    renderPhone();
    renderQSide();
  } else if (t.id === "pmsg" || t.id === "pname" || t.id === "pnum") {
    if (t.id === "pnum") t.value = t.value.replace(/\D/g, "").slice(0, 9);
    QRF[t.id === "pmsg" ? "msg" : t.id === "pname" ? "name" : "num"] = t.value;
    // only the Next button changes while typing, so the field keeps its focus
    const nx = $('#qphone [data-pnav="1"]'),
      hint = $("#phint");
    if (nx) nx.disabled = qblocked(qstep(QRF.cur));
    if (hint) hint.textContent = qhint();
    renderQSide();
  }
});

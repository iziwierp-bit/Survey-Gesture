"use strict";
// ---------- Customers: everyone the client can reach, in one list, and the four ways to bring
// customers in: Survey Gesture's own tablets and QR forms, a file, the client's POS or ERP, and the
// API. The counts are the sample numbers the Wheel of Fortune draws from (WSRC in wheel.js), so the
// two pages agree. Nothing here is connected: a panel shows how each way will work, for the client
// and for the developers.
IC.upload = '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>';
IC.link =
  '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/>' +
  '<path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>';
IC.code = '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.500 5l-3 14"/>';
// open = the panel that is open (file, pos, api). fil = the source the list is narrowed to. q = the
// search. pos = the request for a POS or ERP. tried = the sample file has been checked.
const CU = { open: null, fil: "all", q: "", pos: { kind: "pos", sys: "", sent: 0 }, tried: 0 };
const CKIND = [
  ["pos", "POS (cash register)"],
  ["erp", "ERP"],
  ["shop", "Online store"],
  ["other", "Another system"],
];
const CSRCN = { tablet: "Tablet", qr: "QR form", list: "Your file" };
// what the check finds in the sample file, beside the customers it adds (the size of "Your uploaded
// list")
const CFILE = { name: "customers-sample.xlsx", repeated: 5, wrong: 2, staff: 1 };
// twelve sample customers, built from the same sample people as the Wheel of Fortune. Mobile
// numbers stay hidden.
const CROWS = [3, 17, 41, 88, 120, 233, 310, 405, 512, 640, 777, 901].map((i, k) => {
  const w = wperson(i),
    src = k % 4 === 1 ? "qr" : k === 11 ? "list" : "tablet",
    own = src !== "list";
  return {
    i,
    src,
    n: `${w.first} ${w.fam}.`,
    m: `05•• ••• ${w.last4}`,
    loc: own ? L[i % L.length].name : "–",
    v: own ? String(1 + ((i * 7) % 4)) : "–",
    seen: own
      ? ["Today", "Yesterday", "2 days ago", "Last week", "2 weeks ago", "Last month"][k % 6]
      : "Not yet",
    ok: k % 3 !== 2,
    ans: own ? ["Great", "Good", "Okay", "Bad"][(i * 3) % 4] : "–",
  };
});
const ctotal = () => WSRC.reduce((n, s) => n + s[2], 0);
function renderCSrc() {
  const own = WSRC[0][2] + WSRC[1][2],
    file = WSRC[2][2],
    p = CU.pos;
  const tile = (k, icon, t, x, chip, count, act) =>
    `<section class="csrc" data-csrc="${k}"><div class="kl">` +
    `<span class="kic">${ic(icon, 18)}</span>${t}</div><p class="mu sm">${x}</p>` +
    `<div class="foot">${chip}` +
    (count ? `<span class="b sm ccount">${count}</span>` : "") +
    `</div>${act}</section>`;
  const btn = (k, t) =>
    `<button class="btn" type="button" data-copen="${k}" aria-expanded="${CU.open === k}">${t}</button>`;
  $("#csrc").innerHTML =
    tile(
      "own",
      "kiosk",
      "Tablets and QR forms",
      `Survey Gesture collects these by itself: ${fmt(WSRC[0][2])} from tablets ` +
        `and ${fmt(WSRC[1][2])} from QR forms.`,
      '<span class="chip pos cstat">On</span>',
      `${fmt(own)} customers`,
      '<span class="cnote">Always on</span>',
    ) +
    tile(
      "file",
      "upload",
      "Upload a file",
      "Bring a list from Excel or CSV, one row for each customer.",
      '<span class="chip pos cstat">Uploaded</span>',
      `${fmt(file)} customers`,
      btn("file", "Upload a file"),
    ) +
    tile(
      "pos",
      "link",
      "POS or ERP",
      p.sent
        ? `Requested for ${esc(p.sys)}. Customers come in by themselves once it is connected.`
        : "Bring customers straight from your cash register or your business system.",
      p.sent
        ? '<span class="chip warn cstat">Being set up</span>'
        : '<span class="chip idle cstat">Not connected</span>',
      "",
      btn("pos", p.sent ? "See the request" : "Connect"),
    ) +
    tile(
      "api",
      "code",
      "API",
      "For your developers: send customers from any system.",
      '<span class="chip idle cstat">Not connected</span>',
      "",
      btn("api", "Open the API details"),
    );
}
function renderCPanel() {
  const box = $("#cpanel"),
    k = CU.open;
  if (!k) {
    box.innerHTML = "";
    return;
  }
  let t, h;
  const chips = (a) => a.map((x) => `<span class="chip">${x}</span>`).join(" ");
  if (k === "file") {
    const f = CFILE,
      added = WSRC[2][2],
      rows = added + f.repeated + f.wrong + f.staff;
    t = "Upload a file";
    h =
      `<ol class="csteps"><li><b>Get the file ready.` +
      `</b> Excel or CSV, one row for each customer, with these columns: ` +
      chips(["Name", "Mobile number", "Agreed to offers (yes or no)"]) +
      `<br><button class="ghost" type="button" data-toast="Downloading the template is not ` +
      `connected in this preview.">Download the template</button></li>` +
      `<li><b>Choose the file.` +
      `</b> The system reads it and shows what it found before anything is saved.<br>` +
      `<button class="btn" type="button" data-ctry>Try with a sample file</button></li>` +
      `<li><b>Check and add.</b> Repeated numbers, wrong numbers and staff numbers are left ` +
      `out, and you see how many.` +
      (CU.tried
        ? `<div class="ccheck" role="status"><span class="b">${f.name}</span><div class="cnums">` +
          `<span><b data-n="rows">${fmt(rows)}</b> rows read</span><span>` +
          `<b data-n="added">${fmt(added)}</b> customers added</span><span>` +
          `<b data-n="repeated">${f.repeated}</b> repeated numbers left out</span><span>` +
          `<b data-n="wrong">${f.wrong}</b> wrong numbers left out</span><span>` +
          `<b data-n="staff">${f.staff}</b> staff number left out</span></div>` +
          `<span class="mu sm">Sample numbers. This preview does not save files.</span></div>`
        : "") +
      `</li></ol>`;
  } else if (k === "pos") {
    const p = CU.pos;
    t = "Connect your POS or ERP";
    h =
      `<ol class="csteps"><li><b>Tell us your system.</b>` +
      `<div class="agrid" style="margin-top:8px"><label class="lbl">Kind of system` +
      `<select class="inp" data-cf="kind">` +
      CKIND.map((x) => `<option value="${x[0]}"${x[0] === p.kind ? " selected" : ""}>${x[1]}</option>`).join(
        "",
      ) +
      `</select></label><label class="lbl">Which system do you use?<input class="inp" ` +
      `data-cf="sys" value="${esc(p.sys)}" placeholder="The name of your system" ` +
      `autocomplete="off"></label></div></li>` +
      `<li><b>We connect it.</b> Our team sets the connection up with your IT team. Nothing ` +
      `changes in your system.</li>` +
      `<li>` +
      `<b>Customers come in by themselves.</b> The system brings these for each customer: ` +
      chips(["Name", "Mobile number", "Agreed to offers", "Last purchase"]) +
      `</li></ol>` +
      (p.sent
        ? `<p class="b" role="status">Request sent for ${esc(p.sys)} (` +
          CKIND.find((x) => x[0] === p.kind)[1] +
          `). Our team finishes the connection with your IT team.</p>` +
          `<p class="mu sm">Sending a request is not connected in this preview.</p>`
        : `<div class="foot"><span class="mu sm">Which systems are ready to connect is decided ` +
          `with the development team.</span><button class="btn" type="button" data-csend` +
          (p.sys.trim() ? "" : " disabled") +
          `>Send the request</button></div>`);
  } else {
    t = "The API";
    h =
      `<div class="capi"><p>Send customers to this address:</p><p>` +
      `<code>https://api.example.com/v1/customers</code></p><p class="ckey">` +
      `<span>API key</span><code>sg_live_••••••••••••4f2a</code>` +
      `<span class="chip warn">Sample</span>` +
      `<button class="ghost" type="button" data-ccopy>Copy</button></p>` +
      `<p>A customer has these fields:</p>` +
      `<ul><li><code>name</code> the customer's name</li><li>` +
      `<code>mobile</code> the mobile number, with the country code</li><li>` +
      `<code>agreed_to_offers</code> true or false</li><li>` +
      `<code>location</code> the branch, if you know it</li></ul>` +
      `<p class="mu sm">An example for the development team to confirm. A real key is made ` +
      `when the system is live, and it is shown once.</p></div>`;
  }
  box.innerHTML =
    `<section class="card cpan" tabindex="-1" role="region" aria-label="${t}">` +
    `<div class="foot"><h2 class="q">${t}</h2>` +
    `<button class="ghost" type="button" data-cclose style="margin:0">Close</button>` +
    `</div>${h}</section>`;
}
function renderCList() {
  const q = CU.q.trim().toLowerCase(),
    rows = CROWS.filter(
      (r) => (CU.fil === "all" || r.src === CU.fil) && (!q || r.n.toLowerCase().includes(q)),
    );
  $("#cfil").innerHTML = [
    ["all", "All"],
    ["tablet", "Tablet"],
    ["qr", "QR form"],
    ["list", "Your file"],
  ]
    .map(
      (f) => `<button type="button" aria-pressed="${CU.fil === f[0]}" data-cfil="${f[0]}">${f[1]}</button>`,
    )
    .join("");
  $("#custRows").innerHTML = rows.length
    ? rows
        .map(
          (r) =>
            `<tr data-cust="${r.i}" data-src="${r.src}"><td>` +
            `<span class="cn b">${esc(r.n)}</span></td><td>${r.m}</td><td>${CSRCN[r.src]}</td>` +
            `<td>${esc(r.loc)}</td><td>${r.v}</td><td>${r.seen}</td><td>` +
            `<span class="chip ${r.ok ? "pos" : "idle"}">${r.ok ? "Yes" : "No"}</span></td>` +
            `<td>${r.ans}</td></tr>`,
        )
        .join("")
    : `<tr><td colspan="8"><span class="mu">No customer matches ` +
      (q ? `“${esc(CU.q.trim())}”` : "this choice") +
      ` in the sample.</span></td></tr>`;
  $("#custFoot").textContent =
    rows.length === CROWS.length
      ? `Showing ${CROWS.length} sample customers of ${fmt(ctotal())}. Offers go only to ` +
        `customers who said yes.`
      : `Showing ${rows.length} of the ${CROWS.length} sample customers.`;
}
function renderCust() {
  $("#custSum").textContent =
    `${fmt(ctotal())} customers from 3 sources. Each mobile number is one customer.`;
  renderCSrc();
  renderCPanel();
  renderCList();
}
function copen(k) {
  CU.open = CU.open === k ? null : k;
  renderCSrc();
  renderCPanel();
  const p = $("#cpanel .cpan");
  if (p) {
    p.focus({ preventScroll: true });
    p.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" });
  } else {
    const b = $(`#csrc [data-copen="${k}"]`);
    if (b) b.focus();
  }
}
function cclose() {
  const k = CU.open;
  if (!k) return;
  CU.open = null;
  renderCSrc();
  renderCPanel();
  const b = $(`#csrc [data-copen="${k}"]`);
  if (b) b.focus();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-copen],[data-cclose],[data-ctry],[data-csend],[data-ccopy],[data-cfil]");
  if (!t) return;
  const d = t.dataset;
  if (d.copen) copen(d.copen);
  else if ("cclose" in d) cclose();
  else if ("ctry" in d) {
    CU.tried = 1;
    renderCPanel();
    const c = $("#cpanel .ccheck");
    if (c) c.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" });
  } else if ("csend" in d) {
    if (!CU.pos.sys.trim()) return;
    CU.pos.sys = CU.pos.sys.trim();
    CU.pos.sent = 1;
    renderCSrc();
    renderCPanel();
    const p = $("#cpanel .cpan");
    if (p) p.focus({ preventScroll: true });
  } else if ("ccopy" in d) toast("Copying the key is not connected in this preview.");
  else if (d.cfil) {
    CU.fil = d.cfil;
    renderCList();
    const b = $(`#cfil [data-cfil="${d.cfil}"]`);
    if (b) b.focus();
  }
});
// typing does not draw the field again, so it keeps its focus
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "csearch") {
    CU.q = t.value;
    const f = CU.fil;
    renderCList();
    if (document.activeElement && document.activeElement.dataset.cfil) $(`#cfil [data-cfil="${f}"]`).focus();
  } else if (t.dataset && t.dataset.cf === "sys") {
    CU.pos.sys = t.value;
    const b = $("#cpanel [data-csend]");
    if (b) b.disabled = !t.value.trim();
  }
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset && t.dataset.cf === "kind") CU.pos.kind = t.value;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && CU.open && !ST.open && $("#p-customers") && !$("#p-customers").hidden) {
    e.preventDefault();
    cclose();
  }
});

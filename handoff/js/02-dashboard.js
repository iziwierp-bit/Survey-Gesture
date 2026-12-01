"use strict";
// ---------- dashboard parts
function renderHead(M, A) {
  const lab = WINS.find((w) => w[0] === M.N)[1];
  $("#winBtn").innerHTML = `${ic("calendar", 18)}<span>${lab} · ${rng(M.a, 48)}</span>${ic("chev", 16)}`;
  $("#locBtn").innerHTML =
    `${ic("pin", 18)}<span>${S.loc < 0 ? "All locations" : L[S.loc].name}</span>${ic("chev", 16)}`;
  $("#clear").hidden = S.loc < 0;
  $("#cmp").textContent = `Compared with ${rng(M.a - M.N, M.a)}`;
  $("#winMenu").innerHTML = WINS.map(
    (w) =>
      `<button type="button" role="menuitemradio" aria-checked="${w[0] === M.N}" ` +
      `data-win="${w[0]}"><span>${w[1]}</span>` +
      `<span class="mu sm">${rng(48 - w[0], 48)}</span></button>`,
  ).join("");
  $("#locMenu").innerHTML =
    `<button type="button" role="menuitemradio" aria-checked="${S.loc < 0}" data-loc="-1">` +
    `<span>All locations</span><span class="mu sm">${L.length} branches</span></button>` +
    M.rows
      .map(
        (x) =>
          `<button type="button" role="menuitemradio" aria-checked="${S.loc === x.i}" ` +
          `data-loc="${x.i}"><span>${x.name}</span>` +
          `<span class="mu sm">${fmt(x.r)} finished</span></button>`,
      )
      .join("");
  const where = S.loc < 0 ? "" : ` in ${L[S.loc].name}`;
  const F = M.F,
    ro = fstep("reason").o,
    top = F.reason.indexOf(Math.max(...F.reason));
  $("#sum").textContent =
    `${fmt(F.f)} customers finished the survey${where}, and ${fmt(F.num)} left a mobile ` +
    `number. The top reason for not buying is “${ro[top]}”. ` +
    (A.n ? `${A.n} thing${A.n > 1 ? "s need" : " needs"} your attention.` : "Nothing needs your attention.");
  {
    const w = $("#export .w1");
    if (w) {
      w.textContent = M.ch > 0.05 ? "Share the good news" : "Get the full report";
      fitWin();
    }
  }
  $("#bell").innerHTML = ic("bell") + (A.n ? `<span class="badge">${A.n}</span>` : "");
  $("#bell").setAttribute("aria-label", `Notifications, ${A.n} to look at`);
  $("#bellMenu").innerHTML =
    "<h3>To look at</h3>" +
    (A.A.filter((x) => x.t !== "pos")
      .map(alertBtn)
      .join("") || '<p class="mu" style="padding:8px 12px 12px">Nothing to look at right now.</p>');
}
function renderDial(M) {
  $("#arc").style.strokeDasharray = `${M.pct.toFixed(1)} 100`;
  count("dialN", M.pct, "%");
  const d = $("#dialD");
  d.className = "chip " + (Math.abs(M.ch) < 0.05 ? "" : M.ch > 0 ? "pos" : "neg");
  d.textContent = sign(M.ch);
  d.dataset.tt = "Change";
  d.dataset.tip = `${M.pp.toFixed(1)}% in the period before, ${M.pct.toFixed(1)}% now.`;
  $("#dialS").textContent = `${fmt(M.s)} of ${fmt(M.r)} answers were Great or Good`;
  $("#faces").innerHTML = [
    ["Great", M.great],
    ["Good", M.good],
    ["Okay", M.okay],
    ["Bad", M.bad],
  ]
    .map(
      (f) =>
        `<div tabindex="0" data-tt="${f[0]}" data-tip="${fmt(f[1])} of ${fmt(M.r)} customers ` +
        `chose ${f[0]}.">${face(f[0])}` +
        `<span class="b">${(M.r ? (100 * f[1]) / M.r : 0).toFixed(1)}%</span>` +
        `<span class="mu sm">${f[0]} · ${fmt(f[1])}</span></div>`,
    )
    .join("");
}
let CH = null;
function renderChart(M) {
  const n = M.days.length,
    vs = M.days.flatMap((x) => [x.v, x.pv]);
  let hi = Math.min(100, Math.ceil((Math.max(...vs) + 2) / 10) * 10),
    lo = Math.max(0, Math.floor((Math.min(...vs) - 3) / 10) * 10);
  if (hi - lo < 20) lo = Math.max(0, hi - 20);
  const step = hi - lo <= 40 ? 10 : 20;
  if ((hi - lo) % step) lo = Math.max(0, lo - 10);
  const X = (i) => ((i + 0.5) / n) * 100,
    Y = (v) => 100 - ((v - lo) / (hi - lo)) * 100,
    cur = M.days.map((x, i) => [X(i), Y(x.v)]),
    prev = M.days.map((x, i) => [X(i), Y(x.pv)]),
    line = smooth(cur);
  let g = "";
  for (let v = hi; v >= lo; v -= step)
    g +=
      `<div class="gl${v === lo ? " base" : ""}" style="top:${Y(v)}%"></div>` +
      `<span class="yl" style="top:${Y(v)}%">${v}%</span>`;
  const mx = Math.max(1, ...M.days.map((x) => x.r)),
    ls = n <= 7 ? 1 : n <= 14 ? 3 : 7;
  let xl = "";
  for (let i = 0; i < n; i += ls) xl += `<span style="left:${X(i)}%">${dm(M.days[i].d)}</span>`;
  $("#chart").innerHTML =
    `<div class="plot" id="plot">${g}` +
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>` +
    `<linearGradient id="ar" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#1F68FC" stop-opacity=".22"/>` +
    `<stop offset="1" stop-color="#1F68FC" stop-opacity="0"/></linearGradient></defs><path ` +
    `d="${line}L${cur[n - 1][0].toFixed(2)} 100L${cur[0][0].toFixed(2)} 100Z" ` +
    `fill="url(#ar)"/><path d="${smooth(prev)}" fill="none" stroke="#8E96BD" ` +
    `stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" ` +
    `vector-effect="non-scaling-stroke"/><path d="${line}" fill="none" stroke="#1F68FC" ` +
    `stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ` +
    `vector-effect="non-scaling-stroke"/></svg><div class="xh" id="xh"></div>` +
    `<div class="dot" id="dot"></div><div class="ctip" id="ctip"></div></div>` +
    `<p class="barlbl">Finished surveys per day</p><div class="bars" id="bars">` +
    M.days.map((x) => `<i><b style="height:${Math.max(6, (100 * x.r) / mx)}%"></b></i>`).join("") +
    `</div><div class="xl">${xl}</div>`;
  CH = { M, n, X, cur };
  hover(-1);
}
function hover(i) {
  if (!CH) return;
  const c = $("#chart"),
    n = CH.n,
    j = i < 0 ? n - 1 : i,
    x = CH.M.days[j],
    dot = $("#dot");
  dot.style.left = CH.cur[j][0] + "%";
  dot.style.top = CH.cur[j][1] + "%";
  c.classList.toggle("hot", i >= 0);
  $$("#bars i").forEach((b, k) => b.classList.toggle("hot", k === i));
  if (i < 0) return;
  $("#xh").style.left = CH.X(i) + "%";
  const t = $("#ctip"),
    left = i >= n / 2;
  t.innerHTML =
    `<b>${wd(x.d)}, ${dm(x.d)}</b><div><i></i>Great or Good` +
    `<span>${x.v.toFixed(0)}%</span></div><div><i class="g"></i>Period before` +
    `<span>${x.pv.toFixed(0)}%</span></div><div>Finished that day<span>${x.r}</span></div>`;
  t.style.left = left ? "auto" : `calc(${CH.X(i)}% + 16px)`;
  t.style.right = left ? `calc(${100 - CH.X(i)}% + 16px)` : "auto";
}
const pc = (a, b, d = 0) => (b ? (100 * a) / b : 0).toFixed(d);
function renderJourney(M) {
  const F = M.F,
    st = F.st || 1,
    drop = [0, F.st - F.s1, F.s1 - F.s2, F.s2 - F.f],
    worst = drop.indexOf(Math.max(...drop));
  const T = [
    ["Started", F.st, "Raised a hand or tapped the start button.", "welcome", "Every customer who began"],
    ["Gave their details", F.s1, "Answered visit type, gender and age.", "visit", "left during the details"],
    [
      "Reached the questions",
      F.s2,
      "Passed the mobile number screen, with a number or with Skip.",
      "mobile",
      "left at the mobile number",
    ],
    [
      "Finished",
      F.f,
      "Answered the questions and saw the thank-you screen.",
      "thanks",
      "left during the questions",
    ],
  ];
  $("#journey").innerHTML = T.map(
    (s, k) =>
      `<button type="button" class="js" data-act="step:${s[3]}" data-tt="${s[0]}" ` +
      `data-tip="${s[2]}` +
      (k ? ` ${fmt(drop[k])} ${s[4]}.` : "") +
      `"><span class="jl"><span><span class="rank">${k + 1}</span>${s[0]}</span></span>` +
      `<span class="jn"><span class="val" id="jv${k}"></span>` +
      (k ? `<span class="chip${k === worst ? " warn" : ""}">−${fmt(drop[k])}</span>` : "") +
      `</span><span class="trk">` +
      `<i class="${k === 3 ? "grad" : ""}" style="width:${pc(s[1], st, 1)}%"></i></span>` +
      `<span class="mu sm">` +
      (k ? `${pc(s[1], st)}% of those who started` : s[4]) +
      `</span></button>`,
  ).join("");
  const y = T.map((s) => (100 - (100 * s[1]) / st).toFixed(2));
  let d = `M0 100L0 ${y[0]}`;
  for (let k = 1; k < 4; k++) {
    const b = 100 * k;
    d += `L${b - 14} ${y[k - 1]}C${b - 6} ${y[k - 1]} ${b - 6} ${y[k]} ${b + 2} ${y[k]}`;
  }
  $("#jband").innerHTML =
    `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><defs>` +
    `<linearGradient id="jg" x1="0" x2="1" y1="0" y2="0">` +
    `<stop offset="0" stop-color="#1F68FC"/><stop offset=".62" stop-color="#8B5CF6"/>` +
    `<stop offset="1" stop-color="#E54BC4"/></linearGradient></defs>` +
    `<path d="${d}L400 ${y[3]}L400 100Z" fill="url(#jg)"/><path d="M100 0V100M200 ` +
    `0V100M300 0V100" stroke="#fff" stroke-opacity=".55" ` +
    `vector-effect="non-scaling-stroke"/></svg>`;
  T.forEach((s, k) => count("jv" + k, s[1]));
}
const frow = (label, n, tot, mx) =>
  `<div class="frw" data-tt="${esc(label)}" data-tip="${fmt(n)} of ${fmt(tot)} answers.">` +
  `<div class="svh"><span>${esc(label)}</span><span>` +
  `<span class="b">${pc(n, tot)}%</span> ` +
  `<span class="mu sm">${fmt(n)}</span></span></div><div class="trk">` +
  `<i style="width:${pc(n, mx, 1)}%"></i></div></div>`;
function renderReasons(M) {
  const F = M.F,
    o = fstep("reason").o,
    tot = F.f || 1,
    top = F.reason.indexOf(Math.max(...F.reason)),
    sel = S.reason < 0 ? top : S.reason,
    mx = Math.max(1, ...F.reason);
  $("#reasons").innerHTML = o
    .map(
      (x, k) =>
        `<button type="button" class="rzb${k === sel ? " on" : ""}" ` +
        `aria-pressed="${k === sel}" data-reason="${k}" data-tt="${esc(x)}" ` +
        `data-tip="${fmt(F.reason[k])} of ${fmt(tot)} customers chose this answer. It is saved ` +
        `as reason code ${RCODE[k]}."><span class="rank">${k + 1}</span><span class="rzl">` +
        `<span class="b">${esc(x)}</span><span class="trk">` +
        `<i style="width:${pc(F.reason[k], mx, 1)}%"></i></span></span><span class="rzn">` +
        `<span class="b">${pc(F.reason[k], tot)}%</span>` +
        `<span class="mu sm">${fmt(F.reason[k])}</span></span></button>`,
    )
    .join("");
  const f = FOL[folOf(sel)],
    n = F.folR[sel],
    ft = n.reduce((p, q) => p + q, 0),
    fm = Math.max(1, ...n),
    b = n.indexOf(Math.max(...n));
  $("#fol").innerHTML =
    `<div><h3>What would bring them back?</h3><p class="mu sm" ` +
    `style="margin-top:4px">${f.k}s, asked when the reason is “${esc(o[sel])}”</p></div>` +
    `<p class="b">${esc(f.q)}</p>` +
    f.o.map((x, k) => frow(x, n[k], ft, fm)).join("") +
    `<div class="note">${ic("star", 18)}` +
    `<span>${pc(n[b], ft)}% of these customers chose “${esc(f.o[b])}”.</span></div>`;
}
function renderWho(M) {
  const F = M.F,
    cls = ["g0", "g1", "g2", "g5"];
  const q = (step, n) => {
    const st = fstep(step),
      t = n.reduce((p, x) => p + x, 0);
    return (
      `<div class="qa"><div class="qh"><span class="b">${st.n}</span>` +
      `<span class="mu sm">${fmt(t)} answers</span></div><div class="stk tall">` +
      st.o
        .map(
          (o, k) =>
            `<i class="${cls[k]}" style="flex:${n[k]}" data-tt="${esc(o)}" data-tip="${fmt(n[k])} ` +
            `answers, ${pc(n[k], t)}% of this step."></i>`,
        )
        .join("") +
      `</div><div class="keys">` +
      st.o
        .map(
          (o, k) => `<span><i class="${cls[k]}"></i>${esc(o)} <span class="mu">${pc(n[k], t)}%</span></span>`,
        )
        .join("") +
      `</div></div>`
    );
  };
  $("#who").innerHTML =
    q("visit", F.visit) +
    '<div class="hr"></div>' +
    q("gender", F.gender) +
    '<div class="hr"></div>' +
    q("age", F.age);
}
function renderNumber(M) {
  const F = M.F;
  $("#number").innerHTML =
    `<div class="pan"><div class="kv"><span class="val" id="nv"></span><span class="chip" ` +
    `tabindex="0" data-tt="Share" data-tip="${fmt(F.num)} of the ${fmt(F.s2)} customers ` +
    `who reached this screen typed their number.">${pc(F.num, F.s2)}% gave a ` +
    `number</span></div><div class="stk tall"><i class="g1" style="flex:${F.num}" ` +
    `data-tt="Gave a number" data-tip="${fmt(F.num)} customers typed their mobile ` +
    `number."></i><i class="g5" style="flex:${F.skip}" data-tt="Skipped" ` +
    `data-tip="${fmt(F.skip)} customers tapped Skip. No offer can reach them."></i></div>` +
    `<div class="keys"><span><i class="g1"></i>Gave a number ` +
    `<span class="mu">${fmt(F.num)}</span></span><span><i class="g5"></i>Skipped ` +
    `<span class="mu">${fmt(F.skip)}</span></span></div></div><div class="pan"><div ` +
    `class="svh" data-tt="WhatsApp box" data-tip="Customers who ticked “I agree to receive ` +
    `offers on WhatsApp.” Only they may get an offer.">` +
    `<span>Agreed to WhatsApp offers</span><span><span class="b">${fmt(F.consent)}</span> ` +
    `<span class="mu sm">${pc(F.consent, F.num)}%</span></span></div><div class="svh" ` +
    `data-tt="Returning customers" data-tip="Numbers the system had already seen. These ` +
    `customers get “Welcome back” and the product question.">` +
    `<span>Recognised from an earlier visit</span><span>` +
    `<span class="b">${fmt(F.known)}</span> ` +
    `<span class="mu sm">${pc(F.known, F.num)}%</span></span></div><button class="ghost" ` +
    `type="button" data-go="customers" style="margin:0;align-self:flex-start">Open the ` +
    `customer list${ic("chevr", 16)}</button></div>`;
  count("nv", F.num);
}
function renderProducts(M) {
  const F = M.F;
  $("#products").innerHTML =
    FX.prod
      .map((p, k) => {
        const n = F.prod[k],
          t = n.reduce((a, b) => a + b, 0);
        return (
          `<div class="frw"><div class="svh"><span class="b">${p[0]}</span><span>` +
          `<span class="b">${pc(n[0] + n[1], t)}%</span> ` +
          `<span class="mu sm">Great or Good · ${fmt(t)} answers</span></span></div><div ` +
          `class="stk tall" data-tt="${p[0]}" data-tip="Great ${fmt(n[0])}, Good ${fmt(n[1])}, ` +
          `Okay ${fmt(n[2])}, Bad ${fmt(n[3])}."><i class="g1" style="flex:${n[0]}"></i>` +
          `<i class="g2" style="flex:${n[1]}"></i><i class="g3" style="flex:${n[2]}"></i>` +
          `<i class="g4" style="flex:${n[3]}"></i></div></div>`
        );
      })
      .join("") +
    `<div class="keys"><span><i class="g1"></i>Great</span><span>` +
    `<i class="g2"></i>Good</span><span><i class="g3"></i>Okay</span><span>` +
    `<i class="g4"></i>Bad</span></div>`;
}
function locRow(x, rank) {
  const l = L[x.i],
    offl = l.on < l.kn,
    tr = FX.reason[x.i].indexOf(Math.max(...FX.reason[x.i]));
  return (
    `<tr class="lr${S.loc === x.i ? " sel" : ""}" data-loc="${x.i}"><td><div class="loc">` +
    `<span class="rank">${rank}</span><div>` +
    `<button type="button" class="b" data-loc="${x.i}">${x.name}</button>` +
    `<div class="sm" style="color:${offl ? "var(--neg)" : "var(--mu)"}">` +
    (offl ? "Kiosk offline" : l.kn + (l.kn > 1 ? " kiosks" : " kiosk")) +
    `</div></div></div></td><td class="b">${fmt(x.r)}</td><td><div class="sb"><div ` +
    `class="stk" data-tt="${x.name}" data-tip="Great ${fmt(x.great)}, Good ${fmt(x.good)}, ` +
    `Okay ${fmt(x.okay)}, Bad ${fmt(x.bad)}."><i class="g1" style="flex:${x.great}"></i>` +
    `<i class="g2" style="flex:${x.good}"></i><i class="g3" style="flex:${x.okay}"></i>` +
    `<i class="g4" style="flex:${x.bad}"></i></div>` +
    `<span class="b" style="width:48px">${x.pct.toFixed(1)}%</span></div></td>` +
    `<td>${dchip(x.ch)}</td><td><span class="b">${esc(fstep("reason").o[tr])}</span> ` +
    `<span class="mu sm">${FX.reason[x.i][tr]}%</span></td><td>${ic("chevr", 16)}</td></tr>`
  );
}
function renderLocs(M) {
  const rows = [...M.rows]
    .sort((p, q) => q.pct - p.pct)
    .map((x, j) => locRow(x, j + 1))
    .join("");
  $("#locRows").innerHTML = rows;
  $("#locRows2").innerHTML = rows;
  renderNewLocs();
}
function attention(M) {
  const A = [],
    sel = ids(),
    o48 = sel.reduce((q, i) => q + L[i].o48, 0),
    open = sel.reduce((q, i) => q + L[i].open, 0),
    worst = [...MONTH].sort((p, q) => p.pct - q.pct)[0],
    most = [...L].sort((p, q) => q.open - p.open)[0];
  if (o48)
    A.push({
      t: "neg",
      i: "alert",
      h: `${o48} complaint${o48 > 1 ? "s" : ""} waiting over 48 hours`,
      s:
        S.loc < 0
          ? `From the QR code. ${open} open in total, ${most.open} of them in ${most.name}`
          : `From the QR code. ${open} open at this location`,
      go: "qr:inbox",
    });
  else if (open)
    A.push({
      t: "warn",
      i: "alert",
      h: `${open} open complaint${open > 1 ? "s" : ""}`,
      s: "From the QR code. None has waited over 48 hours",
      go: "qr:inbox",
    });
  for (const i of sel)
    if (L[i].on < L[i].kn)
      A.push({
        t: "warn",
        i: "kiosk",
        h: `${L[i].name} kiosk is offline`,
        s: "Since 09:12 today, so no kiosk answers are coming in",
        go: "page:kiosk",
      });
  for (const i of sel)
    if (MONTH[i].ch < -2)
      A.push({
        t: "warn",
        i: "down",
        h: `${L[i].name} visit rating fell ${Math.abs(MONTH[i].ch).toFixed(1)} pts`,
        s:
          `${MONTH[i].pct.toFixed(1)}% Great or Good this month` +
          (worst.i === i ? ", the lowest location" : ""),
        go: "loc:" + i,
      });
  {
    const F = M.F,
      d = [F.st - F.s1, F.s1 - F.s2, F.s2 - F.f],
      w = d.indexOf(Math.max(...d)),
      nm = ["the details", "the mobile number", "the questions"][w];
    if (F.st && d[w] / F.st > 0.08)
      A.push({
        t: "warn",
        i: "down",
        h: `${fmt(d[w])} customers stopped at ${nm}`,
        s: "More than at any other part of the survey",
        go: "step:" + ["visit", "mobile", "emoji"][w],
      });
  }
  const n = A.length;
  if (S.loc < 0) {
    const b = [...MONTH].sort((p, q) => q.pct - p.pct)[0];
    A.push({
      t: "pos",
      i: "smile",
      h: `${b.name} is your best location`,
      s:
        `${b.pct.toFixed(1)}% Great or Good, ` +
        (b.ch >= 0 ? "up" : "down") +
        ` ` +
        Math.abs(b.ch).toFixed(1) +
        ` pts`,
      go: "loc:" + b.i,
    });
  } else if (!n)
    A.push({
      t: "pos",
      i: "smile",
      h: `Nothing needs attention in ${L[S.loc].name}`,
      s: "No waiting complaints, kiosks online, visit rating steady",
      go: "",
    });
  return { A, n };
}
const alertBtn = (x) =>
  `<button type="button" class="al" data-act="${x.go}">` +
  `<span class="aic ${x.t}">${ic(x.i, 18)}</span><span class="at">` +
  `<span class="b">${x.h}</span>` +
  `<span class="mu sm">${x.s}</span></span>${x.go ? ic("chevr", 16) : ""}</button>`;
function renderAttn(A) {
  const g = $("#attn"),
    lim = matchMedia("(max-width:1180px)").matches ? 2 : 3,
    extra = A.A.length - lim,
    m = $("#attnMore");
  g.innerHTML = A.A.map(alertBtn).join("");
  $("#attnN").innerHTML = A.n
    ? `<span class="chip neg">${A.n} open</span>`
    : '<span class="chip pos">All clear</span>';
  m.hidden = extra <= 0;
  m.textContent = g.classList.contains("all") ? "Show fewer" : `Show ${extra} more`;
  m.setAttribute("aria-expanded", String(g.classList.contains("all")));
}
function renderAcc(M) {
  const F = M.F,
    top = (a) => a.indexOf(Math.max(...a)),
    o = (id) => fstep(id).o,
    rows = [...M.rows].sort((p, q) => q.pct - p.pct),
    lo = rows[rows.length - 1],
    fb = D.fb.filter((x) => S.loc < 0 || x.l === S.loc);
  const best = FX.prod
    .map((p, k) => {
      const n = F.prod[k],
        t = n.reduce((a, b) => a + b, 0);
      return [p[0], t ? (100 * (n[0] + n[1])) / t : 0];
    })
    .sort((a, b) => b[1] - a[1])[0];
  const T = {
    who:
      `Most common: ` +
      [o("visit")[top(F.visit)], o("gender")[top(F.gender)], o("age")[top(F.age)]].join(", "),
    number: `${fmt(F.num)} numbers collected, ${fmt(F.consent)} agreed to WhatsApp offers`,
    rate: `${M.pct.toFixed(0)}% Great or Good, ${sign(M.ch)} on the period before`,
    product: `${best[0]} is liked most, ${best[1].toFixed(0)}% Great or Good`,
    fb: fb.length ? `Newest: “${fb[0].q}”` : "No comments in this view yet",
    loc:
      S.loc < 0
        ? `${rows[0].name} leads with ${rows[0].pct.toFixed(0)}%, ${lo.name} is lowest ` +
          `with ${lo.pct.toFixed(0)}%`
        : `Showing ${L[S.loc].name}. Open to compare all ${L.length} locations`,
  };
  for (const k in T) {
    const e = $("#as-" + k);
    if (e) e.textContent = T[k];
  }
}
function renderFb() {
  const f = D.fb.filter((x) => S.loc < 0 || x.l === S.loc).slice(0, 4);
  $("#fb").innerHTML = f
    .map(
      (x) =>
        `<div class="fb">${face(x.k)}<div><p class="b">“${x.q}”</p><div class="meta">` +
        `<span>${L[x.l].name}, ${x.w}</span></div></div></div>`,
    )
    .join("");
}
function render() {
  const M = model(),
    A = attention(M);
  renderHead(M, A);
  renderJourney(M);
  renderReasons(M);
  renderDial(M);
  renderChart(M);
  renderWho(M);
  renderNumber(M);
  renderProducts(M);
  renderLocs(M);
  renderAttn(A);
  renderFb();
  renderAcc(M);
}

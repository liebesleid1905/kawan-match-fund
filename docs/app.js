{
const $ = id => document.getElementById(id), K = Kawan, R = K.R;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rm = v => "RM" + (Math.round(v * 100) / 100).toLocaleString("en-MY", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const pct = (v, d = 0) => (v * 100).toFixed(d) + "%";
let lang = KawanText.choose(); const L = KawanText.make(() => lang), page = L.page(document.body);   // page holds the fixed text, collected before anything is drawn

/* Made-up animals. Each goal is worked out by the wait model when the page loads. */
const P = (id, name, line, art, bg, f, given, matched, fresh) => ({ id, name, line, art, bg, f: { gender: 1, size: 2, fur: 1, vaccinated: 1, dewormed: 1, sterilized: 1, health: 1, quantity: 1, fee: 0, photos: 3, video: 0, desc_len: 260, breed_group: 0, cat: 0, ...f }, given, matched, fresh });
const SEED = [
  P("oyen", "Oyen", "Found under a pasar malam stall in Klang. Loud, orange and sure of himself.", { cat: 1, c: "#ee9438", dark: "#c06a1c", mark: "stripes" }, "#bfe3e0", { cat: 1, age: 26, breed_group: 1, photos: 2, sterilized: 2, desc_len: 90 }, 45, 45),
  P("bruno", "Bruno", "Eight years old and still brings you his bowl. Lost his home when his owner moved.", { c: "#8a5a3c", dark: "#5f3a25", c2: "#e9d3bd", ear: "flop", mark: "brows" }, "#ffd9a0", { age: 96, size: 3, photos: 1, vaccinated: 1, sterilized: 2, desc_len: 70 }, 60, 60),
  P("tompok", "Tompok", "White with one dark patch. Hides for a day, then sleeps on your feet.", { cat: 1, c: "#f6f1ea", dark: "#4a4350", mark: "patch", eye: "#c98a1b" }, "#f6b7c1", { cat: 1, gender: 2, age: 11, breed_group: 1, vaccinated: 2, desc_len: 180 }, 20, 20),
  P("kaya", "Kaya", "Golden, shy and very food-driven. Learns a new trick for half a biscuit.", { c: "#e3b061", dark: "#b98235", ear: "up", c2: "#fff4df" }, "#c9d8f5", { gender: 2, age: 18, vaccinated: 2, sterilized: 2, photos: 4 }, 85, 50),
  P("arang", "Arang", "Black dogs wait. This one waits by the gate, in case it is you.", { c: "#4c4652", dark: "#2f2a35", c2: "#b98d62", ear: "up", mark: "brows" }, "#ffe08a", { age: 40, size: 3, photos: 2, sterilized: 2, desc_len: 120 }, 10, 10),
  P("misai", "Misai", "Wears a tuxedo to breakfast. Good with other cats, rude to brooms.", { cat: 1, c: "#f7f4f0", dark: "#38323f", mark: "cap", eye: "#5b8f3a" }, "#d9c6f0", { cat: 1, age: 7, breed_group: 1, sterilized: 2, photos: 5, desc_len: 400 }, 35, 35),
  P("biskut", "Biskut", "Three months old, all ears. Needs his first vaccines before he can travel.", { c: "#d99a5b", dark: "#a96b32", c2: "#fff1dd", ear: "flop" }, "#bfe3e0", { age: 3, vaccinated: 2, dewormed: 2, sterilized: 2, photos: 4 }, 30, 30, true),
  P("kelabu", "Kelabu", "Grey, quiet and seven. Would like a windowsill and no surprises.", { cat: 1, c: "#8f95a3", dark: "#666c7b", mark: "stripes", c2: "#e8eaf0", eye: "#d0a227" }, "#ffd9a0", { cat: 1, gender: 2, age: 84, breed_group: 1, photos: 1, sterilized: 1, desc_len: 60 }, 5, 5)
];
const daysAgo = n => { const d = new Date(Date.now() - n * 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const PAYEES = ["Klinik Haiwan Tanjung", "Kedai Haiwan Bintang"];
const KEY = "kawan-demo-2", fresh = () => ({ sponsor: "Klinik Haiwan Seri Murni", total: 2000, left: 1340, payer: 0, dev: {}, pets: SEED.map(p => ({ ...p, paid: 0 })), team: null,
  bills: [["Comel", "neuter", 185, 0, "KT-0912", 3], ["Bobby", "vaccine", 70, 0, "KT-0907", 6], ["Comel", "food", 48, 1, "B-3310", 9]].map(([name, type, pay, who, number, ago]) => ({ name, type, pay, payee: PAYEES[who], number, date: daysAgo(ago) })) });
let S = fresh(), filter = "all", photo = null;
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.pets) && s.pets.length) S = s; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const goalOf = p => K.careGoal(p.f, p.costs);
const room = p => p.home ? 0 : Math.max(0, goalOf(p).total - p.given - p.matched), held = p => Math.max(0, p.matched - (p.paid || 0));
const pic = p => p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}">` : animalSvg(p.art, L`Drawing of ${esc(p.name)}`);

/* Give */
function wall() {
  const xs = [0, 1, 2, 3, 5, 7, 4, 6], w = 1240;
  $("wall").innerHTML = `<svg viewBox="0 0 ${w} 192">${xs.map((k, i) => `<g transform="translate(${14 + i * 152} ${i % 2 ? 14 : 30}) scale(${i % 3 ? .82 : .9})">${animalArt(SEED[k].art)}</g>`).join("")}<rect y="158" width="${w}" height="38" fill="light-dark(#e98a1f,#5b3a4a)"/><path d="M0 158h${w}" stroke="light-dark(#fff3d1,#8d6a5a)" stroke-width="5"/>${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 62} 178h62M${i * 62 + (i % 2 ? 0 : 31)} 162v16M${i * 62 + 31 - (i % 2 ? 0 : 31)} 178v18" stroke="light-dark(#c96f10,#442a38)" stroke-width="2.5"/>`).join("")}</svg>`;
}
function drawGive() {
  $("pool").innerHTML = `${L`<b>${rm(S.left)}</b> left to match, from ${esc(S.sponsor)}`}<div class="bar"><i style="width:${100 * S.left / S.total}%"></i></div>${L`You have ${rm(Math.max(0, K.RULES.payerMonthly - S.payer))} of matching left this month.`}`;
  const list = S.pets.filter(p => filter === "all" || (filter === "cat") === !!+p.f.cat).map(p => ({ p, d: goalOf(p).days, r: room(p) })).sort((a, b) => (b.r > 0) - (a.r > 0) || b.d - a.d);
  $("cards").innerHTML = list.map(({ p, r }) => { const g = goalOf(p).total; return `<article class="card"><div class="pic" style="background:${p.bg}">${pic(p)}</div><h3>${esc(p.name)}</h3><p>${esc(p.mine ? p.line : L(p.line))}</p><div class="bar" title="${L`${rm(p.given)} given, ${rm(p.matched)} matched`}"><i style="width:${100 * p.given / g}%"></i><i class="m" style="width:${100 * p.matched / g}%"></i></div><small>${r > 0 ? L`${rm(p.given)} given + ${rm(p.matched)} matched of ${rm(g)}` : p.home ? L`Found a home` : L`Fully funded at ${rm(g)}`}</small><button class="go" data-give="${esc(p.id)}" ${r > 0 ? "" : "disabled"}>${r > 0 ? L`Give to ${esc(p.name)}` : p.home ? L`Found a home` : L`Goal reached`}</button></article>`; }).join("") || `<p>${L`No animals here yet.`}</p>`;
  $("ledger").innerHTML = `<thead><tr><th>${L`Animal`}</th><th>${L`For`}</th><th>${L`Paid to`}</th><th>${L`Invoice`}</th><th class="n">${L`From the pool`}</th></tr></thead><tbody>${S.bills.slice(0, 6).map(b => `<tr><td>${esc(b.name)}</td><td>${CARE[b.type]()}</td><td>${esc(b.payee)}</td><td>${esc(b.number)}, ${esc(b.date)}</td><td class="n">${rm(b.pay)}</td></tr>`).join("")}</tbody>`;
}
const CARE = { food: () => L`Food`, vaccine: () => L`Vaccination`, neuter: () => L`Neutering`, treat: () => L`Vet treatment` };
let cur = null, amount = 10, pay = "qr", tip = false;
const quote = () => K.matchFor({ gift: Math.min(amount, room(cur)), pool: S.left, payerMatched: S.payer, petRoom: Math.max(0, room(cur) - amount), deviceCount: S.dev[cur.id] || 0, newOwner: !!cur.fresh, linked: !!cur.mine, petMatched: cur.matched });
function drawGift() {
  const r = room(cur), ok = Number.isFinite(amount) && amount >= 1 && amount <= r, q = ok ? quote() : { match: 0, why: "" }, fee = ok ? K.FEES[pay].fee(amount) : 0, g = goalOf(cur);
  $("g-sum").innerHTML = ok ? `<span class="big">${rm(amount + q.match)}</span> ${q.match ? L`for ${esc(cur.name)}: ${rm(amount)} from you and ${rm(q.match)} from the pool.` : L`for ${esc(cur.name)}: ${rm(amount)} from you.`}${q.why ? `<br><small>${esc(L(q.why))}</small>` : ""}<br><small>${L`About ${Math.max(1, Math.round((amount + q.match - fee) / Math.max(.5, g.perDay * cur.f.quantity)))} days of care. Payment fee ${rm(fee)} (${pct(fee / amount)} of your gift).`}${pay === "fpx" && amount < 100 ? " " + L`DuitNow QR costs less at this size.` : ""}${tip ? " " + L`The extra RM1 goes to the site, not the animal, and is not matched.` : ""}</small>` : `<span class="err">${L`Enter an amount from RM1 to ${rm(r)}.`}</span>`;
  $("g-pay").disabled = !ok; $("giftForm").querySelectorAll("[data-a]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.a === amount)); $("giftForm").querySelectorAll("[data-p]").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === pay));
}
function openGift(id) { tip = false;
  cur = S.pets.find(p => p.id === id); if (!cur) return; const r = room(cur); amount = Math.min(10, r);
  $("giftForm").innerHTML = `<h2 id="g-title">${L`Give to ${esc(cur.name)}`}</h2><div class="row">${[5, 10, 25, 50].filter(a => a <= r).map(a => `<button type="button" data-a="${a}">RM${a}</button>`).join("")}</div><label>${L`Another amount, RM`}<input id="g-amt" type="number" min="1" step="1" inputmode="decimal" value="${amount}"></label><div style="height:12px"></div><span class="lbl">${L`Pay with`}</span><div class="row">${Object.entries(K.FEES).map(([k, f]) => `<button type="button" data-p="${k}">${L(f.name)}</button>`).join("")}</div><label class="check"><input type="checkbox" id="g-tip"${tip ? " checked" : ""}> ${L`Add RM1 to help run the site`}</label><p id="g-sum" aria-live="polite"></p><div class="row"><button type="button" class="go" id="g-pay">${L`Pay (simulated)`}</button><button type="button" id="g-close">${L`Cancel`}</button></div>`;
  drawGift(); if (!$("gift").open) $("gift").showModal();
}
$("giftForm").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.a) { amount = +b.dataset.a; $("g-amt").value = amount; drawGift(); }
  else if (b.dataset.p) { pay = b.dataset.p; drawGift(); }
  else if (b.id === "g-close") $("gift").close();
  else if (b.id === "g-pay") {
    const q = quote(), fee = K.FEES[pay].fee(amount);
    cur.given += amount; cur.matched += q.match; S.left -= q.match; S.payer += q.match; if (q.match) S.dev[cur.id] = (S.dev[cur.id] || 0) + 1; save(); drawGive(); drawTeam(); drawBill();
    $("giftForm").innerHTML = `<h2 id="g-title">${L`Thank you from ${esc(cur.name)}`}</h2><dl><dt>${L`Your gift`}</dt><dd>${rm(amount)}</dd><dt>${L`Payment fee`}</dt><dd>−${rm(fee)}</dd><dt>${L`Match reserved`}</dt><dd>${rm(q.match)}</dd>${tip ? `<dt>${L`To run the site`}</dt><dd>${rm(1)}</dd>` : ""}<dt class="t">${L`For ${esc(cur.name)}'s care`}</dt><dd class="t">${rm(amount - fee + q.match)}</dd></dl><p>${L`The match is paid to a vet or feed supplier against an invoice, never in cash. This was a simulated payment.`}</p><button type="button" class="go" id="g-close">${L`Done`}</button>`;
  }
});
$("giftForm").addEventListener("input", e => { if (e.target.id === "g-tip") { tip = e.target.checked; drawGift(); } if (e.target.id === "g-amt") { amount = Math.round(parseFloat(e.target.value) * 100) / 100; drawGift(); } });
$("giftForm").addEventListener("submit", e => { e.preventDefault(); const b = $("g-pay"); if (b && !b.disabled) b.click(); });
$("cards").addEventListener("click", e => { const b = e.target.closest("[data-give]"); if (b) openGift(b.dataset.give); });
document.querySelector(".filters").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; filter = b.dataset.f; document.querySelectorAll(".filters button").forEach(x => x.setAttribute("aria-pressed", x === b)); drawGive(); });
$("reset").addEventListener("click", () => { S = fresh(); save(); drawGive(); drawSponsor(); drawTeam(); drawBill(); });

/* Team up. A team is an animal, a number of friends and a week counter. Its gifts follow the same match rules as everyone else's. */
const TP = KAWAN_DATA.results.team_plan.table, BRICKS = 40, waiting = () => S.pets.filter(p => room(p) > 0 && !p.mine).sort((a, b) => goalOf(b).days - goalOf(a).days);
const invited = (() => { try { const q = new URLSearchParams(location.search), id = q.get("team"); return id && S.pets.some(p => p.id === id && !p.mine) ? { pet: id, name: (q.get("name") || "").slice(0, 24), n: Math.min(30, Math.max(2, parseInt(q.get("n")) || 8)) } : null; } catch (e) { return null; } })();
const petOptions = (el, list, keep) => { el.innerHTML = list.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join(""); if (list.some(p => p.id === keep)) el.value = keep; };
function teamNow() {      // the running team, or a plan for the animal chosen on the form
  const t = S.team, p = S.pets.find(x => x.id === (t ? t.pet : $("t-pet").value)), n = t ? t.n : +$("t-n").value;
  return { t, p, n, plan: t ? t.plan : p && K.teamPlan({ room: room(p), days: goalOf(p).days, members: n, pool: S.left }) };
}
function drawTeam() {
  const list = waiting(), t0 = S.team, now = S.pets.find(p => t0 && p.id === t0.pet); petOptions($("t-pet"), now && !list.includes(now) ? [now, ...list] : list, t0 ? t0.pet : $("t-pet").value);
  const { t, p, n, plan } = teamNow(); ["t-name", "t-pet", "t-n"].forEach(i => $(i).disabled = !!t); $("t-no").textContent = n;
  if (!p) { $("t-plan").innerHTML = `<p>${L`Every animal here is funded.`}</p>`; $("t-wall").innerHTML = ""; ["t-give", "t-home", "t-share"].forEach(i => $(i).hidden = true); return; }
  const done = !room(p), g = goalOf(p), name = esc(p.name);
  $("t-plan").innerHTML = `<div class="figs"><div><b class="big">${rm(plan.share)}</b><span>${L`a week from each friend`}</span></div><div><b class="big">${plan.weeks}</b><span>${L`weeks, because ${name} may wait about ${Math.round(g.days)} days`}</span></div></div><p class="note" style="margin-top:0">${L`The plan still works if one friend in four stops.`} ${L`On past listings, plans sized by the model covered ${pct(TP["Model (used)"].care_days_covered)} of care days. One length for every animal covered ${pct(TP["Same length for all"].care_days_covered)}.`}</p>`;
  $("t-give").hidden = $("t-share").hidden = false; $("t-home").hidden = !t || done; $("t-give").textContent = done ? L`Pick the next animal` : t ? L`Give this week's ${rm(plan.share)}` : L`Start the team`; $("t-home").textContent = L`${p.name} finds a home`;
  const f = Math.min(1, (p.given + p.matched) / g.total), own = t ? t.laid : [], laid = p.home && t ? own.length : Math.floor(f * BRICKS + 1e-9), W = 420, bw = 50, bh = 25, top = 292 - Math.floor(laid / 8) * bh;
  const colour = i => own[i] === "you" ? "var(--red)" : own[i] === "team" ? "var(--plum)" : "light-dark(#e98a1f,#b06a2c)";
  $("t-wall").innerHTML = `<h2>${p.home ? L`${name} found a home` : done ? L`${name} is covered` : L`${name}'s wall`}</h2><svg viewBox="0 40 ${W} 260" role="img" aria-label="${L`${laid} of ${BRICKS} bricks laid`}"><path d="M8 166H412" stroke="var(--plum)" stroke-width="2" stroke-dasharray="6 5"/><text x="410" y="${top - 118 < 150 && top - 118 > 120 ? 184 : 160}" text-anchor="end">${L`care covered`}</text><g transform="translate(${150} ${top - 118}) scale(.6)">${p.photo ? "" : animalArt(p.art)}</g>${Array.from({ length: laid }, (_, i) => { const r = Math.floor(i / 8), c = i % 8; return `<rect x="${8 + c * bw + 1.5}" y="${292 - (r + 1) * bh + 1.5}" width="${bw - 3}" height="${bh - 3}" rx="3" fill="${colour(i)}"/>`; }).join("")}<path d="M4 294H416" stroke="var(--line)" stroke-width="3"/></svg>
  <p>${L`${laid} of ${BRICKS} bricks laid`}${p.home ? "" : ", " + L`${rm(p.given + p.matched)} of ${rm(g.total)} for care`}.</p>${t ? `<p><b>${esc(t.name)}</b>: ${L`${t.week} ${t.week === 1 ? L`week` : L`weeks`} in a row`}. <span style="color:var(--red)">■</span> ${L`you`} <span style="color:var(--plum)">■</span> ${L`friends`}</p>` : `<p>${L`Orange bricks came from earlier givers.`}</p>`}`;
}
function teamGift(p, amount, mine) {      // one member's gift: returns what the pool added
  const a = Math.min(amount, room(p)); if (a <= 0) return [0, 0];
  const q = K.matchFor({ gift: a, pool: S.left, payerMatched: mine ? S.payer : S.team.each, petRoom: Math.max(0, room(p) - a), newOwner: !!p.fresh, petMatched: p.matched });
  p.given += a; p.matched += q.match; S.left -= q.match; if (mine) S.payer += q.match; return [a, q.match];
}
const lay = (p, who) => { const n = Math.floor(Math.min(1, (p.given + p.matched) / goalOf(p).total) * BRICKS + 1e-9); for (let i = 0; i < n; i++) S.team.laid[i] ??= who; };
$("t-give").addEventListener("click", () => {
  const { t, p, n, plan } = teamNow(); if (!p) return; $("t-done").textContent = "";
  if (t && !room(p)) { const next = waiting()[0]; $("t-say").textContent = ""; S.team = null; save(); drawTeam(); if (next) { $("t-pet").value = next.id; drawTeam(); } return; }
  if (!t) { S.team = { name: $("t-name").value.trim() || L`Our team`, pet: p.id, n, plan, week: 0, each: 0, laid: [] }; lay(p, "before"); }
  const T = S.team; T.week++; if (T.week % 4 === 1) T.each = 0;      // friends' monthly match limit starts again every four weeks
  let sum = teamGift(p, plan.share, true); lay(p, "you"); let gave = 1, most = 0;
  for (let i = 1; i < n; i++) if ((i * 7 + T.week * 3) % 5) { const x = teamGift(p, plan.share, false); if (x[0]) { gave++; sum = [sum[0] + x[0], sum[1] + x[1]]; most = Math.max(most, x[1]); } }
  T.each += most; lay(p, "team"); save(); drawGive(); drawSponsor(); drawTeam(); drawBill();
  $("t-say").textContent = L`Week ${T.week}: ${gave} of ${n} gave ${rm(sum[0])}, and the pool added ${rm(sum[1])}.`;
});
$("t-home").addEventListener("click", () => {
  const { p } = teamNow(); if (!p || p.home) return; const back = held(p); p.home = true; p.matched -= back; S.left += back; S.total = Math.max(S.total, S.left); save(); drawGive(); drawSponsor(); drawTeam(); drawBill();
  $("t-say").textContent = L`Good news. ${rm(back)} of unused match went back to the pool, and your team can pick the next animal.`;
});
$("t-share").addEventListener("click", async () => {
  const { t, p, n, plan } = teamNow(), name = t ? t.name : $("t-name").value.trim() || L`Our team`, link = `${location.origin === "null" || location.protocol === "file:" ? "https://liebesleid1905.github.io/kawan-match-fund/" : location.origin + location.pathname}?team=${encodeURIComponent(p.id)}&n=${n}&name=${encodeURIComponent(name)}&lang=${lang}#team`;
  const text = L`${name} is looking after ${p.name} until it finds a home. Join with ${rm(plan.share)} a week, and a sponsor doubles it: ${link}`;
  try { await navigator.clipboard.writeText(text); $("t-done").textContent = L`Copied.`; } catch (x) { $("t-done").textContent = text; }
});
$("tmForm").addEventListener("input", drawTeam); $("tmForm").addEventListener("submit", e => e.preventDefault());

/* Bills. K.checkBill decides, and this only shows the answer and moves the reserved money. */
function drawBill(keep) {
  const list = S.pets.filter(p => held(p) > 0), p0 = $("b-pet").value; petOptions($("b-pet"), list, p0); const p = S.pets.find(x => x.id === $("b-pet").value);
  if (!keep) $("b-out").innerHTML = p ? `<h3>${L`${rm(held(p))} is reserved for ${esc(p.name)}`}</h3><p>${L`The page checks the payee, the date, the amount and whether the invoice was used before.`}</p>` : `<h3>${L`No matched money is waiting`}</h3>`;
}
$("blForm").addEventListener("submit", e => {
  e.preventDefault(); const p = S.pets.find(x => x.id === $("b-pet").value); if (!p) return;
  const b = { payee: $("b-payee").value, number: $("b-number").value.trim(), date: $("b-date").value, type: $("b-type").value, amount: parseFloat($("b-amount").value) };
  const r = K.checkBill(b, { payees: PAYEES, seen: S.bills.map(K.billKey), reserved: held(p) }), first = r.state === "paid" && p.fresh;
  if (r.state === "paid") { p.paid = (p.paid || 0) + r.pay; p.fresh = false; S.bills.unshift({ name: p.name, type: b.type, pay: r.pay, payee: b.payee, number: b.number, date: b.date }); save(); drawGive(); drawSponsor(); drawTeam(); drawBill(true); }
  $("b-out").innerHTML = r.state === "paid" ? `<h3>${L`Paid: ${rm(r.pay)} to ${esc(b.payee)}`}</h3><p>${r.pay < b.amount ? L`The other ${rm(b.amount - r.pay)} comes from ${esc(p.name)}'s public gifts.` : L`The pool covered the whole bill.`} ${L`It is now on the public list on the <a href="#give">Give page</a>.`}${first ? " " + L`The first invoice cleared, so the RM100 limit is lifted.` : ""}</p>` : `<h3>${r.state === "hold" ? L`Waiting for a person` : L`Not paid`}</h3><p>${L(r.why)}</p>`;
});
$("blForm").addEventListener("input", () => drawBill());

/* Campaign */
const num = (id, lo, hi, d) => { const v = parseFloat($(id).value); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
function readPet() {
  return { f: { cat: +$("f-cat").value, age: num("f-age", 0, 240, 0), gender: +$("f-gender").value, size: +$("f-size").value, fur: +$("f-fur").value, vaccinated: +$("f-vaccinated").value, dewormed: +$("f-dewormed").value, sterilized: +$("f-sterilized").value, health: +$("f-health").value, quantity: Math.round(num("f-quantity", 1, 20, 1)), fee: num("f-fee", 0, 1000, 0), photos: Math.round(num("f-photos", 0, 30, 0)), video: +$("f-video").checked, desc_len: $("f-story").value.length, breed_group: +$("f-breed_group").value }, costs: { perDay: num("f-perday", 0, 200, 0), vaccine: num("f-vaccine", 0, 2000, 0), neuter: num("f-neuter", 0, 3000, 0) } };
}
const typicalS = [.973, .767, .497, .280];   // observed shares still waiting in the 14,993 listings
function curve(s, name) {
  const W = 420, H = 200, x = d => 44 + d / 100 * (W - 120), y = p => 12 + (1 - p) * (H - 42), pts = v => [[0, 1], [0, v[0]], [7, v[1]], [30, v[2]], [90, v[3]], [100, v[3]]].map(([d, p]) => `${x(d)},${y(p)}`).join(" ");
  const e = s[3], t = typicalS[3], gap = Math.abs(y(e) - y(t)) < 16 ? (e > t ? -9 : 9) : 0;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L`Chance ${esc(name)} is still waiting: ${pct(s[2])} after 30 days, ${pct(s[3])} after 90 days`}">${[0, .5, 1].map(p => `<path d="M44 ${y(p)}H${x(100)}" stroke="var(--line)"/><text x="38" y="${y(p) + 4}" text-anchor="end">${p * 100}%</text>`).join("")}${[0, 30, 60, 90].map(d => `<text x="${x(d)}" y="${H - 8}" text-anchor="middle">${d ? L`day ${d}` : L`listed`}</text>`).join("")}<polyline points="${pts(typicalS)}" fill="none" stroke="var(--soft)" stroke-width="2" stroke-dasharray="5 4"/><polyline points="${pts(s)}" fill="none" stroke="var(--plum)" stroke-width="3" stroke-linejoin="round"/><text x="${x(100) + 6}" y="${y(e) + 4 + gap}" style="fill:var(--ink);font-weight:700">${esc(name.slice(0, 9))}</text><text x="${x(100) + 6}" y="${y(t) + 4 - gap}">${L`average`}</text></svg>`;
}
function drawPet() {
  const { f, costs } = readPet(), s = K.survival(K.petVector(f)), g = K.careGoal(f, costs), name = $("f-name").value.trim() || L`This animal`;
  const tries = [[L`five or more photos`, f.photos < 5 && { photos: 5 }], [L`a story of about 400 characters`, f.desc_len < 300 && { desc_len: 400 }], [L`a video`, !f.video && { video: 1 }], [L`deworming done`, f.dewormed !== 1 && { dewormed: 1 }]]
    .filter(t => t[1]).map(([n, ch]) => [n, g.days - K.expectedDays(K.survival(K.petVector({ ...f, ...ch })))]).filter(t => t[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 3);
  $("petOut").innerHTML = `<h2>${L`${esc(name)} may wait about ${Math.round(g.days)} days`}</h2><p>${L`Counted over the first 100 days. The line shows the chance of still waiting.`}</p>${curve(s, name)}
  <h3>${L`Care goal: ${rm(g.total)}`}</h3><dl><dt>${L`${Math.round(g.days)} days of care at ${rm(g.perDay)}`}${f.quantity > 1 ? " × " + f.quantity : ""}</dt><dd>${rm(g.food)}</dd>${g.vaccine ? `<dt>${L`Vaccination`}</dt><dd>${rm(g.vaccine)}</dd>` : ""}${g.neuter ? `<dt>${L`Neutering`}</dt><dd>${rm(g.neuter)}</dd>` : ""}</dl>
  ${tries.length ? `<h3>${L`What shorter waits had in common`}</h3><ul class="tips">${tries.map(t => `<li>${L`${t[0]}: about ${Math.round(t[1])} ${Math.round(t[1]) === 1 ? L`day` : L`days`} less`}</li>`).join("")}</ul><p class="note" style="margin-top:0">${L`A pattern in past listings, not a promise.`}</p>` : ""}
  <button type="button" class="go" id="c-add">${L`Publish to the demo`}</button> <button type="button" id="c-copy">${L`Copy a share message`}</button><p id="c-done" role="status"></p>`;
}
const ART = { 0: { c: "#c98d55", dark: "#946033", c2: "#fbe9d2", ear: "flop" }, 1: { cat: 1, c: "#a7a0ac", dark: "#77707e", mark: "stripes", c2: "#f3eef5" } };
$("petOut").addEventListener("click", async e => {
  const name = $("f-name").value.trim() || L`New friend`, { f, costs } = readPet(), story = $("f-story").value.trim();
  if (e.target.id === "c-add") {
    const id = "u" + Date.now().toString(36); S.pets.push({ id, name, line: story.length > 110 ? story.slice(0, 107).replace(/\s\S*$/, "") + "…" : story || L`Waiting for a home.`, art: ART[f.cat], bg: "#c9d8f5", f, costs, given: 0, matched: 0, fresh: true, mine: true, photo }); photo = null; $("f-photo").value = ""; save(); drawGive(); drawSponsor(); drawTeam(); drawBill();
    $("c-done").innerHTML = L`${esc(name)} is on the <a href="#give">Give page</a>. Other people's gifts are matched up to RM100 until your first invoice clears. Your own gifts to it are not matched.`;
  }
  if (e.target.id === "c-copy") {
    const goal = rm(K.careGoal(f, costs).total), both = [`${name} needs ${goal} for care while waiting for a home. Every ringgit you give is matched 1:1 while the pool lasts.`, `${name} memerlukan ${goal} untuk kos penjagaan sementara menunggu rumah baharu. Setiap ringgit derma anda dipadankan 1:1 selagi tabung masih ada.`], t = (lang === "ms" ? both.reverse() : both).join("\n\n");
    try { await navigator.clipboard.writeText(t); $("c-done").textContent = L`Copied, in English and Malay.`; } catch (x) { $("c-done").textContent = t; }
  }
});
$("petForm").addEventListener("input", e => {
  if (e.target.id === "f-cat") { const cat = +e.target.value; $("f-breed_group").value = cat ? 1 : 0; $("f-perday").value = cat ? K.COST.catDay : K.COST.dogDay; $("f-neuter").value = cat ? K.COST.neuterCat : K.COST.neuterDog; }
  if (e.target.id !== "f-photo") drawPet();
});
$("petForm").addEventListener("submit", e => e.preventDefault());
$("f-photo").addEventListener("change", e => {
  const file = e.target.files[0]; photo = null; if (!file) return; const im = new Image();
  im.onload = () => { const c = document.createElement("canvas"), k = Math.min(1, 600 / Math.max(im.width, im.height)); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); photo = c.toDataURL("image/jpeg", .8); URL.revokeObjectURL(im.src); $("f-photos").value = Math.max(1, +$("f-photos").value || 0); drawPet(); };
  im.onerror = () => { e.target.value = ""; $("c-done").innerHTML = `<span class="err">${L`That file could not be read as an image.`}</span>`; };
  im.src = URL.createObjectURL(file);
});

/* Sponsor */
let ratio = 1;
function drawSponsor() {
  const pool = +$("s-pool").value, pp = R.per_pool[ratio + ":1"], arm = R.arms[ratio]; $("s-out").textContent = rm(pool);
  $("s-verdict").innerHTML = `<div class="figs"><div><b class="big">${rm(Math.round(pool * pp.public_gifts_matched))}</b><span>${L`in public gifts your pool can match at ${ratio}:1`}</span></div><div><b class="big">${pct(arm.response, 1)}</b><span>${L`of past donors gave when offered ${ratio}:1 (${pct(R.arms[0].response, 1)} with no match)`}</span></div></div><p>${ratio === 1 ? L`We suggest 1:1. In a trial with 50,083 donors, bigger matches did not bring clearly more gifts.` : L`${ratio}:1 uses up the pool ${ratio === 2 ? L`twice` : L`three times`} as fast. In a trial with 50,083 donors it did not bring clearly more gifts than 1:1.`}</p><p class="note" style="margin-top:0">${L`Of the public gifts at 1:1, we estimate the match itself causes about ${rm(Math.round(pool * R.per_pool["1:1"].caused_by_match))}. The range runs from none to ${rm(Math.round(pool * R.per_pool["1:1"].hi))}.`}</p>`;
  let left = pool; const rows = S.pets.map(p => ({ p, g: goalOf(p), r: room(p) })).filter(o => o.r > 0).sort((a, b) => b.g.days - a.g.days).map(o => { const share = ratio / (ratio + 1), m = Math.min(left, o.r * share); left -= m; return { ...o, m }; });
  const days = rows.reduce((a, o) => a + (o.m + o.m / ratio) / Math.max(.5, o.g.perDay * o.p.f.quantity), 0);
  $("spOut").innerHTML = `<h2>${L`Where the pool would go`}</h2><p>${L`Longest expected wait first, and never past an animal's care goal.`}</p><table><thead><tr><th>${L`Animal`}</th><th class="n">${L`Expected wait`}</th><th class="n">${L`From your pool`}</th></tr></thead><tbody>${rows.map(o => `<tr><td>${esc(o.p.name)}</td><td class="n">${L`${Math.round(o.g.days)} days`}</td><td class="n">${rm(Math.round(o.m))}</td></tr>`).join("")}</tbody></table><p style="margin-top:14px">${rows.length ? L`With matching public gifts, that covers about ${Math.round(days).toLocaleString("en-MY")} animal-days of care.` : L`Every animal here is funded.`}${left >= 1 ? " " + L`${rm(Math.round(left))} stays in the pool for the next animals.` : ""}</p>`;
}
$("s-pool").addEventListener("input", drawSponsor);
$("s-ratio").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ratio = +b.dataset.r; $("s-ratio").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); drawSponsor(); });
$("spForm").addEventListener("submit", e => { e.preventDefault(); const n = $("s-name").value.trim() || L`A friend`, v = +$("s-pool").value; S.sponsor = n; S.total = S.left + v; S.left += v; save(); drawGive(); $("s-done").innerHTML = L`Added. ${rm(S.left)} is now ready to match on the <a href="#give">Give page</a>, at 1:1.`; });

/* Donors */
const HEADS = ["Name,Months since last gift,Number of gifts,Years giving,Largest gift (RM)", "Nama,Bulan sejak derma terakhir,Bilangan derma,Tahun menderma,Derma terbesar (RM)"], PEOPLE = `
Aisyah,1,24,3,30
Wei Ling,14,2,2,100
Kumar,3,9,4,50
Farid,26,1,2,20
Mei Yee,0,41,6,25
Daniel,7,5,5,200
Siti,11,3,3,50
Jason,38,1,3,50
Priya,2,3,1,150
Hafiz,19,6,7,35
Chong,5,12,8,60
Nurul,30,2,4,25
Ravi,9,1,1,10
Lina,4,1,1,30
Azman,22,1,2,50`;
let ranked = [];
function drawDonors() {
  const { rows, errors } = K.parseDonors($("d-csv").value, L`Row`), sc = K.donorScores(rows); $("d-err").innerHTML = errors.slice(0, 5).map(x => `<p class="err">${esc(L.from(x))}</p>`).join("") + (errors.length > 5 ? `<p class="err">${L`And ${errors.length - 5} more rows.`}</p>` : "");
  ranked = rows.map((r, i) => ({ ...r, s: sc[i] })).sort((a, b) => b.s - a.s); const n = Math.max(1, Math.round(ranked.length * .2)), top = ranked[0]?.s || 1;
  $("dnOut").innerHTML = ranked.length ? `<h2>${n === 1 ? L`Start with this person` : L`Start with these ${n} people`}</h2><p>${L`In the trial, the top fifth of the list held ${pct(R.donor["Boosted model (used)"].gifts_in_top20)} of everyone who gave.`}</p>${ranked.slice(0, 60).map((r, i) => `<div class="hb"><span>${esc(r.name)}${i < n ? ` <span class="tag">${L`first`}</span>` : ""}</span><div><i class="${i < n ? "on" : ""}" style="width:${100 * r.s / top}%"></i></div><b>${i + 1}</b></div>`).join("")}${ranked.length > 60 ? `<p>${L`Showing 60 of ${ranked.length}. The copied list has everyone.`}</p>` : ""}<button type="button" id="d-copy">${L`Copy the ranked list`}</button> <span id="d-done" role="status"></span><p class="note">${L`Bars compare people within this list. They are not chances of giving, because the model learned from US donors.`}</p>` : `<h2>${L`Your ranked list appears here`}</h2>`;
}
let dnWait = 0; $("d-csv").addEventListener("input", () => { clearTimeout(dnWait); dnWait = setTimeout(drawDonors, 120); });   // a long paste can fire once per line
$("d-file").addEventListener("change", async e => { const f = e.target.files[0]; if (f) { $("d-csv").value = await f.text(); drawDonors(); } });
$("dnForm").addEventListener("submit", e => e.preventDefault());
$("dnOut").addEventListener("click", async e => { if (e.target.id !== "d-copy") return; const q = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v, t = L`Rank,Name` + "\n" + ranked.map((r, i) => `${i + 1},${q(r.name)}`).join("\n"); try { await navigator.clipboard.writeText(t); $("d-done").textContent = L`Copied.`; } catch (x) { $("d-done").textContent = L`Copying is blocked in this browser.`; } });

/* Proof */
const bars = (rows, on, max, fmt = v => pct(v)) => rows.map(([n, v]) => `<div class="hb"><span>${n}</span><div><i class="${n === on ? "on" : ""}" style="width:${Math.max(0, 100 * v / max)}%"></i></div><b>${fmt(Math.max(0, v))}</b></div>`).join("");
function drawProof() {
  const a = R.allocation, d = R.donor, m = R.arms;
  $("proof").innerHTML = `<div><h3>${L`Money reaches animals that really wait`}</h3>${bars([[L`Random`, a["Random animals"].waited_over_100d], [L`Fewest photos`, a["Fewest photos"].waited_over_100d], [L`Oldest first`, a["Oldest animals"].waited_over_100d], [L`Logistic model`, a["Logistic hazard"].waited_over_100d], ["Kawan", a["Boosted hazard (used)"].waited_over_100d]], "Kawan", .6)}<p>${L`Share of funded animals that waited over 100 days, when the pool covers one in five. ${R.n_pets.toLocaleString("en")} past listings, with whole rescuers held out.`}</p></div>
  <div><h3>${L`A 1:1 match is enough`}</h3>${bars([[L`No match`, m[0].response], ["1:1", m[1].response], ["2:1", m[2].response], ["3:1", m[3].response]], "1:1", .026, v => pct(v, 2))}<p>${L`Share of donors who gave, in a randomised trial. Any match beat none (p = ${R.tests["Any match vs none, response"].p.toFixed(3)}). The gap between 3:1 and 1:1 could be chance (p = ${R.tests["3:1 vs 1:1, response"].p.toFixed(2)}).`}</p></div>
  <div><h3>${L`Ask a fifth, reach most givers`}</h3>${bars([[L`Random`, .2], [L`RFM score`, d["Classic RFM score"].gifts_in_top20], [L`Most recent`, d["Most recent first"].gifts_in_top20], [L`Logistic model`, d["Logistic regression"].gifts_in_top20], ["Kawan", d["Boosted model (used)"].gifts_in_top20]], "Kawan", .65)}<p>${L`Share of all gifts found in the top fifth of the list. ${R.n_donors.toLocaleString("en")} donors, five-fold cross-validation.`}</p></div>`;
  const e = R.econ_per_1000, row = (n, k) => `<tr><td>${n}</td>${e[k].map(v => `<td class="n">${k === "gifts" ? Math.round(v) : k === "cost_share_pct" ? Math.round(v) + "%" : "RM" + Math.round(v)}</td>`).join("")}</tr>`;
  $("econ").innerHTML = `<thead><tr><th>${L`Per 1,000 monthly users`}</th><th class="n">${L`Low`}</th><th class="n">${L`Middle`}</th><th class="n">${L`High`}</th></tr></thead><tbody>${row(L`Gifts made`, "gifts")}${row(L`Public gifts`, "public")}${row(L`Sponsor match`, "sponsor_match")}${row(L`Payment fees`, "fees")}${row(L`Hosting and domain`, "running_cost")}${row(L`Left for animals`, "net")}</tbody>`;
}
function drawAttack() {
  const fakes = +$("a-fakes").value, accounts = +$("a-acc").value, on = { payer: $("a-payer").checked, goal: $("a-goal").checked, link: $("a-link").checked, fresh: $("a-fresh").checked }; $("a-fo").textContent = fakes; $("a-ao").textContent = accounts;
  const o = { fake: 0, real: 0, left: 0 }; for (let i = 1; i <= 20; i++) { const r = K.attack({ fakes, accounts, on, seed: i * 7919 }); for (const k in o) o[k] += r[k] / 20; }
  $("atOut").innerHTML = `<b class="big">${pct(o.fake)}</b><p>${L`of a RM5,000 pool gets reserved for fake animals.`}</p>${bars([[L`Fake animals`, o.fake], [L`Real animals`, o.real], [L`Unused`, o.left]], L`Fake animals`, 1)}<p>${L`Reserved is not paid. A match is released only to a vet or supplier with an invoice. Without one, it goes back to the pool.`}</p>`;
}
$("atForm").addEventListener("input", drawAttack); $("atForm").addEventListener("submit", e => e.preventDefault());
$("selftest").addEventListener("click", () => { const t = performance.now(), p = K.parity(); $("st-out").textContent = p.bad.length ? L`${p.bad.length} of ${p.total} cases differ.` : L`All ${p.total} cases match the notebook, in ${Math.max(1, Math.round(performance.now() - t))} ms.`; });

/* Add to your site */
let ver = "match", trialK = 1;
const COUNTRY = { MYR: [4, 70, 290, "5, 10, 25, 50"], SGD: [5, 60, 200, "5, 10, 25, 50"], IDR: [15000, 200000, 600000, "10000, 25000, 50000, 100000"], INR: [80, 600, 2000, "50, 100, 250, 500"], PHP: [60, 600, 1500, "50, 100, 250, 500"], THB: [40, 400, 1200, "20, 50, 100, 200"], USD: [3, 40, 150, "5, 10, 25, 50"], GBP: [3, 45, 150, "3, 5, 10, 20"], EUR: [3, 50, 150, "5, 10, 20, 50"] };
$("e-currency").addEventListener("input", e => { const c = COUNTRY[e.target.value]; ["e-day", "e-vaccine", "e-neuter", "e-amounts"].forEach((i, k) => $(i).value = c[k]); });      // example costs only
const local = () => { const o = { currency: $("e-currency").value, day: $("e-day").value, vaccine: $("e-vaccine").value, neuter: $("e-neuter").value, amounts: $("e-amounts").value }; if (o.currency === "MYR" && COUNTRY.MYR.every((v, k) => String(v) === [o.day, o.vaccine, o.neuter, o.amounts][k])) return {}; const a = o.amounts.split(",").map(Number).filter(v => v > 0); return { ...o, amounts: a.join(","), cap: 5 * (a[1] || a[0] || 10), pool: 134 * (a[1] || a[0] || 10) }; };
const listing = () => ({ name: $("e-name").value.trim() || "Arang", type: $("e-type").value, age: $("e-age").value, photos: $("e-photos").value, vaccinated: $("e-vaccinated").value, neutered: $("e-neutered").value, sponsor: $("e-sponsor").value.trim(), pool: 1340, lang: lang === "ms" ? "ms" : "", ...local() });
const snippet = () => { const l = listing(); return `<div data-kawan data-trial="on"${Object.entries(l).filter(([, v]) => v !== "").map(([k, v]) => `\n  data-${k}="${esc(v)}"`).join("")}></div>\n<script src="https://liebesleid1905.github.io/kawan-match-fund/widget.js"><\/script>`; };
function drawEmbed() { $("e-code").textContent = snippet(); KawanWidget.mount($("e-widget"), listing(), { arm: ver }); }
$("emForm").addEventListener("input", drawEmbed); $("emForm").addEventListener("submit", e => e.preventDefault());
$("e-ver").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ver = b.dataset.v; $("e-ver").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); drawEmbed(); });
$("e-copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(snippet()); $("e-done").textContent = L`Copied.`; } catch (x) { $("e-done").textContent = L`Copying is blocked here. Select the code above.`; } });
const count = v => Math.round(v).toLocaleString("en-MY"), planned = () => { const b = num("p-base", .05, 50, .7) / 100, l = num("p-lift", 5, 300, 25) / 100; if (b * (1 + l) >= 1) return null; const [a, c] = K.visitorsNeeded(b, l, trialK); return a + c; };
function drawPlan() {
  const n = planned(), m = n && n / num("p-month", 1, 1e8, 20000);
  $("p-out").innerHTML = n ? `<b class="big">${count(n)}</b><p>${L`visitors in total, or about ${m < 1.5 ? L`one month or less` : m > 120 ? L`more than ten years` : L`${Math.max(2, Math.round(m))} months`} at your traffic.`}</p>${m > 12 ? `<p>${L`That is long. Run it across many listings, or look for a larger rise.`}</p>` : ""}<p class="note">${L`With this many, a real rise of that size is found 80% of the time. When there is no real rise, the test still claims one about ${pct(R.trial_sim.false_alarm_planned)} of the time. Checking 20 times and stopping early raises that to ${pct(R.trial_sim.false_alarm_peeking)}.`}</p>` : `<p class="err">${L`Those two numbers together pass 100%. Lower one of them.`}</p>`;
  drawRead();
}
function drawRead() {
  const v = ["r-n0", "r-g0", "r-n1", "r-g1"].map(i => $(i).value.trim() === "" ? NaN : Number($(i).value)), t = K.verdict(...v, planned() || Infinity, trialK), pp = x => (100 * x).toFixed(2);
  const head = { invalid: L`Check the four numbers`, split: L`The split looks broken`, early: L`Keep going: ${count(t.seen)} of ${count(t.planned)} visitors`, works: L`The match brings more givers`, hurts: L`The match brings fewer givers`, unclear: L`No clear difference` }[t.state];
  const text = { invalid: L`Use whole numbers, with no more givers than visitors.`, split: L`One version got far more visitors than planned. Fix the cause before reading anything into the result.`, early: L`No verdict yet. Stopping early because a result looks good is how false wins happen.`, works: L`Keep it at 1:1 for everyone.`, hurts: L`Turn the match off and ask why.`, unclear: L`The true effect may be small or zero. Do not pay for a bigger match on this evidence.` }[t.state];
  $("r-out").innerHTML = `<h3>${head}</h3><p>${text}</p>${["works", "hurts", "unclear"].includes(t.state) ? `<p>${L`${pp(t.rate0)}% gave without the match and ${pp(t.rate1)}% with it. The gap is ${pp(t.diff)} points, and plausibly between ${pp(t.lo)} and ${pp(t.hi)} (p = ${t.p < .001 ? L`under 0.001` : t.p.toFixed(3)}).`}</p>` : ""}`;
}
$("plForm").addEventListener("input", drawPlan); $("plForm").addEventListener("submit", e => e.preventDefault());
$("rdForm").addEventListener("input", () => { trialK = 1; drawPlan(); }); $("rdForm").addEventListener("submit", e => e.preventDefault());
const preset = (id, k, base, lift, vals) => $(id).addEventListener("click", () => { trialK = k; $("p-base").value = base; $("p-lift").value = lift; ["r-n0", "r-g0", "r-n1", "r-g1"].forEach((i, j) => $(i).value = vals[j]); drawPlan(); });
preset("r-early", 1, .7, 25, [21000, 146, 21100, 190]); preset("r-done", 1, .7, 25, [40400, 285, 40300, 361]);
{ const a = R.arms, n1 = a[1].letters + a[2].letters + a[3].letters; preset("r-us", 2, 1.8, 25, [a[0].letters, Math.round(a[0].letters * R.trial_replay.rate0), n1, Math.round(n1 * R.trial_replay.rate1)]); }

/* Views */
const VIEWS = ["give", "team", "campaign", "sponsor", "donors", "embed", "proof"];
function route() { const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "give"; if (v === "sponsor") drawSponsor(); VIEWS.forEach(x => $("v-" + x).hidden = x !== v); document.querySelectorAll("nav a").forEach(a => a.getAttribute("href") === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")); const c = document.querySelector("nav a[aria-current]"), n = c.parentNode; n.scrollLeft = c.offsetLeft - n.offsetLeft - 16; scrollTo(0, 0); }
addEventListener("hashchange", route);

/* Language. Everything typed stays; the sample donor list changes only if nobody has edited it. */
function setLang(l) {
  const old = $("d-csv").value; lang = l; document.documentElement.lang = l; page(); document.title = L`Kawan match fund`;
  if (!old || HEADS.some(h => old === h + PEOPLE)) $("d-csv").value = HEADS[l === "ms" ? 1 : 0] + PEOPLE;
  $("lang").textContent = l === "ms" ? "English" : "Bahasa Melayu"; $("lang").lang = l === "ms" ? "en" : "ms"; $("samplePage").href = "listing.html?lang=" + l;
  ["s-done", "st-out", "e-done", "t-say", "t-done"].forEach(i => $(i).textContent = "");
  drawGive(); drawTeam(); drawPet(); drawBill(); drawSponsor(); drawDonors(); drawProof(); drawAttack(); drawEmbed(); drawPlan(); route();
}
$("lang").addEventListener("click", () => { const l = lang === "ms" ? "en" : "ms"; KawanText.remember(l); setLang(l); });
$("b-date").value = daysAgo(1);
if (invited && !S.team) { petOptions($("t-pet"), waiting(), invited.pet); $("t-n").value = invited.n; if (invited.name) $("t-name").value = invited.name; }
wall(); setLang(lang);
}

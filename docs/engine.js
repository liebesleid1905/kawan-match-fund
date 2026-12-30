/* Kawan engine: model inference, care goals, match rules. No DOM, so Node can test it. */
(function (root) {
  const DATA = root.KAWAN_DATA || (typeof require !== "undefined" ? require("./data.js") : null);
  const M = DATA.models, SIG = x => 1 / (1 + Math.exp(-x));

  function predict(model, x) {
    let s = 0;
    for (const [f, t, l, r] of model.trees) {
      let i = 0;
      while (f[i] !== -1) i = x[f[i]] <= t[i] ? l[i] : r[i];
      s += t[i];
    }
    return SIG(s);
  }

  /* Same clipping as pet_features() in the notebook. */
  const clip = (v, a, b) => Math.min(b, Math.max(a, Number(v) || 0));
  function petVector(p) {
    return [p.cat ? 1 : 0, clip(p.age, 0, 120), +p.gender, +p.size, +p.fur, +p.vaccinated, +p.dewormed, +p.sterilized,
      +p.health, clip(p.quantity, 1, 20), clip(p.fee, 0, 1000), clip(p.photos, 0, 30), p.video ? 1 : 0,
      clip(p.desc_len, 0, 3000), +p.breed_group];
  }
  function survival(vec) {
    let s = 1; const out = [];
    for (let k = 0; k < 4; k++) { s *= 1 - predict(M.pet, vec.concat(k)); out.push(s); }
    return out;
  }
  const expectedDays = ([a, b, c, d]) => (a + b) / 2 * 7 + (b + c) / 2 * 23 + (c + d) / 2 * 60 + d * 10;

  /* Default costs in RM. Every one can be changed on the form. */
  const COST = { dogDay: 4, catDay: 2, vaccine: 70, neuterDog: 290, neuterCat: 185 };
  function careGoal(p, costs) {
    const days = expectedDays(survival(petVector(p))), c = costs || {}, q = clip(p.quantity, 1, 20);
    const perDay = c.perDay ?? (p.cat ? COST.catDay : COST.dogDay);
    const food = Math.round(perDay * Math.round(days) * q);
    const vaccine = +p.vaccinated === 2 ? (c.vaccine ?? COST.vaccine) * q : 0;
    const neuter = +p.sterilized === 2 && +p.age >= 5 ? (c.neuter ?? (p.cat ? COST.neuterCat : COST.neuterDog)) * q : 0;
    return { days, perDay, food, vaccine, neuter, total: Math.max(20, food + vaccine + neuter) };
  }

  function donorScores(rows) {
    const g = rows.map(r => r.top_gift), n = g.length;
    return rows.map((r, i) => {
      let below = 0, same = 0;
      for (const v of g) { if (v < g[i]) below++; else if (v === g[i]) same++; }
      const pct = n === 1 ? .5 : (below + (same + 1) / 2) / n;      // same as pandas rank(pct=True)
      return predict(M.donor, [clip(r.recency, 0, 120), clip(r.gifts, 0, 200), clip(r.years, 0, 40), pct]);
    });
  }

  const RULES = { payerMonthly: 50, deviceRepeats: 3, newOwner: 100 };
  /* Returns the matched amount and the reason if it is less than the gift. */
  function matchFor({ gift, pool, payerMatched = 0, petRoom = Infinity, linked = false, deviceCount = 0, newOwner = false, petMatched = 0, monthly = RULES.payerMonthly }, on = { payer: 1, goal: 1, link: 1, fresh: 1 }) {
    let m = gift, why = "", code = "";
    const cap = (v, c, reason) => { if (v < m) { m = Math.max(0, v); why = reason; code = c; } };
    cap(pool, "pool", "The match pool is running out.");
    if (on.payer) cap(monthly - payerMatched, "person", `Each person gets up to RM${RULES.payerMonthly} matched a month.`);
    if (on.goal) cap(petRoom, "goal", "The match stops at this animal's care goal.");
    if (on.fresh && newOwner) cap(RULES.newOwner - petMatched, "new", `New rescuers can hold up to RM${RULES.newOwner} in matches until a first invoice clears.`);
    if (on.link && linked) cap(0, "own", "A listing's own rescuer is not matched.");
    if (on.link && deviceCount >= RULES.deviceRepeats) cap(0, "device", "Several matched gifts came from this device, so the match is held for review.");
    return { match: Math.round(m * 100) / 100, why, code };
  }

  /* A team keeps one animal going. The wait model sets the number of weeks, so the weekly share ends when the need is expected to end.
     `drop` is a planning assumption: the share of members who stop giving. */
  function teamPlan({ room, days, members, pool = Infinity, drop = .25 }) {
    const weeks = Math.max(1, Math.ceil(days / 7)), active = Math.max(1, members * (1 - drop)), months = weeks * 12 / 52;
    const need = room / (active * months), match = Math.min(need / 2, RULES.payerMonthly, pool / (active * months));     // per person per month
    return { weeks, share: Math.max(1, Math.ceil((need - match) * 12 / 52 * 2) / 2) };                                     // RM a week, rounded up to 50 sen
  }

  /* Checks a bill before any matched money moves. "stop" is final, "hold" waits for a person, "paid" goes straight to the vet or supplier. */
  const BILL_LIMIT = { food: 300, vaccine: 150, neuter: 400, treat: 500 };      // RM; above this a person looks first
  const billKey = b => (b.payee + "|" + b.number).toLowerCase().replace(/[^a-z0-9|]/g, "");
  function checkBill(b, { payees, seen = [], reserved = 0, today = new Date() }) {
    const day = Math.floor((today - new Date(b.date + "T00:00:00")) / 864e5), out = (state, why, pay = 0) => ({ state, why, pay });
    if (!(b.amount > 0) || !String(b.number).trim() || Number.isNaN(day)) return out("stop", "Fill in the amount, the invoice number and the date.");
    if (seen.includes(billKey(b))) return out("stop", "This invoice number from this payee was already used.");
    if (day < 0) return out("stop", "The invoice date is in the future.");
    if (!(reserved > 0)) return out("stop", "No matched money is reserved for this animal yet.");
    if (!payees.includes(b.payee)) return out("hold", "This payee is not verified yet, so a person checks it first.");
    if (day > 90) return out("hold", "The invoice is more than 90 days old, so a person checks it first.");
    if (b.amount > BILL_LIMIT[b.type]) return out("hold", "The amount is above the usual range for this kind of care, so a person checks it first.");
    return out("paid", "", Math.round(Math.min(b.amount, reserved) * 100) / 100);
  }

  const FEES = { qr: { name: "DuitNow QR or e-wallet", fee: a => a * .012 }, card: { name: "Credit or debit card", fee: a => a * .017 + .5 }, fpx: { name: "FPX online banking", fee: () => 1.25 } };

  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  /* The notebook's synthetic attack, run through matchFor(). */
  function attack({ fakes = 10, accounts = 8, pool = 5000, on, seed = 1 }) {
    const u = rng(seed), int = n => Math.floor(u() * n), norm = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
    const ev = [];
    for (let i = 0; i < 400; i++) ev.push([u(), 0, "d" + int(330), "v" + int(330), int(60), Math.round(Math.exp(3.1 + .6 * norm()))]);
    for (let a = 0; a < fakes; a++) for (let j = 0; j < accounts; j++) for (let r = 0; r < 5; r++) ev.push([u(), 1, `a${a}_${j}`, `x${a}_${j / 3 | 0}`, 100 + a, 50, j === 0]);
    ev.sort((a, b) => a[0] - b[0]);
    const goal = {}, fresh = {}, payer = {}, pet = {}, dev = {}, got = [0, 0]; let left = pool;
    for (let p = 0; p < 100 + fakes; p++) { goal[p] = 120 + 300 * u(); fresh[p] = p >= 100 || u() < .3; }
    for (const [, bad, who, d, p, gift, linked] of ev) {
      const dk = d + "|" + p;
      const { match } = matchFor({ gift, pool: left, payerMatched: payer[who] || 0, petRoom: goal[p] - (pet[p] || 0), linked, deviceCount: dev[dk] || 0, newOwner: fresh[p], petMatched: pet[p] || 0 }, on);
      left -= match; got[bad] += match; payer[who] = (payer[who] || 0) + match; pet[p] = (pet[p] || 0) + match; if (match > 0) dev[dk] = (dev[dk] || 0) + 1;
    }
    return { fake: got[1] / pool, real: got[0] / pool, left: left / pool };
  }

  function parity() {
    const P = M.parity, bad = []; let max = 0;
    P.pet_x.forEach((x, i) => { const s = survival(x), e = Math.max(...s.map((v, k) => Math.abs(v - P.pet_s[i][k]))); max = Math.max(max, e); if (e > 1e-5 || Math.abs(expectedDays(s) - P.pet_days[i]) > 1e-3) bad.push("pet " + i); });
    P.donor_x.forEach((x, i) => { const e = Math.abs(predict(M.donor, x) - P.donor_p[i]); max = Math.max(max, e); if (e > 1e-5) bad.push("donor " + i); });
    return { total: P.pet_x.length + P.donor_x.length, bad, max };
  }
  /* CSV with a header row. Accepts comma, semicolon or tab, any column order. */
  function parseDonors(text, rowWord = "Row") {
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(l => l.trim()); if (lines.length < 2) return { rows: [], errors: ["Paste a header row and at least one donor."] };
    const sep = [",", ";", "\t"].sort((a, b) => lines[0].split(b).length - lines[0].split(a).length)[0];
    const cells = l => { const o = []; let c = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { o.push(c.trim()); c = ""; } else c += ch; } o.push(c.trim()); return o; };
    const head = cells(lines[0]).map(h => h.toLowerCase()), find = re => head.findIndex(h => re.test(h));
    const ix = { name: find(/name|nama|donor|penderma|id/), recency: find(/month|recen|bulan/), gifts: find(/number|count|gifts|times|freq|bilangan|kali|kekerapan/), years: find(/year|tahun/), top_gift: find(/largest|highest|top|max|biggest|amount|terbesar|tertinggi|amaun/) };
    const names = { name: "name", recency: "months since last gift", gifts: "number of gifts", years: "years giving", top_gift: "largest gift" };
    const miss = Object.keys(ix).filter(k => ix[k] < 0); if (miss.length) return { rows: [], errors: ["Missing column: " + miss.map(k => names[k]).join(", ") + "."] };
    const rows = [], errors = [];
    lines.slice(1).forEach((l, i) => {
      const c = cells(l), num = k => { const v = (c[ix[k]] ?? "").replace(/rm|\s|,/gi, ""); return v === "" ? NaN : Number(v); };
      const r = { name: c[ix.name] || rowWord + " " + (i + 2), recency: num("recency"), gifts: num("gifts"), years: num("years"), top_gift: num("top_gift") };
      const wrong = ["recency", "gifts", "years", "top_gift"].filter(k => !Number.isFinite(r[k]) || r[k] < 0);
      if (wrong.length) errors.push(`Row ${i + 2} skipped: check ${wrong.map(k => names[k]).join(", ")}.`); else rows.push(r);
    });
    return { rows, errors };
  }
  /* A listing as a website holds it (words, not codes) becomes model input. Unknown values fall back to "not sure" or a typical listing. */
  function fromListing(l) {
    const w = v => String(v ?? "").trim().toLowerCase(), pick = (v, map, d) => map[w(v)] ?? d, num = (v, d) => { const n = parseFloat(v); return w(v) !== "" && Number.isFinite(n) ? n : d; };
    const cat = w(l.type) === "cat" ? 1 : 0, yn = { yes: 1, no: 2, unsure: 3 };
    return { cat, age: num(l.age, 12), gender: pick(l.sex, { male: 1, female: 2, mixed: 3 }, 1), size: pick(l.size, { small: 1, medium: 2, large: 3, "extra large": 4 }, 2), fur: pick(l.fur, { short: 1, medium: 2, long: 3 }, 1),
      vaccinated: pick(l.vaccinated, yn, 3), dewormed: pick(l.dewormed, yn, 3), sterilized: pick(l.neutered, yn, 3), health: pick(l.health, { healthy: 1, minor: 2, serious: 3 }, 1),
      quantity: num(l.quantity, 1), fee: num(l.fee, 0), photos: num(l.photos, 1), video: w(l.video) === "yes" ? 1 : 0, desc_len: num(l.story, 200), breed_group: pick(l.breed, { mixed: 0, domestic: 1, named: 2 }, cat ? 1 : 0) };
  }

  /* The match trial: same formulas as section 6 of the notebook. */
  const cdf = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), q = d * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - q : q; };
  const two = z => 2 * (1 - cdf(Math.abs(z)));
  function visitorsNeeded(base, lift, k = 1) {
    const p1 = base * (1 + lift), z = 1.959963985 + .841621234, n0 = z * z * (base * (1 - base) + p1 * (1 - p1) / k) / (p1 - base) ** 2;
    return [Math.ceil(n0), Math.ceil(k * n0)];
  }
  function readTrial(n0, g0, n1, g1, k = 1) {
    const p0 = g0 / n0, p1 = g1 / n1, se = Math.sqrt(p0 * (1 - p0) / n0 + p1 * (1 - p1) / n1), d = p1 - p0, e1 = (n0 + n1) * k / (1 + k), e0 = n0 + n1 - e1;
    return { rate0: p0, rate1: p1, diff: d, lo: d - 1.96 * se, hi: d + 1.96 * se, p: se > 0 ? two(d / se) : 1, split_p: two(Math.sqrt((n0 - e0) ** 2 / e0 + (n1 - e1) ** 2 / e1)) };
  }
  /* What to tell a person. No verdict before the planned size, and none at all if the split is broken. */
  function verdict(n0, g0, n1, g1, planned, k = 1) {
    if (![n0, g0, n1, g1].every(v => Number.isInteger(v) && v >= 0) || !n0 || !n1 || g0 > n0 || g1 > n1) return { state: "invalid" };
    const t = readTrial(n0, g0, n1, g1, k), seen = n0 + n1;
    if (t.split_p < .001) return { state: "split", ...t };
    if (seen < planned) return { state: "early", seen, planned, ...t };
    return { state: t.p < .05 ? (t.diff > 0 ? "works" : "hurts") : "unclear", ...t };
  }
  function armOf(id) { let h = 2166136261; for (const c of id + "|match-trial-1") { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296 < .5 ? "match" : "plain"; }
  const api = { predict, petVector, survival, expectedDays, careGoal, COST, donorScores, matchFor, teamPlan, checkBill, billKey, BILL_LIMIT, RULES, FEES, attack, parity, parseDonors, fromListing, visitorsNeeded, readTrial, verdict, armOf, R: DATA.results, typical: M.typical };
  if (typeof module !== "undefined") module.exports = api; else root.Kawan = api;
})(typeof window !== "undefined" ? window : globalThis);

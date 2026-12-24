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
  function matchFor({ gift, pool, payerMatched = 0, petRoom = Infinity, linked = false, deviceCount = 0, newOwner = false, petMatched = 0 }, on = { payer: 1, goal: 1, link: 1, fresh: 1 }) {
    let m = gift, why = "";
    const cap = (v, reason) => { if (v < m) { m = Math.max(0, v); why = reason; } };
    cap(pool, "The match pool is running out.");
    if (on.payer) cap(RULES.payerMonthly - payerMatched, `Each person gets up to RM${RULES.payerMonthly} matched a month.`);
    if (on.goal) cap(petRoom, "The match stops at this animal's care goal.");
    if (on.fresh && newOwner) cap(RULES.newOwner - petMatched, `New rescuers can hold up to RM${RULES.newOwner} in matches until a first invoice clears.`);
    if (on.link && linked) cap(0, "A listing's own rescuer is not matched.");
    if (on.link && deviceCount >= RULES.deviceRepeats) cap(0, "Several matched gifts came from this device, so the match is held for review.");
    return { match: Math.round(m * 100) / 100, why };
  }

  const FEES = { qr: { name: "DuitNow QR", fee: a => a * .012 }, fpx: { name: "FPX bank transfer", fee: () => 1.25 } };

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
  function parseDonors(text) {
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(l => l.trim()); if (lines.length < 2) return { rows: [], errors: ["Paste a header row and at least one donor."] };
    const sep = [",", ";", "\t"].sort((a, b) => lines[0].split(b).length - lines[0].split(a).length)[0];
    const cells = l => { const o = []; let c = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { o.push(c.trim()); c = ""; } else c += ch; } o.push(c.trim()); return o; };
    const head = cells(lines[0]).map(h => h.toLowerCase()), find = re => head.findIndex(h => re.test(h));
    const ix = { name: find(/name|donor|id/), recency: find(/month|recen/), gifts: find(/number|count|gifts|times|freq/), years: find(/year/), top_gift: find(/largest|highest|top|max|biggest|amount/) };
    const names = { name: "name", recency: "months since last gift", gifts: "number of gifts", years: "years giving", top_gift: "largest gift" };
    const miss = Object.keys(ix).filter(k => ix[k] < 0); if (miss.length) return { rows: [], errors: ["Missing column: " + miss.map(k => names[k]).join(", ") + "."] };
    const rows = [], errors = [];
    lines.slice(1).forEach((l, i) => {
      const c = cells(l), num = k => { const v = (c[ix[k]] ?? "").replace(/rm|\s|,/gi, ""); return v === "" ? NaN : Number(v); };
      const r = { name: c[ix.name] || "Row " + (i + 2), recency: num("recency"), gifts: num("gifts"), years: num("years"), top_gift: num("top_gift") };
      const wrong = ["recency", "gifts", "years", "top_gift"].filter(k => !Number.isFinite(r[k]) || r[k] < 0);
      if (wrong.length) errors.push(`Row ${i + 2} skipped: check ${wrong.map(k => names[k]).join(", ")}.`); else rows.push(r);
    });
    return { rows, errors };
  }
  const api = { predict, petVector, survival, expectedDays, careGoal, COST, donorScores, matchFor, RULES, FEES, attack, parity, parseDonors, R: DATA.results, typical: M.typical };
  if (typeof module !== "undefined") module.exports = api; else root.Kawan = api;
})(typeof window !== "undefined" ? window : globalThis);

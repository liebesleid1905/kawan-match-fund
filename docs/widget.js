/* Kawan widget. Put this script on a page and mark a spot with <div data-kawan data-name="Bruno" data-type="dog" data-age="96"></div>.
   Text is English, or Malay when the page is <html lang="ms"> or the tag has data-lang="ms".
   It draws in a shadow root, so the host page's styles and the widget's never touch. It sends nothing anywhere:
   it fires "kawan" events on the document, and the host page can pass those to the analytics it already has. */
(function () {
  const base = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, "") : "";
  const load = f => new Promise((ok, no) => { const s = document.createElement("script"); s.src = base + f; s.onload = ok; s.onerror = () => no(new Error(f)); document.head.append(s); });
  const ready = () => ready.p ??= (async () => { if (!window.Kawan) { await load("data.js"); await load("engine.js"); } if (!window.KawanText) await load("i18n.js"); })();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rm = v => "RM" + (Math.round(v * 100) / 100).toLocaleString("en-MY", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const visitor = () => { try { let v = localStorage.getItem("kawan-visitor"); if (!v) localStorage.setItem("kawan-visitor", v = crypto.randomUUID ? crypto.randomUUID() : String(Math.random())); return v; } catch (e) { return visitor.v ??= String(Math.random()); } };
  const CSS = `:host{display:block;color-scheme:light}*{box-sizing:border-box}.k{background:#ffc533;color:#2b1a33;border-radius:18px;padding:18px;font:16px/1.45 system-ui,sans-serif}h4{margin:0 0 4px;font-size:21px;line-height:1.2}p{margin:0 0 10px}.bar{display:flex;gap:2px;height:12px;border-radius:6px;background:#fff;overflow:hidden;margin:8px 0 4px}.bar i{background:#d1214a}.bar i+i{background:#5b2a86}small{font-size:14px;display:block}.r{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 10px}button{font:600 16px system-ui,sans-serif;min-height:44px;padding:8px 14px;border-radius:11px;border:1.5px solid #2b1a3333;background:#fff;color:#2b1a33;cursor:pointer}button[aria-pressed=true]{background:#2b1a33;color:#fff}.go{background:#d1214a;color:#fff;border-color:transparent;width:100%}.go:disabled{opacity:.55;cursor:default}:focus-visible{outline:3px solid #5b2a86;outline-offset:2px}`;

  async function mount(el, listing, opts = {}) {
    const root = el.shadowRoot || el.attachShadow({ mode: "open" }), lang = /^ms\b/i.test(listing.lang || document.documentElement.lang) ? "ms" : "en";
    try { await ready(); } catch (e) { root.innerHTML = `<style>${CSS}</style><div class="k"><p>${lang === "ms" ? "Derma tidak dapat dibuat sekarang. Sila cuba sebentar lagi." : "Giving is not available right now. Please try again later."}</p></div>`; return null; }
    const K = window.Kawan, L = window.KawanText.make(() => lang), f = K.fromListing(listing), goal = K.careGoal(f), name = String(listing.name || L`this animal`).slice(0, 40), sponsor = String(listing.sponsor || "").slice(0, 60);
    const arm = opts.arm || (String(listing.trial) === "on" ? K.armOf(visitor()) : "match"), num = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) && n >= 0 ? n : d; };
    const st = { given: Math.min(goal.total, num(listing.raised, 0)), matched: 0, pool: num(listing.pool, 500), payer: 0, count: 0, pick: 10, note: "" };
    const fire = (type, more) => document.dispatchEvent(new CustomEvent("kawan", { detail: { type, version: arm, animal: name, ...more } }));
    const room = () => Math.max(0, goal.total - st.given - st.matched);
    const quote = a => arm === "match" ? K.matchFor({ gift: a, pool: st.pool, payerMatched: st.payer, petRoom: Math.max(0, room() - a), deviceCount: st.count, petMatched: st.matched }) : { match: 0, why: "" };
    root.innerHTML = `<style>${CSS}</style><div class="k" lang="${lang}"></div>`;
    const box = root.querySelector(".k");          // a fresh box per mount, so old click handlers never pile up
    function draw(focus) {
      const r = room(), a = Math.min(st.pick, r), q = quote(a), offer = arm === "match" && quote(10).match === 10, days = Math.max(1, Math.round((a + q.match) / Math.max(.5, goal.perDay * f.quantity)));
      box.innerHTML = `<h4>${offer ? L`Give RM10 and ${esc(name)} gets RM20` : L`Help care for ${esc(name)}`}</h4><p>${offer ? L`${sponsor ? esc(sponsor) : L`A sponsor`} doubles small gifts while the pool lasts.` : L`Your gift pays for food and vet care while waiting for a home.`}</p><div class="bar" role="img" aria-label="${L`${rm(st.given + st.matched)} of ${rm(goal.total)} for care`}"><i style="width:${100 * st.given / goal.total}%"></i><i style="width:${100 * st.matched / goal.total}%"></i></div><small>${L`${rm(st.given + st.matched)} of ${rm(goal.total)} for care`}</small>${r > 0 ? `<div class="r" role="group" aria-label="${L`Amount`}">${[5, 10, 25, 50].map(v => `<button data-a="${v}" aria-pressed="${v === st.pick}">RM${v}</button>`).join("")}</div><button class="go">${q.match ? L`Give ${rm(a)}, ${esc(name)} gets ${rm(a + q.match)}` : L`Give ${rm(a)}`}</button><small style="margin-top:8px">${L`About ${days} ${days === 1 ? L`day` : L`days`} of care.`} ${q.why ? esc(L(q.why)) : ""}</small>` : `<p style="margin-top:10px"><b>${L`Goal reached. Thank you!`}</b></p>`}<small role="status" style="margin-top:6px">${esc(st.note)}</small><small style="margin-top:6px;opacity:.75">${L`Demo: payments are simulated.`}</small>`;
      if (focus) box.querySelector(focus)?.focus();
    }
    box.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.a) { st.pick = +b.dataset.a; st.note = ""; draw(`[data-a="${st.pick}"]`); return; }
      const a = Math.min(st.pick, room()), q = quote(a); if (a <= 0) return;
      st.given += a; st.matched += q.match; st.pool -= q.match; st.payer += q.match; if (q.match) st.count++;
      st.note = q.match ? L`Thank you. ${rm(a)} given and ${rm(q.match)} matched.` : L`Thank you. ${rm(a)} given.`; draw(".go"); fire("gift", { amount: a, matched: q.match });
    };
    draw(); fire("seen", {});
    return { version: arm, goal: goal.total, days: goal.days };
  }
  const scan = () => document.querySelectorAll("[data-kawan]").forEach(el => { if (!el.dataset.kawanDone) { el.dataset.kawanDone = 1; mount(el, el.dataset, el.dataset.version === "match" || el.dataset.version === "plain" ? { arm: el.dataset.version } : {}); } });
  window.KawanWidget = { mount, scan };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", scan) : scan();
})();

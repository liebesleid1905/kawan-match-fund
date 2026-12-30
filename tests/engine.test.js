const t=require("node:test"),a=require("node:assert"),K=require("../docs/engine.js");
t("browser models reproduce the notebook",()=>{const p=K.parity();a.equal(p.total,80);a.deepEqual(p.bad,[]);a.ok(p.max<1e-5)});
const base={cat:0,age:3,gender:1,size:2,fur:1,vaccinated:1,dewormed:1,sterilized:2,health:1,quantity:1,fee:0,photos:3,video:0,desc_len:300,breed_group:0};
t("survival falls and stays in 0..1, odd input included",()=>{for(const x of [base,{...base,age:-5,photos:999,fee:"",quantity:0},{...base,age:"abc",desc_len:1e9}]){const s=K.survival(K.petVector(x));let p=1;for(const v of s){a.ok(v<=p&&v>=0&&Number.isFinite(v));p=v}const g=K.careGoal(x);a.ok(g.days>0&&g.days<=100&&g.total>=20)}});
t("match rules",()=>{const m=o=>K.matchFor({gift:20,pool:1000,...o}).match;a.equal(m({}),20);a.equal(m({pool:5}),5);a.equal(m({pool:0}),0);a.equal(m({payerMatched:45}),5);a.equal(m({payerMatched:60}),0);a.equal(m({petRoom:7}),7);a.equal(m({linked:true}),0);a.equal(m({deviceCount:3}),0);a.equal(m({newOwner:true,petMatched:95}),5)});
t("attack matches the notebook within sampling error",()=>{const all={payer:1,goal:1,link:1,fresh:1};const avg=on=>{let s=0;for(let i=1;i<=60;i++)s+=K.attack({on,seed:i*7919}).fake;return s/60};const f=avg(all),n=avg({});console.log("fake share, rules on",f.toFixed(3),"off",n.toFixed(3));a.ok(Math.abs(f-K.R.abuse["+ new-rescuer limit"].reserved_by_fakes)<.02);a.ok(Math.abs(n-K.R.abuse["No rules"].reserved_by_fakes)<.02)});
t("pool never overspends",()=>{for(let i=0;i<30;i++){const r=K.attack({on:{},seed:i});a.ok(r.left>=-1e-9&&Math.abs(r.fake+r.real+r.left-1)<1e-9)}});
t("donor CSV",()=>{const r=K.parseDonors('Name;Months since last gift;Number of gifts;Years giving;Largest gift\nA;1;20;5;RM 100\n"B; x";30;1;2;20\nC;;1;1;5');a.equal(r.rows.length,2);a.equal(r.rows[1].name,"B; x");a.equal(r.errors.length,1);const s=K.donorScores(r.rows);a.ok(s[0]>s[1]);a.equal(K.parseDonors("").rows.length,0);a.match(K.parseDonors("a,b\n1,2").errors[0],/Missing/);a.equal(K.donorScores([{recency:3,gifts:2,years:1,top_gift:50}]).length,1)});
t("trial maths equals the notebook",()=>{const r=K.R.trial_replay,g=K.readTrial(16687,298,33396,736,2);for(const k in r)a.ok(Math.abs(g[k]-r[k])<1e-6,k+" "+g[k]+" "+r[k]);for(const [k,v] of Object.entries(K.R.trial_plan)){const [,b,l]=k.match(/([\d.]+)% give, lift (\d+)%/);a.equal(K.visitorsNeeded(b/100,l/100).reduce((x,y)=>x+y),v,k)}});
t("verdict guards",()=>{const v=(...x)=>K.verdict(...x).state;a.equal(v(21000,146,21100,190,80088),"early");a.equal(v(40400,285,40300,361,80088),"works");a.equal(v(40400,361,40300,285,80088),"hurts");a.equal(v(40400,300,40300,301,80088),"unclear");a.equal(v(50000,300,30000,250,80088),"split");for(const b of [[0,0,5,1],[5,9,5,1],[1.5,1,5,1],[NaN,1,5,1],[-1,0,5,1]])a.equal(v(...b,10),"invalid");a.equal(v(50000,0,50000,0,80088),"unclear")});
t("visitors are split evenly and stay put",()=>{let m=0;for(let i=0;i<20000;i++)m+=K.armOf("v"+i)==="match";a.ok(Math.abs(m/20000-.5)<.015,m);a.equal(K.armOf("abc"),K.armOf("abc"))});
t("a listing in words becomes model input",()=>{const f=K.fromListing({type:"Cat",age:"7",vaccinated:"NO",neutered:"yes"});a.deepEqual([f.cat,f.age,f.vaccinated,f.sterilized,f.breed_group,f.dewormed],[1,7,2,1,1,3]);const g=K.careGoal(K.fromListing({age:"x",photos:"-3"}));a.ok(g.days>0&&Number.isFinite(g.total))});
t("Malay: placeholders agree and engine messages are found",()=>{const T=require("../docs/i18n.js"),L=T.make(()=>"ms"),p=s=>[...new Set(s.match(/\{\d+\}/g)||[])].sort().join();for(const k in T.MS)a.equal(p(k),p(T.MS[k]),k);
for(const o of [{gift:9,pool:1},{gift:99,pool:999},{gift:9,pool:99,petRoom:1},{gift:50,pool:999,newOwner:true,petMatched:90},{gift:9,pool:99,linked:true},{gift:9,pool:99,deviceCount:9}]){const w=K.matchFor(o).why;a.ok(w&&L(w)!==w,w)}
const e=K.parseDonors("Nama;Bulan sejak derma terakhir;Bilangan derma;Tahun menderma;Derma terbesar (RM)\nAli;1;2;3;40\n;x;2;3;40","Baris");a.equal(e.rows.length,1);a.match(L.from(e.errors[0]),/^Baris 3 dilangkau/);a.equal(T.missing.size,0);
a.equal(L.make,undefined);a.equal(L`Give to ${"$& {0}"}`,"Derma kepada $& {0}")});

t("a team plan always covers the need when the assumed share stays", () => {
  for (const room of [20, 142, 700]) for (const days of [5, 40, 100]) for (const members of [2, 8, 30]) {
    const { weeks, share } = K.teamPlan({ room, days, members }), months = weeks * 12 / 52, active = Math.max(1, members * .75), given = share * weeks;
    a.ok(active * (given + Math.min(given, K.RULES.payerMonthly * months)) >= room - 1e-6, `${room} ${days} ${members}: RM${share} x ${weeks}`);
  }
});
t("bills: never more than reserved, never twice, odd ones wait", () => {
  const today = new Date("2026-12-30T12:00:00"), ctx = { payees: ["Vet"], seen: [], reserved: 40, today }, b = { payee: "Vet", number: "A-1", date: "2026-12-29", type: "food", amount: 90 };
  a.deepEqual(K.checkBill(b, ctx), { state: "paid", why: "", pay: 40 });
  a.equal(K.checkBill({ ...b, number: "a 1" }, { ...ctx, seen: [K.billKey(b)] }).state, "stop");
  for (const x of [{ payee: "Other" }, { amount: 5000 }, { date: "2026-01-01" }]) a.equal(K.checkBill({ ...b, ...x }, ctx).state, "hold");
  for (const x of [{ amount: NaN }, { number: " " }, { date: "" }, { date: "2027-01-05" }, { amount: -1 }]) a.equal(K.checkBill({ ...b, ...x }, ctx).state, "stop");
  a.equal(K.checkBill(b, { ...ctx, reserved: 0 }).state, "stop");
});

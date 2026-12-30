# %% [markdown]
# # Kawan: a match-fund desk for rescue animals
#
# *Kawan* is Malay for *friend*. A sponsor (a vet clinic, a pet-food brand) puts up a pool of money, and every small public gift to a rescue animal is matched from that pool until it runs out.
#
# Running a match fund means making three decisions. Each one gets a model or an experiment behind it here, tested against simple alternatives:
#
# | Decision | Evidence | Data |
# |---|---|---|
# | **Which animals** should the pool cover, and up to how much? | Discrete-time survival model of time to adoption | PetFinder.my Adoption Prediction, 14,993 listings |
# | **What match ratio** should the sponsor offer? | Randomised field experiment | Karlan & List (2007), 50,083 past donors |
# | **Whom** should a rescue ask first? | Donor-ranking model | Same experiment, pre-mailing history only |
#
# The models exported in the last section are the ones the demo site runs in the browser.
#
# **Data access.** Add this competition (*PetFinder.my - AI Fur Good*) as the input and turn Internet on, because the donation data (public domain, CC0) is downloaded from this project's GitHub repository. To run elsewhere, download the competition data yourself and set `KAWAN_PETS` to the path of the adoption `train.csv`. No request is ever sent to petfinder.my.

# %%
import glob, hashlib, io, json, os, time, urllib.request, warnings
warnings.filterwarnings("ignore")
import numpy as np, pandas as pd, lightgbm as lgb, matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, brier_score_loss
from sklearn.model_selection import GroupKFold, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
SEED = 7
rng = np.random.default_rng(SEED)
T0 = time.time()
BLUE, ORANGE, GREY, INK, MUTED = "#257de0", "#f47230", "#c9c9c9", "#191919", "#666666"
plt.rcParams.update({"figure.dpi": 110, "font.size": 10, "axes.spines.top": False, "axes.spines.right": False,
    "axes.edgecolor": "#cccccc", "axes.labelcolor": MUTED, "xtick.color": MUTED, "ytick.color": MUTED,
    "axes.titlelocation": "left", "axes.titleweight": "bold", "axes.titlecolor": INK})
OUT = "/kaggle/working" if os.path.isdir("/kaggle/working") else os.environ.get("KAWAN_OUT", ".")
R = {}   # every number quoted in the writeup is stored here and saved to results.json

# %%
def load_pets():
    # Fixed depths instead of a recursive search: the input folder holds about 174,000 files
    hits = [os.environ["KAWAN_PETS"]] if "KAWAN_PETS" in os.environ else []
    for depth in range(1, 5):
        for tail in ("train.csv", "train/train.csv"):
            hits += [p for p in glob.glob("/kaggle/input/" + "*/"*depth + tail) if "adoption" in p]
    if not hits: raise FileNotFoundError("Add the PetFinder.my - AI Fur Good competition data as an input, or set KAWAN_PETS.")
    return pd.read_csv(hits[0]).sort_values("PetID").reset_index(drop=True)

# Karlan & List (2007), Harvard Dataverse, doi:10.7910/DVN/27853, CC0. The checksum shows it is the published file, unchanged.
KL_URL = "https://raw.githubusercontent.com/liebesleid1905/kawan-match-fund/main/data/karlan_list_2007.dta"
KL_SHA = "7d13b9c4394c567a663c9eed27e1212204b65fe284f64edc772d7f61bdb330b5"
pets = load_pets()
local = os.environ.get("KAWAN_DONORS")
raw = open(local, "rb").read() if local else urllib.request.urlopen(KL_URL, timeout=120).read()
assert hashlib.sha256(raw).hexdigest() == KL_SHA, "The donation file is not the published one."
don = pd.read_stata(io.BytesIO(raw), convert_categoricals=False).astype("float64").rename(columns=dict(
    ratio2="treat_ratio2", ratio3="treat_ratio3", gave="out_gavedum", amount="out_amountgive")).drop(columns="ratio")
don["out_gavedum"] = don.out_gavedum.astype(int)
print("Pets:", pets.shape, "| rescuers:", pets.RescuerID.nunique())
print("Donors:", don.shape)
assert len(pets) == 14993 and pets.PetID.is_unique and len(don) == 50083
R["n_pets"], R["n_rescuers"], R["n_donors"] = len(pets), int(pets.RescuerID.nunique()), len(don)

# %% [markdown]
# ## 1. Which animals? A survival model of the wait
#
# `AdoptionSpeed` is not really a class label. It is an interval-censored waiting time: adopted on day 0, in days 1–7, 8–30 or 31–90, or **still waiting after 100 days**. So I model it as one: a discrete-time hazard model estimates the chance of adoption in each interval given the animal is still there. That yields a full waiting curve, and the area under it is the expected number of days of care, which is what money has to cover.
#
# **Inputs are limited to what a rescuer can type into a short form.** Breed is reduced to mixed / domestic cat / named breed. The cost of that simplification is measured below.

# %%
def pet_features(d):
    desc = d.Description.fillna("")
    b1, b2 = d.Breed1.astype(int), d.Breed2.astype(int)
    f = pd.DataFrame({
        "cat": (d.Type == 2).astype(int), "age": d.Age.clip(0, 120), "gender": d.Gender.astype(int),
        "size": d.MaturitySize.astype(int), "fur": d.FurLength.astype(int),
        "vaccinated": d.Vaccinated.astype(int), "dewormed": d.Dewormed.astype(int), "sterilized": d.Sterilized.astype(int),
        "health": d.Health.astype(int), "quantity": d.Quantity.clip(1, 20), "fee": d.Fee.clip(0, 1000),
        "photos": d.PhotoAmt.clip(0, 30), "video": (d.VideoAmt > 0).astype(int),
        "desc_len": desc.str.len().clip(0, 3000),
        # 307 = mixed breed; 264/265/266 = domestic long/medium/short hair
        "breed_group": np.where((b1 == 307) | (b2 > 0), 0, np.where(b1.isin([264, 265, 266]), 1, 2)),
    })
    return f.astype(float)

PF = list(pet_features(pets.head(2)).columns)
X, speed, resc = pet_features(pets), pets.AdoptionSpeed.values.astype(int), pets.RescuerID.values
EDGES = [0, 7, 30, 90]                       # end day of each interval
waited30, waited100 = (speed >= 3).astype(int), (speed == 4).astype(int)
print(pd.Series(speed).map({0:"day 0",1:"1–7 days",2:"8–30 days",3:"31–90 days",4:"still waiting >100 days"}).value_counts(normalize=True).round(3))

def person_period(X, s):
    """One row per interval an animal was at risk in. Event = adopted in that interval."""
    rows, ev = [], []
    for k in range(4):
        m = s >= k
        r = X[m].copy(); r["period"] = float(k); rows.append(r); ev.append((s[m] == k).astype(int))
    return pd.concat(rows, ignore_index=True), np.concatenate(ev)

def survival(model, X):
    """P(still waiting) after each of the four intervals."""
    h = [model.predict_proba(X.assign(period=float(k)))[:, 1] for k in range(4)]
    return np.cumprod(1 - np.array(h).T, axis=1)

def expected_days(S):
    """Expected days waited in the first 100, assuming adoptions spread evenly inside each interval."""
    s0, s7, s30, s90 = S.T
    return (s0+s7)/2*7 + (s7+s30)/2*23 + (s30+s90)/2*60 + s90*10

GB = dict(n_estimators=220, learning_rate=0.045, num_leaves=15, min_child_samples=80, colsample_bytree=0.7,
          subsample=0.8, subsample_freq=1, reg_lambda=5, verbose=-1, n_jobs=4, random_state=SEED)

class LogitHazard:
    """Baseline: logistic hazard with log-scaled inputs and one intercept per interval."""
    def _x(self, X):
        Z = np.log1p(X.drop(columns="period")); 
        for k in range(1, 4): Z[f"p{k}"] = (X.period == k).astype(float)
        return Z
    def fit(self, X, y): self.m = make_pipeline(StandardScaler(), LogisticRegression(max_iter=500)).fit(self._x(X), y); return self
    def predict_proba(self, X): return self.m.predict_proba(self._x(X))

# %% [markdown]
# **Validation.** Five folds, grouped by rescuer, so a rescuer's animals never sit in both training and test. That matches the real use: a rescuer the model has not seen before. The baselines are the average waiting curve (no features), single-feature rules, and a logistic hazard model.

# %%
def oof_survival(make, X):
    S = np.zeros((len(X), 4))
    for tr, te in GroupKFold(5).split(X, groups=resc):
        px, py = person_period(X.iloc[tr], speed[tr])
        S[te] = survival(make().fit(px, py), X.iloc[te])
    return S

S_gb = oof_survival(lambda: lgb.LGBMClassifier(**GB), X)
S_lr = oof_survival(LogitHazard, X)
S_km = np.zeros_like(S_gb)
for tr, te in GroupKFold(5).split(X, groups=resc):
    S_km[te] = [(speed[tr] > k).mean() for k in range(4)]

def surv_scores(S):
    brier = np.mean([brier_score_loss((speed > k).astype(int), S[:, k]) for k in range(4)])
    return dict(auc_30d=roc_auc_score(waited30, S[:, 2]) if np.ptp(S[:, 2]) > .05 else .5,
                auc_100d=roc_auc_score(waited100, S[:, 3]) if np.ptp(S[:, 3]) > .05 else .5, mean_brier=brier)
tab = pd.DataFrame({"Average curve": surv_scores(S_km), "Logistic hazard": surv_scores(S_lr), "Boosted hazard (used)": surv_scores(S_gb)}).T
for name, v in {"Rule: older first": X.age, "Rule: fewer photos first": -X.photos}.items():
    tab.loc[name] = [roc_auc_score(waited30, v), roc_auc_score(waited100, v), np.nan]
R["survival"] = json.loads(tab.round(4).to_json(orient="index"))
tab.round(3)

# %%
def cluster_boot(stat, groups, n=300):
    """Bootstrap that resamples whole rescuers, because animals from one rescuer are not independent."""
    codes, _ = pd.factorize(groups); order = np.argsort(codes, kind="stable")
    starts = np.r_[0, np.cumsum(np.bincount(codes))]; G = len(starts) - 1; r = np.random.default_rng(SEED); out = []
    for _ in range(n):
        g = r.integers(0, G, G)
        out.append(stat(np.concatenate([order[starts[i]:starts[i+1]] for i in g])))
    return np.percentile(out, [2.5, 97.5], axis=0)

auc_ci = cluster_boot(lambda i: roc_auc_score(waited100[i], S_gb[i, 3]), resc)
gain_ci = cluster_boot(lambda i: roc_auc_score(waited100[i], S_gb[i, 3]) - roc_auc_score(waited100[i], S_lr[i, 3]), resc)
R["auc100_ci"], R["auc100_gain_vs_logit_ci"] = auc_ci.round(3).tolist(), gain_ci.round(3).tolist()
print("AUC, still waiting after 100 days: %.3f  95%% CI [%.3f, %.3f]" % (surv_scores(S_gb)["auc_100d"], *auc_ci))
print("Gain over logistic hazard, 95%% CI [%.3f, %.3f]" % tuple(gain_ci))

# What the short form costs: add colours, exact breed and state back in
XF = X.assign(b1=pets.Breed1.astype(int), b2=pets.Breed2.astype(int), c1=pets.Color1, c2=pets.Color2, state=pets.State).astype(float)
S_full = oof_survival(lambda: lgb.LGBMClassifier(**GB), XF)
R["short_form_cost_auc100"] = round(surv_scores(S_full)["auc_100d"] - surv_scores(S_gb)["auc_100d"], 4)
print("AUC lost by keeping the form short:", R["short_form_cost_auc100"])

# %%
fig, ax = plt.subplots(1, 2, figsize=(10, 3.8))
q = pd.qcut(S_gb[:, 3], 10, labels=False); cal = pd.DataFrame({"p": S_gb[:, 3], "y": waited100, "q": q}).groupby("q").mean()
ax[0].plot([0, .8], [0, .8], color=GREY, lw=1); ax[0].plot(cal.p, cal.y, "o-", color=BLUE, lw=2, ms=7)
ax[0].set(title="Predicted waits match observed waits", xlabel="Predicted share waiting >100 days", ylabel="Observed share")
R["calibration_max_gap_100d"] = round(float((cal.p - cal.y).abs().max()), 3)
imp = pd.Series(lgb.LGBMClassifier(**GB).fit(*person_period(X, speed)).booster_.feature_importance("gain"), PF + ["period"]).drop("period")
imp = (imp / imp.sum()).sort_values().tail(8); ax[1].barh(imp.index, imp.values, color=BLUE, height=.6)
ax[1].set(title="Age matters most, then listing effort", xlabel="Share of model gain"); plt.tight_layout(); plt.show()
R["importance"] = imp.round(3).to_dict(); print("Largest calibration gap in any tenth:", R["calibration_max_gap_100d"])

# %% [markdown]
# ### Does it put money in the right place?
#
# AUC is not the goal. Suppose a sponsor's pool can cover one animal in five. Whom does each rule pick, and did those animals really wait? The ranking is by expected days waiting, and every prediction is out of fold.

# %%
obs_days = np.array([0, 4, 19, 60.5, 100])[speed]       # interval midpoints; capped at 100 for animals still waiting
K = 0.20
def picked(score, i=None):
    i = np.arange(len(speed)) if i is None else i
    top = i[np.argsort(-score[i], kind="stable")[:int(K*len(i))]]
    return np.array([waited30[top].mean(), waited100[top].mean(), obs_days[top].mean()])
noise = rng.random(len(speed)) * 1e-6
rules = {"Random animals": rng.random(len(speed)), "Fewest photos": -X.photos.values + noise, "Oldest animals": X.age.values + noise,
         "Logistic hazard": expected_days(S_lr), "Boosted hazard (used)": expected_days(S_gb), "Perfect foresight": obs_days + noise}
alloc = pd.DataFrame({k: picked(v) for k, v in rules.items()}, index=["waited_over_30d", "waited_over_100d", "mean_days"]).T
alloc.loc["Random animals"] = [waited30.mean(), waited100.mean(), obs_days.mean()]
ci = cluster_boot(lambda i: picked(rules["Boosted hazard (used)"], i) - picked(rules["Oldest animals"], i), resc)
R["allocation"] = json.loads(alloc.round(4).to_json(orient="index")); R["alloc_gain_vs_oldest_ci"] = ci.round(4).tolist()
print("Gain over 'oldest first', 95%% CI: >30d [%.3f, %.3f], >100d [%.3f, %.3f], days [%.1f, %.1f]" % tuple(ci.T.ravel()))
fig, ax = plt.subplots(figsize=(8, 3)); a = alloc.iloc[::-1]
ax.barh(a.index, a.waited_over_100d, color=[BLUE if "used" in k else GREY for k in a.index], height=.62)
for i, v in enumerate(a.waited_over_100d): ax.text(v+.01, i, f"{v:.0%}", va="center", color=INK)
ax.set(title="Share of funded animals that really waited more than 100 days", xticks=[]); ax.spines["bottom"].set_visible(False); plt.tight_layout(); plt.show()
alloc.round(3)

# %% [markdown]
# ### Does it size a team's plan?
#
# The site lets a group of friends keep one animal going until it is adopted, and the model sets how many weeks they sign up for. The fair test is one plan length for every animal, using exactly the same total weeks. Again, every prediction is out of fold.

# %%
def plan_scores(days, i=None):
    i = np.arange(len(speed)) if i is None else i; d, o = days[i], obs_days[i]
    return np.array([np.minimum(d, o).sum()/o.sum(), np.maximum(d-o, 0).sum()/d.sum()])     # care days covered, planned days not needed
def plan_from(score): return np.ceil(score/7)*7
model_plan = plan_from(expected_days(S_gb)); flat_plan = np.full(len(speed), model_plan.mean())
by_type = X.cat.map(pd.Series(model_plan).groupby(X.cat.values).mean()).values
team = pd.DataFrame({"Same length for all": plan_scores(flat_plan), "One length for cats, one for dogs": plan_scores(by_type), "Model (used)": plan_scores(model_plan)}, index=["care_days_covered", "planned_days_unused"]).T
tci = cluster_boot(lambda i: plan_scores(model_plan, i) - plan_scores(np.full(len(speed), model_plan[i].mean()), i), resc)
R["team_plan"] = dict(mean_weeks=round(float(model_plan.mean()/7), 1), table=json.loads(team.round(4).to_json(orient="index")), gain_vs_flat_ci=tci.round(4).tolist())
print("Average plan: %.1f weeks. Gain in care days covered, 95%% CI [%.3f, %.3f]" % (R["team_plan"]["mean_weeks"], *tci.T[0]))
team.round(3)

# %% [markdown]
# ### Where it goes wrong

# %%
grp = {"Dogs": X.cat == 0, "Cats": X.cat == 1, "Under 4 months": X.age < 4, "4–12 months": X.age.between(4, 12), "Over 1 year": X.age > 12,
       "Litters / groups": X.quantity > 1, "No photo": X.photos == 0, "Health issue noted": X.health > 1}
err = pd.DataFrame({k: dict(n=int(m.sum()), auc_100d=roc_auc_score(waited100[m], S_gb[m, 3]), predicted=S_gb[m, 3].mean(), observed=waited100[m].mean()) for k, m in grp.items()}).T
R["errors"] = json.loads(err.round(3).to_json(orient="index"))
top = np.argsort(-expected_days(S_gb))[:int(K*len(speed))]
R["funded_but_adopted_in_7d"] = round(float((speed[top] <= 1).mean()), 3)
print("Funded animals that were actually adopted within a week:", R["funded_but_adopted_in_7d"])
err.round(3)

# %% [markdown]
# The model is weaker inside a single age band than overall, because much of its signal *is* age. Some funded animals leave within a week. For that reason the product never releases a goal up front: **money is released against care invoices as days pass**, and the unspent part of a goal returns to the pool when an animal is adopted.
#
# **Limits.** These are historical listings, and the outcome is "adopted via the listing", not "healthy" or "urgent". The model says nothing about medical urgency, so it sets a *cap and an order*, and the rescuer keeps the final say. The site never shows an animal's odds to the public.

# %% [markdown]
# ## 2. What match ratio? Use an experiment, not a hunch
#
# Karlan & List mailed 50,083 past donors of a US non-profit. A random third got a standard letter, and the rest were told gifts would be matched 1:1, 2:1 or 3:1. Because assignment was random, a plain difference in means is a causal effect.

# %%
don["ratio"] = np.select([don.treatment == 0, don.treat_ratio2 == 1, don.treat_ratio3 == 1], [0, 2, 3], 1)
gave, amt = don.out_gavedum.values, don.out_amountgive.values
arms = don.groupby("ratio").agg(letters=("out_gavedum", "size"), response=("out_gavedum", "mean"), usd_per_letter=("out_amountgive", "mean"))
def diff(y, a, b):
    d = y[a].mean() - y[b].mean(); se = np.sqrt(y[a].var(ddof=1)/a.sum() + y[b].var(ddof=1)/b.sum())
    from scipy.stats import norm
    return dict(diff=float(d), lo=float(d-1.96*se), hi=float(d+1.96*se), p=float(2*norm.sf(abs(d/se))))
r = don.ratio.values
tests = {"Any match vs none, response": diff(gave, r > 0, r == 0), "Any match vs none, $ per letter": diff(amt, r > 0, r == 0),
         "3:1 vs 1:1, response": diff(gave, r == 3, r == 1), "3:1 vs 1:1, $ per letter": diff(amt, r == 3, r == 1),
         "2:1 vs 1:1, response": diff(gave, r == 2, r == 1)}
R["arms"], R["tests"] = json.loads(arms.round(5).to_json(orient="index")), {k: {a: round(b, 5) for a, b in v.items()} for k, v in tests.items()}
R["lift_response"] = round(gave[r > 0].mean()/gave[r == 0].mean() - 1, 3); R["lift_revenue"] = round(amt[r > 0].mean()/amt[r == 0].mean() - 1, 3)
print(arms.round(4), f"\n\nAny match: response +{R['lift_response']:.0%}, revenue per letter +{R['lift_revenue']:.0%}")
pd.DataFrame(tests).T.round(4)

# %% [markdown]
# A match raises the response rate clearly. Its effect on revenue per letter is positive, but its confidence interval just touches zero, so I treat it as likely rather than proven. **A bigger ratio shows no detectable benefit.** That matters for a sponsor with a fixed pool, because a 3:1 match burns the pool three times as fast.

# %%
def per_pool(i):
    """For each 1.00 of sponsor money: public gifts that come with it, and the part the match itself caused."""
    rr, aa = r[i], amt[i]; base = aa[rr == 0].mean(); o = []
    for k in (1, 2, 3):
        m = aa[rr == k].mean(); o += [1/k, (m - base)/(k*m)]
    return np.array(o)
bs = np.array([per_pool(rng.integers(0, len(r), len(r))) for _ in range(400)]); pt = per_pool(np.arange(len(r)))
pool = pd.DataFrame({"public_gifts_matched": pt[::2], "caused_by_match": pt[1::2], "lo": np.percentile(bs[:, 1::2], 2.5, 0), "hi": np.percentile(bs[:, 1::2], 97.5, 0)}, index=["1:1", "2:1", "3:1"])
R["per_pool"] = json.loads(pool.round(3).to_json(orient="index")); pool.round(3)

# %% [markdown]
# So the site fixes the match at **1:1**. The honest reading for sponsors is that at 1:1, each RM1 travels with RM1 of public gifts, but most of those gifts would have come anyway. The sponsor's own ringgit is the main new money, and the match adds some on top.
#
# **Should only "persuadable" donors see the match?** I tested an uplift model with cross-fitting. If it worked, donors it ranks highest should show a bigger match effect than the rest.

# %%
don["years"], don["mrm2"] = don.years.fillna(don.years.median()), don.mrm2.fillna(don.mrm2.median())
D = pd.DataFrame({"recency": don.mrm2.clip(0, 120), "gifts": don.freq.clip(0, 200), "years": don.years.clip(0, 40),
                  "top_gift_pct": don.hpa.rank(pct=True)})      # percentile inside the list, so currency and era drop out
t = (r > 0).astype(int); up = np.zeros(len(D))
small = dict(n_estimators=60, learning_rate=.05, num_leaves=6, min_child_samples=400, verbose=-1, random_state=SEED, n_jobs=4)
for tr, te in StratifiedKFold(5, shuffle=True, random_state=SEED).split(D, gave*2+t):
    m1, m0 = [lgb.LGBMClassifier(**small).fit(D.iloc[tr][t[tr] == v], gave[tr][t[tr] == v]) for v in (1, 0)]
    up[te] = m1.predict_proba(D.iloc[te])[:, 1] - m0.predict_proba(D.iloc[te])[:, 1]
hi = up >= np.median(up)
def eff(i): 
    e = lambda m: gave[i][m & (t[i] == 1)].mean() - gave[i][m & (t[i] == 0)].mean()
    return e(hi[i]) - e(~hi[i])
b = [eff(rng.integers(0, len(t), len(t))) for _ in range(400)]
R["uplift_top_minus_bottom"] = dict(diff=round(eff(np.arange(len(t))), 5), ci=np.percentile(b, [2.5, 97.5]).round(5).tolist())
print("Match effect, top half minus bottom half by predicted uplift:", R["uplift_top_minus_bottom"])

# %% [markdown]
# The interval includes zero, so there is no evidence that targeting works, and I dropped the idea. **Everyone sees the same 1:1 match**, which is also simpler and fairer.

# %% [markdown]
# ## 3. Whom to ask first? Ranking a rescue's own donor list
#
# Small rescues have a list of past supporters and very little time. This model ranks the list using four things any spreadsheet has: months since last gift, number of gifts, years as a donor, and largest gift (as a percentile *within the list*).
#
# **Leakage check first.** The largest-gift column carries a lot of signal, so I checked that it was recorded *before* the mailing.

# %%
g = don[don.out_gavedum == 1]
R["gift_exceeds_hpa"] = round(float((g.out_amountgive > g.hpa).mean()), 3)
print(f"{R['gift_exceeds_hpa']:.0%} of gifts are larger than the 'highest previous gift'. That is impossible if the column included the new gift.")
MONO = [-1, 1, 0, 0]     # response may only fall with recency gap and only rise with number of gifts
DP = dict(n_estimators=120, learning_rate=.05, num_leaves=8, min_child_samples=300, reg_lambda=10, monotone_constraints=MONO, verbose=-1, random_state=SEED, n_jobs=4)
def oof_donor(make, folds):
    p = np.zeros(len(D))
    for tr, te in folds: p[te] = make().fit(D.iloc[tr], gave[tr]).predict_proba(D.iloc[te])[:, 1]
    return p
skf = list(StratifiedKFold(5, shuffle=True, random_state=SEED).split(D, gave))
p_gb = oof_donor(lambda: lgb.LGBMClassifier(**DP), skf)
p_lr = oof_donor(lambda: make_pipeline(StandardScaler(), LogisticRegression()), skf)
qs = lambda s: pd.qcut(s.rank(method="first"), 5, labels=False)
rfm = (qs(-D.recency) + qs(D.gifts) + qs(D.top_gift_pct)).values
tie = rng.random(len(D)) * 1e-6
cands = {"Random order": rng.random(len(D)), "Most recent first": -D.recency.values + tie, "Classic RFM score": rfm + tie, "Logistic regression": p_lr, "Boosted model (used)": p_gb}
def top20(s, i=None):
    i = np.arange(len(s)) if i is None else i
    k = i[np.argsort(-s[i])[:len(i)//5]]; return gave[k].sum()/gave[i].sum(), amt[k].sum()/amt[i].sum()
dt = pd.DataFrame({k: dict(auc=roc_auc_score(gave, v), gifts_in_top20=top20(v)[0], money_in_top20=top20(v)[1]) for k, v in cands.items()}).T
dt.loc["Random order"] = [.5, .2, .2]
b = np.array([[top20(p_gb, i)[0], top20(p_gb, i)[0] - top20(cands["Classic RFM score"], i)[0]] for i in (rng.integers(0, len(D), len(D)) for _ in range(300))])
R["donor"] = json.loads(dt.round(4).to_json(orient="index")); R["donor_top20_ci"] = np.percentile(b[:, 0], [2.5, 97.5]).round(3).tolist(); R["donor_gain_vs_rfm_ci"] = np.percentile(b[:, 1], [2.5, 97.5]).round(3).tolist()
print("Top-20%% capture 95%% CI %s, gain over RFM %s" % (R["donor_top20_ci"], R["donor_gain_vs_rfm_ci"])); dt.round(3)

# %%
fig, ax = plt.subplots(figsize=(6.4, 4)); x = np.linspace(0, 1, 101)
for (k, c, lw) in [("Random order", GREY, 1.5), ("Classic RFM score", ORANGE, 2), ("Boosted model (used)", BLUE, 2.5)]:
    cum = np.r_[0, np.cumsum(gave[np.argsort(-cands[k])])] / gave.sum()
    yv = x if k == "Random order" else np.interp(x, np.linspace(0, 1, len(cum)), cum)
    ax.plot(x, yv, color=c, lw=lw, label=k)
    if "used" in k: R["gains_curve"] = [round(float(v), 3) for v in yv[::5]]
ax.set(title="Ask a fifth of the list, reach most of the givers", xlabel="Share of list contacted", ylabel="Share of gifts captured"); ax.legend(frameon=False, loc="lower right"); plt.tight_layout(); plt.show()

# %% [markdown]
# **How well does it travel?** The donors are Americans in 2005, answering paper mail. I cannot test Malaysia, but I can test two harder settings: donors in US states held out of training, and lapsed donors only, with frequent recent givers (the easy cases) removed.

# %%
st = don.statecnt.round(6).fillna(-1).astype(str).values       # state share of the mailing works as a state identifier
p_state = oof_donor(lambda: lgb.LGBMClassifier(**DP), list(GroupKFold(5).split(D, groups=st)))
lapsed = (D.recency >= 6).values
R["donor_shift"] = dict(auc_unseen_states=round(roc_auc_score(gave, p_state), 3), auc_lapsed_only=round(roc_auc_score(gave[lapsed], p_gb[lapsed]), 3),
                        top20_lapsed_only=round(float(top20(p_gb, np.where(lapsed)[0])[0]), 3), rfm_lapsed_auc=round(roc_auc_score(gave[lapsed], rfm[lapsed]), 3))
R["donor_shift"]

# %% [markdown]
# It holds up on unseen states and is weaker on lapsed donors. A Malaysian rescue should treat the ranking as a starting order and check it against its own replies.

# %% [markdown]
# ## 4. Can the match pool be gamed?
#
# A match pool invites one obvious fraud: list a fake animal, donate to it yourself, and collect the match. There is no public log of this, so **the attack below is synthetic**. It tests the rules and says nothing about how common fraud is. The site runs the same rules.
#
# 1. A payer gets at most RM50 matched per month.
# 2. An animal can be matched only up to its care goal, which the wait model sets.
# 3. A payment identity linked to the listing's owner gets no match, and a fourth matched gift from one device to one animal is held for review.
# 4. Matches are *reserved*, not paid. A rescuer with no cleared vet or supplier invoice can hold at most RM100 in reservations, and a reservation with no invoice goes back to the pool.
#
# The scenario is deliberately harsh: ten fake rescuers with eight payment identities each, trying to push RM20,000 through a RM5,000 pool. Thirty percent of honest rescuers are new, so rule 4 also restrains some real ones.

# %%
def simulate(rules, seed, accounts=8, pool=5000.0):
    s = np.random.default_rng(seed); ev = []
    for _ in range(400): ev.append((s.random(), "ok", f"d{s.integers(330)}", f"dev{s.integers(330)}", int(s.integers(60)), float(np.round(s.lognormal(3.1, .6)))))
    for a in range(10):                                   # ten fake rescuers, each with one fake animal and several payment identities
        for j in range(accounts):
            for _ in range(5): ev.append((s.random(), "bad", f"a{a}_{j}", f"adev{a}_{j//3}", 100+a, 50.0))
    ev.sort(); goal = {p: float(s.uniform(120, 420)) for p in range(200)}; new = {p: p >= 100 or s.random() < .3 for p in range(200)}
    payer, pet, dev = {}, {}, {}; left = pool; got = {"ok": 0., "bad": 0.}
    for _, kind, who, d, p, gift in ev:
        m = min(gift, left)
        if "payer" in rules: m = min(m, 50 - payer.get(who, 0))
        if "goal" in rules: m = min(m, goal[p] - pet.get(p, 0))
        if "link" in rules and ((kind == "bad" and who.endswith("_0")) or dev.get((d, p), 0) >= 3): m = 0   # only one identity per fake rescuer is known to be linked
        if "new" in rules and new[p]: m = min(m, 100 - pet.get(p, 0))
        m = max(m, 0.); left -= m; got[kind] += m; payer[who] = payer.get(who, 0)+m; pet[p] = pet.get(p, 0)+m; dev[(d, p)] = dev.get((d, p), 0)+(m > 0)
    # With rule 4 the fake reservations expire unpaid, unless the attacker also has a colluding supplier
    return got["bad"]/pool, got["ok"]/pool, left/pool
steps = {"No rules": (), "+ payer cap": ("payer",), "+ care-goal cap": ("payer", "goal"), "+ owner link, device hold": ("payer", "goal", "link"), "+ new-rescuer limit": ("payer", "goal", "link", "new")}
ab = pd.DataFrame({n: np.mean([simulate(ru, s) for s in range(60)], 0) for n, ru in steps.items()}, index=["reserved_by_fakes", "reserved_for_real_animals", "unused"]).T
R["abuse"] = json.loads(ab.round(3).to_json(orient="index")); ab.round(3)

# %% [markdown]
# The first three rules are the usual ones, and against a patient attacker with many accounts they are not enough. The limit on new rescuers does most of the work. What fakes still reserve is not yet lost, because **matched money is paid to a vet or feed supplier against an invoice, never to the rescuer in cash**. A fake listing with no real supplier gets nothing and the reservation expires. The remaining exposure is a supplier who colludes, which needs a human check of new suppliers.

# %% [markdown]
# ## 5. Funds raised against running cost, per 1,000 monthly users
#
# These are planning ranges, not forecasts. The donation rate is capped at the M+R Benchmarks 2026 average for non-profit websites (1.6% of visitors give) and mostly sits well below it, because PetFinder.my visitors come to browse animals. Gift sizes are my assumption. Payment fees use published Malaysian rates: FPX at a flat RM1.25, DuitNow QR at 1.2%.

# %%
n = 40000; tri = lambda a, m, b: rng.triangular(a, m, b, n)
conv, gift, qr = tri(.002, .005, .016), tri(10, 25, 60), tri(.4, .7, .9)
gifts = 1000*conv; public = gifts*gift; fees = gifts*(qr*gift*.012 + (1-qr)*1.25)
matched = public*tri(.5, .8, 1.0)             # some gifts miss the match (caps, pool empty)
cost = tri(4, 6, 25)                          # RM: domain name, plus a small ledger service once payments go live
econ = {k: np.percentile(v, [10, 50, 90]).round(1).tolist() for k, v in dict(gifts=gifts, public=public, fees=fees, sponsor_match=matched, net=public+matched-fees-cost, running_cost=cost, cost_share_pct=100*cost/(public+matched)).items()}
R["econ_per_1000"] = econ; R["fee_on_rm5_fpx"] = 1.25/5
pd.DataFrame(econ, index=["10th pct", "median", "90th pct"]).T

# %% [markdown]
# A flat RM1.25 fee takes 25% of an RM5 gift, so the checkout suggests DuitNow QR for small gifts.

# %% [markdown]
# ## 6. Repeating the experiment after launch
#
# The match evidence is American and old, so the product carries its own trial. Each visitor is assigned at random, and stays assigned, to a version **with** the match or **without** it. The site plans the trial and reads the result with the functions below.
#
# Three habits ruin trials like this, so the site guards against each: too few visitors, stopping as soon as the result looks good, and a broken split.

# %%
from scipy.stats import norm, chi2
def visitors_needed(base, lift, k=1.0, alpha=.05, power=.8):
    """Visitors without the match (n0) and with it (k*n0) needed to detect a relative lift."""
    p0, p1 = base, base*(1+lift); z = norm.ppf(1-alpha/2) + norm.ppf(power)
    n0 = z**2 * (p0*(1-p0) + p1*(1-p1)/k) / (p1-p0)**2
    return int(np.ceil(n0)), int(np.ceil(k*n0))
def read_trial(n0, g0, n1, g1, k=1.0):
    p0, p1 = g0/n0, g1/n1; se = np.sqrt(p0*(1-p0)/n0 + p1*(1-p1)/n1); d = p1-p0; e1 = (n0+n1)*k/(1+k); e0 = n0+n1-e1
    return dict(rate0=p0, rate1=p1, diff=d, lo=d-1.96*se, hi=d+1.96*se, p=2*norm.sf(abs(d/se)) if se > 0 else 1.0,
                split_p=chi2.sf((n0-e0)**2/e0 + (n1-e1)**2/e1, 1))

# Replay the 2005 trial through the same reader: two in three donors saw a match
kl = read_trial(int((r == 0).sum()), int(gave[r == 0].sum()), int((r > 0).sum()), int(gave[r > 0].sum()), k=2.0)
R["trial_replay"] = {k: float(v) for k, v in kl.items()}
plan = {f"{b:.1%} give, lift {l:.0%}": sum(visitors_needed(b, l)) for b in (.005, .007, .016) for l in (.15, .25, .40)}
R["trial_plan"] = plan; print("2005 trial read again:", {k: round(float(v), 4) for k, v in kl.items()})
pd.Series(plan, name="visitors needed in total")

# %%
r3 = np.random.default_rng(11); base, looks, sims = .007, 20, 4000
n_arm = visitors_needed(base, .25)[0]; step = n_arm // looks
def run(lift):
    a = np.cumsum(r3.binomial(step, base, (sims, looks)), 1); b = np.cumsum(r3.binomial(step, base*(1+lift), (sims, looks)), 1); n = step*np.arange(1, looks+1)
    pa, pb = a/n, b/n; se = np.sqrt((pa*(1-pa)+pb*(1-pb))/n); z = np.divide(np.abs(pb-pa), se, out=np.zeros_like(se), where=se > 0) > 1.96
    return z[:, -1].mean(), z.any(1).mean()
fa, fa_peek = run(0.); pw, _ = run(.25)
R["trial_sim"] = dict(visitors_per_version=n_arm, false_alarm_planned=round(float(fa), 3), false_alarm_peeking=round(float(fa_peek), 3), power=round(float(pw), 3)); R["trial_sim"]

# %% [markdown]
# With no real effect, reading the result once, at the planned size, gives a false alarm about 5% of the time. Checking 20 times and stopping at the first "significant" result raises that several-fold. So the site shows no verdict until the planned number of visitors is reached.
#
# The planned size is large, because few visitors give. That is a real constraint: only a site with PetFinder.my's reach could run this trial in months rather than years.

# %% [markdown]
# ## 7. Export the models for the browser
#
# Both models are refitted on all data and written as plain JSON trees. The site has a small interpreter for them, so there is no server and no inference bill. Parity cases go along, and the site's self-test must reproduce them.

# %%
def tree_json(model, feats):
    out = []
    for tr in model.booster_.dump_model()["tree_info"]:
        F_, T_, L_, R_ = [], [], [], []
        def walk(nd):
            i = len(F_)
            for a in (F_, T_, L_, R_): a.append(0)
            if "leaf_value" in nd: F_[i], T_[i] = -1, float(f"{nd['leaf_value']:.7g}"); return i
            F_[i], T_[i] = nd["split_feature"], nd["threshold"]          # full precision, so <= behaves the same in JS
            L_[i] = walk(nd["left_child"]); R_[i] = walk(nd["right_child"]); return i
        walk(tr["tree_structure"]); out.append([F_, T_, L_, R_])
    return dict(features=feats, trees=out)
final_pet = lgb.LGBMClassifier(**GB).fit(*person_period(X, speed)); final_don = lgb.LGBMClassifier(**DP).fit(D, gave)
# Parity cases use made-up inputs, so no competition row is published
r2 = np.random.default_rng(1)
cp = pd.DataFrame({"cat": r2.integers(0, 2, 40), "age": r2.integers(0, 100, 40), "gender": r2.integers(1, 4, 40), "size": r2.integers(1, 5, 40), "fur": r2.integers(1, 4, 40),
    "vaccinated": r2.integers(1, 4, 40), "dewormed": r2.integers(1, 4, 40), "sterilized": r2.integers(1, 4, 40), "health": r2.integers(1, 4, 40), "quantity": r2.integers(1, 8, 40),
    "fee": r2.integers(0, 300, 40), "photos": r2.integers(0, 12, 40), "video": r2.integers(0, 2, 40), "desc_len": r2.integers(0, 1500, 40), "breed_group": r2.integers(0, 3, 40)}).astype(float)[PF]
cd = pd.DataFrame({"recency": r2.integers(0, 60, 40), "gifts": r2.integers(1, 60, 40), "years": r2.integers(0, 20, 40), "top_gift_pct": r2.random(40).round(3)}).astype(float)
Sp = survival(final_pet, cp)
blob = dict(pet=tree_json(final_pet, PF + ["period"]), donor=tree_json(final_don, list(D.columns)),
            parity=dict(pet_x=cp.values.tolist(), pet_s=Sp.round(8).tolist(), pet_days=expected_days(Sp).round(6).tolist(), donor_x=cd.values.tolist(), donor_p=final_don.predict_proba(cd)[:, 1].round(8).tolist()),
            typical=dict(median_days=round(float(np.median(expected_days(S_gb))), 2), day_quantiles=np.percentile(expected_days(S_gb), np.arange(0, 101, 5)).round(2).tolist()))
json.dump(blob, open(f"{OUT}/kawan_models.json", "w"), separators=(",", ":"))
R["runtime_s"] = round(time.time() - T0); json.dump(R, open(f"{OUT}/results.json", "w"), indent=1)
print("kawan_models.json:", round(os.path.getsize(f"{OUT}/kawan_models.json")/1024), "KB | runtime", R["runtime_s"], "s")

# %% [markdown]
# ## Running and retraining it
#
# To retrain on fresh listings, point `KAWAN_PETS` at a table with the same columns, run this notebook, copy `kawan_models.json` and `results.json` next to it and run `python3 build_data.py`. That rewrites the one file the site reads. The same steps give another country its own wait model. A quarterly run is enough, and a sensible trigger is the calibration chart above drifting by more than five points.
#
# ## What this does and does not show
#
# - The wait model ranks better than simple rules on rescuers it has never seen, and its probabilities are well calibrated. It does not know about medical urgency.
# - The case for 1:1 comes from a real randomised experiment, but on US donors, by post, in 2005. Section 6 is the plan for repeating it on Malaysian visitors.
# - The donor ranking beats recency and RFM in that same population. It has not been tested on Malaysian donors.
# - The fraud test is synthetic and the economics are ranges built on stated assumptions.
#
# **Sources.** PetFinder.my Adoption Prediction (Kaggle, 2019). Karlan, D. & List, J. (2007), *Does Price Matter in Charitable Giving?*, American Economic Review 97(5), 1774–1793; data via github.com/gsbDBI/ExperimentData. M+R Benchmarks 2026.

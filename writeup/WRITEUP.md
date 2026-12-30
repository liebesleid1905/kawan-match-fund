# Kawan: a match fund where the data decides who, how much, and whom to ask

**Subtitle:** A sponsor's pool doubles small gifts to the rescue animals likely to wait longest. Every model runs in the browser.

**Live demo:** https://liebesleid1905.github.io/kawan-match-fund/ · **Code:** https://github.com/liebesleid1905/kawan-match-fund · **Video:** https://youtu.be/k75lO9p9wAQ · **Notebook:** attached

## The problem

A lone "Donate" button gives people no reason to act today or to come back. Matching gifts are a proven nudge: *give RM10 now and a sponsor makes it RM20*. But a match fund takes three decisions that a volunteer rescuer has no time or data to make:

1. **Which animals** should the pool cover, and up to how much?
2. **What match** should the sponsor offer?
3. **Whom** should a rescue ask first?

Kawan ("friend" in Malay) answers each one with a tested model or a real experiment.

## Who pays, and how the money moves

- **Sponsors** (vet clinics, pet-food brands) fund a pool. Their name sits beside every matched gift, and their money goes only to invoiced care.
- **The public** gives RM5 to RM50 to one animal. Each gift is matched 1:1 until the pool, the donor's RM50 monthly match limit or the animal's care goal runs out.
- **The rescuer** receives public gifts through the payment gateway. The matched half is *reserved*, then paid **to a vet or supplier against an invoice**, never in cash. Clean invoices are paid at once and listed publicly. Repeats are refused, and unusual ones wait for a person. Unused match returns to the pool.
- **The site** can take an optional RM1 per gift towards its own running costs. It is off by default and never matched.

**Simulated in the demo:** payments, sponsors, invoices, animals, rescuers and teammates. **Real:** the models, care goals, match rules, invoice checks and fees, which run on whatever you type.

**For PetFinder.my, it is one script and one tag.** The widget adds matched giving to any listing, using facts the listing already holds, and sends no data anywhere. It runs in English and Malay, and takes any currency, local care costs and gift sizes.

## A reason to come back: teams

Friends, a class or an office take on one animal's care. Each week their gifts add bricks to its wall, the pool doubles them, and an invitation link brings in more friends. When the animal finds a home, the team picks another.

The wait model sets how many weeks a team signs up for. On rescuers it had never seen, those plans covered 69% of care days, against 65% for one length for every animal with the same total weeks (gain 3.6 to 4.5 points). Whether teams keep giving is untested.

## Decision 1: which animals, and how much

`AdoptionSpeed` is really an interval-censored waiting time, so I fitted a **discrete-time survival model** (LightGBM hazard) to the 14,993 PetFinder.my listings. The area under its waiting curve is the expected days of care, and days × daily cost + vaccination and neutering gives the **care goal**.

Validation used five folds **grouped by rescuer**, so every test rescuer is new to the model.

| Model | AUC, waiting >100 days | Funded animals that really waited >100 days* |
|---|---|---|
| Random | 0.500 | 28% |
| Oldest first | 0.643 | 40% |
| Logistic hazard | 0.685 | 50% |
| **Boosted hazard (used)** | **0.740** (95% CI 0.728–0.754) | **54%** |

*\*When the pool covers one animal in five. The gain over "oldest first" is 12 to 17 points (95% CI, resampling whole rescuers).*

Predicted and observed waits differ by at most 2.9 points in any tenth of the data.

**Where it fails.** It is weakest on listings with no photo (AUC 0.63), and 10% of funded animals were adopted within a week, so money is released as invoices arrive, not up front.

## Decision 2: what match to offer

I reanalysed a randomised field experiment, Karlan & List (2007), in which 50,083 past donors received letters offering no match, 1:1, 2:1 or 3:1.

| Offer | Share who gave |
|---|---|
| No match | 1.79% |
| 1:1 | 2.07% |
| 2:1 | 2.26% |
| 3:1 | 2.27% |

Any match raised the response rate by 23% (p = 0.001). Revenue per letter rose 19%, though that interval just touches zero (p = 0.055). The gap between 3:1 and 1:1 could easily be chance (p = 0.31), yet 3:1 empties the pool three times as fast. **So Kawan fixes the match at 1:1.**

Two inconvenient results:

- **Targeting the match failed.** An uplift model found no donors who respond more to matching, so everyone gets the same offer.
- **Most matched gifts would have come anyway.** Per RM1 of pool at 1:1, I estimate RM0.13 of *extra* public giving (95% interval −0.12 to 0.32). The sponsor page says so.

## Decision 3: whom to ask first

A rescue pastes its supporter list and gets it back ranked. The model uses four columns any spreadsheet has: months since last gift, number of gifts, years giving, and largest gift as a percentile, so currency drops out.

| Ranking | Gifts found in the top 20% |
|---|---|
| Classic RFM score | 37% |
| Most recent first | 41% |
| Logistic regression | 47% |
| **Boosted model (used)** | **60%** (95% CI 58–63%) |

I checked the strongest column, largest gift, for leakage: 12% of gifts exceed it, which could not happen if it included the new gift. AUC is 0.77 on US states left out of training and 0.72 on lapsed donors alone. The list never leaves the device.

## Stopping abuse

A match pool invites one obvious fraud: list a fake animal, donate to it yourself and collect the match. I found no public data on this, so I wrote a harsh **synthetic** attack: ten fake rescuers with eight bank accounts each go after a RM5,000 pool.

| Rules in force | Pool reserved by fakes |
|---|---|
| None | 66% |
| + RM50 per person a month | 57% |
| + stop at the care goal | 49% |
| + block own listings, hold repeat devices | 47% |
| + RM100 limit until a first invoice clears | **20%** |

My first rules were not enough, and the test showed it. What remains is reserved, not paid: no invoice, no money. A colluding supplier is still a risk, so new suppliers need a human check. Run this attack yourself on the "Does it work?" page.

## Cost against funds raised

Both models total under 200 KB and run on the visitor's device. **Inference costs nothing, and hosting is static.** A server or paid AI API would add a bill at any traffic, so there is no break-even point to reach.

| Per 1,000 monthly users | Low | Middle | High |
|---|---|---|---|
| Public gifts | RM104 | RM215 | RM424 |
| Sponsor match | RM77 | RM163 | RM330 |
| Payment fees | RM3 | RM5 | RM8 |
| Hosting, domain, small payment ledger | RM6 | RM11 | RM19 |
| **Left for animals** | **RM167** | **RM363** | **RM733** |

These are planning ranges (10th, 50th and 90th percentile of a simulation), not forecasts. The share who give is capped at the 1.6% that M+R Benchmarks 2026 reports for non-profit websites, and centres on about half that. Gift sizes (RM10–60) are my assumption.

A flat RM1.25 FPX fee eats 25% of an RM5 gift, so the checkout points small gifts to DuitNow QR.

**Running it.** Deployment is copying static files. Going live needs a payment gateway and a small ledger. To retrain on fresh listings or another country's, run the notebook on a table with the same columns, then one script rewrites the model file.

## Limits, and what comes next

- **The giving data is American, by post, from 2005.** So the widget carries its own trial: half of visitors see the match and half do not. If 0.7% give, finding a 25% rise takes about 80,000 visitors, and the site gives no verdict before then. In simulation that keeps false alarms at 5%, against 24% when checking 20 times and stopping early.
- **The wait model does not see medical urgency.** It sets an order and a cap, and the rescuer decides. Donors may see an expected wait, never an animal's chance of being adopted.

## Check it yourself

The notebook runs in under a minute. "Run the self-test" on the site compares 80 made-up cases with the notebook's answers, and all 80 match. No request is ever made to PetFinder.my.

**Data credits:** listings from PetFinder.my (competition data; none are republished) · Karlan & List, *AER* 97(5), 2007, Harvard Dataverse, CC0 · M+R Benchmarks 2026. **AI tools:** an AI coding assistant helped write the code and text; Kokoro voices the video. **Licence:** code MIT, text CC BY 4.0. A contest entry, not an official PetFinder.my service.

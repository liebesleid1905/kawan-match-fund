# Kawan: a match fund for rescue animals

Prototype for the Kaggle [PetFinder.my - AI Fur Good](https://www.kaggle.com/competitions/petfinder-ai-fur-good) hackathon. A sponsor's pool doubles small public gifts to the rescue animals likely to wait longest for a home. All models run in the browser.

| Folder | What is in it |
|---|---|
| `docs/` | The site: plain HTML, CSS and JavaScript, no build step. It runs in English and Malay: every sentence is in `i18n.js`, the button in the header switches, and `?lang=ms` opens it in Malay. The Malay wording still needs a native speaker's review. `widget.js` is the one-tag embed and `listing.html` shows it on a sample page. Open `docs/index.html` or serve it with GitHub Pages. |
| `notebook/` | `kawan-match-fund.ipynb` (executed), its script source, `results.json` (every number quoted) and `kawan_models.json` |
| `data/` | The matching-gift experiment, unchanged, with its credit and licence |
| `tests/` | Engine tests and browser tests |
| `writeup/` | The Kaggle writeup and submission steps |
| `media/` | Cover, screenshots, demo video and captions |

Rebuild the site's data after rerunning the notebook:

```bash
python3 build_data.py
```

**Which run the numbers come from.** `results.json`, `kawan_models.json`, the site, the writeup and the video use the public Kaggle run. The outputs saved inside the `.ipynb` here come from another machine. The exported models are identical, but the cross-validation folds differ slightly between machines, so wait-model scores can move by a few thousandths (AUC 0.740 on Kaggle, 0.742 here).

To retrain on fresh listings, set `KAWAN_PETS` to a table with the same columns and run the notebook first.

Run the tests:

```bash
node --test tests/engine.test.js && node tests/site.e2e.js
```

**Data.** PetFinder.my Adoption Prediction listings (not included; the notebook reads them from the Kaggle competition input) and the Karlan & List (2007) matching-gift experiment (`data/`, public domain, CC0). The site holds only model trees, summary results and made-up test cases. It never contacts PetFinder.my.

**Simulated:** payments, sponsors, invoices, animals and rescuers. The demo video's narration is a synthetic voice (Kokoro, Apache 2.0).

Code: MIT. Text and media: CC BY 4.0. Not run or endorsed by PetFinder.my.

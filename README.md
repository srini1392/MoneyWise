<div align="center">

# MoneyWise

**A private expense tracker that runs entirely on your phone.**
No account, no ads, no analytics, no server of ours — one HTML file, optionally
backed by a Google Sheet you own.

[![Version](https://img.shields.io/badge/version-3.4.1-2F7A55?style=flat-square)](#)
[![License](https://img.shields.io/badge/license-MIT-2F7A55?style=flat-square)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-installable-2F7A55?style=flat-square)](#install-on-your-phone)
[![Dependencies](https://img.shields.io/badge/dependencies-none-2F7A55?style=flat-square)](#how-it-works)

[Live app](https://srini1392.github.io/MoneyWise/) · [Changelog](IMPROVEMENTS.md) · [Report a bug](../../issues)

</div>

---

> **Why another expense tracker?** The ones I tried were ad-supported, wanted an
> account, or buried the one number I cared about. This one is a single file you
> can read end to end, works offline, and keeps your data on your device unless
> you explicitly connect a backend.

## Features

**Four pages, each with one job**

| Page | What it answers |
| :--- | :--- |
| **Home** | How is this month going? Pace, budget, today's spend, transactions |
| **Insights** | Where did it go? Category breakdown, six-month trend, weekday pattern, calendar heatmap |
| **Bills** | What's coming? Recurring payments due in the next 30 days, and what's already posted |
| **Goals** | Am I saving? Monthly target, put aside, left to save, needed per day |

- **Pace, not just totals.** The hero compares what you've spent against where you
  should be on that day of the month — *"4 days ahead of pace"* — with a marker on
  the budget bar. Knowing the number is not the same as knowing you're fine.
- **Expenses, income and refunds.** Every entry has a type. A refund offsets the
  category it came from instead of counting as income, so a returned purchase
  leaves the month correct. Income never enters the spending charts.
- **Recurring payments.** Daily, weekly or monthly, with catch-up if the app
  hasn't been opened. Occurrences are tagged, so a date can only post once.
- **Budgets.** One overall monthly cap plus per-category caps, with warnings at
  80% and 100%.
- **Categories and rules.** Add, rename or hide categories; renaming migrates
  existing rows. 28 built-in keyword rules categorise new entries offline.
- **Search, filters, calendar.** Search across all months, filter by category or
  by tapping a day on the heatmap.
- **Backup.** Full JSON export and import, plus CSV for Excel or Sheets.
- **Currency.** Rupee, dollar, euro, pound, dirham, Singapore/Australian/Canadian
  dollar or yen. Grouping follows the currency — ₹1,24,000 for INR, $124,000 for
  USD — and the tab icon changes to match.
- **Themes and light/dark.** Five accents — Forest, Plum, Blue, Red, Orange — each
  with its own light and dark surfaces. Auto follows the system, or pin either.

## Install on your phone

1. Open the [live app](https://srini1392.github.io/MoneyWise/) in Chrome.
2. Menu → **Add to Home screen** → **Install**.

It then runs full screen, works offline, and registers as a share target — so a
bank SMS can be shared straight into it and parsed into the add form.

## Run it yourself

There is no build step. Clone the repo and serve the folder:

```bash
git clone https://github.com/srini1392/MoneyWise.git
cd MoneyWise
python3 -m http.server 8080
```

Open `http://localhost:8080`. A plain static server is enough; the service worker
needs `http://` or `https://`, not `file://`.

## Optional: Google Sheets sync

Without this the app is entirely local. With it, your phone and the sheet stay in
step — the app pulls on open and pushes changes automatically.

1. Create a Google Sheet.
2. **Extensions → Apps Script**, delete the placeholder, paste [`apps-script.gs`](apps-script.gs).
3. **Deploy → New deployment → Web app.** Execute as **Me**, access **Anyone**.
4. Copy the `/exec` URL.
5. In the app: **Settings → Google Sheet sync**, paste it, tap **Save and sync now**.

The sheet gains a `Type` column for expense/income/refund; the script adds the
header to an existing sheet by itself.

> [!WARNING]
> That URL is a bearer credential — anyone who has it can read and write the
> sheet. It is stored only on your device and never in this repo. If it leaks,
> redeploy to get a new one.

## Optional: AI assistant (bring your own Gemini key)

Settings → **AI assistant** takes a [Google AI Studio](https://aistudio.google.com/)
key. **Save key and fetch models** asks Google which models that key can use and
fills the dropdown — no model name is hardcoded, because Google retires and
reroutes them.

| Feature | What leaves your phone |
| :--- | :--- |
| **Sort out uncategorised** | Merchant names only — no amounts, no dates |
| **Read a message** | The message you paste |
| **Read a whole statement** | The statement text you paste |
| **Ask about your money** | The question only — the model returns a *filter*, the answer is computed locally |

Applying a sort also writes a keyword rule per merchant, so the same shop is
categorised offline next time. The model is used once; the rules do the work after.

**Duplicates are caught on import.** Rows are matched against what you already
have: the same bank reference (UPI RRN, UTR, card txn id) is a certainty, while
same-amount-within-three-days is surfaced as a suspicion you confirm. Matching is
one-to-one, so two genuine ₹340 purchases are never collapsed into one.

> [!NOTE]
> The key lives in this browser's storage on this device. Anyone who can open the
> page there can read it — use a key you can rotate. On the free tier, Google may
> use prompts to improve its products.

## How it works

The interesting parts, if you're here to read code:

- **One file.** `index.html` holds the markup, styles and logic. No framework, no
  bundler, no `node_modules`. Open it and read it.
- **Sheets as a backend.** Writes are `no-cors` POSTs, so the response is opaque —
  success is confirmed by *reading the rows back*, not by trusting the request.
  That read-back is why the upload queue only drains when the sheet really has the
  row.
- **Offline queue.** Every change is queued locally and flushed when a connection
  returns; sync requests arriving mid-flight are coalesced rather than dropped.
- **Merge by id, sheet wins** — unless the local row has an unsent change.
- **AI that sends questions, not data.** The "ask" feature has the model return a
  filter, which runs locally. Your transactions never leave the device.
- **Reference-first deduplication.** Date and amount cannot distinguish a
  duplicate from a second identical purchase; the bank's own reference can.

## Files

| File | Purpose |
| :--- | :--- |
| `index.html` | The whole app — UI, storage, sync, AI |
| `manifest.json` | Install metadata, share target, quick-add shortcut |
| `sw.js` | Offline shell. Bump `CACHE` whenever `index.html` changes |
| `icon-*.png`, `apple-touch-icon.png`, `favicon-96.png` | Icons |
| `apps-script.gs` | Google Sheets backend — paste into Apps Script, not served |
| `_headers` | Cache hints for hosts that read them |
| `IMPROVEMENTS.md` | Changelog and the reasoning behind the fixes |
| `LICENSE` | MIT |

## Privacy

Everything lives in this browser's `localStorage` under `spend.v2.*`. Nothing is
transmitted unless you configure the Sheet or an AI key. **Export a JSON backup
before clearing site data or reinstalling** — clearing browser data deletes the
local copy, and the sheet is only a backup if you set one up.

## Deploying an update

Upload the changed files to the repo root — usually `index.html` and `sw.js`, and
`manifest.json` if install metadata changed. Bump `CACHE` in `sw.js` whenever
`index.html` changes, or the old shell is served from cache. Reload twice and
check the version at the foot of Settings.

## Troubleshooting

<details>
<summary><b>Nothing changed after deploying</b></summary>

GitHub Pages caches HTML briefly and a service worker can hold the old shell. The
app revalidates navigations and checks for a new worker on every launch, so a
second reload usually settles it. If not, clear site data for the site — that also
deletes local entries, so export first.
</details>

<details>
<summary><b>Sync says it failed</b></summary>

Use **Test connection**. Usual causes: the wrong URL, a deployment not set to
"Anyone", or a redeploy that created a new URL instead of a new version of the
existing one.
</details>

<details>
<summary><b>AI says the key is invalid</b></summary>

Google returns that message verbatim. Check the key is from AI Studio and hasn't
been restricted away from the Generative Language API.
</details>

## Contributing

Issues and pull requests are welcome. This project deliberately stays small:

- **No build step, no dependencies.** A PR that adds a toolchain will be declined
  politely.
- **Keep it readable.** The whole app is meant to fit in your head.
- **Test on a phone.** It is a phone app first; desktop is the adaptation.
- If you change `index.html`, bump `CACHE` in `sw.js` and `APP_VERSION`.

## License

[MIT](LICENSE) — use it, fork it, ship it.

## Contributors

- **[Srinikethan Mankala](https://github.com/srini1392)** — product, design and
  every decision about what this app should refuse to do.
- **[Sarvam AI](https://www.sarvam.ai/)** — co-developer. The application was
  built end to end in conversation with Sarvam AI: the architecture, the sync
  model, the theme system, the AI features and the tests behind them.

## Acknowledgements

Built with the Google Gemini API (optional), Google Apps Script, and a stubborn
preference for shipping one file instead of forty.

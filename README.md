# MoneyWise

A private expense tracker that runs entirely on your phone. No account, no ads,
no analytics, no server of ours. Optionally syncs to a Google Sheet you own.

**Current build: v3.4.0** — the version is shown at the foot of the app's
Settings screen, so you can always tell which copy you are running.

Live: https://srini1392.github.io/MoneyWise/

---

## What it does

**Four pages, each with one job**

| Page | What it answers |
|---|---|
| Home | How is this month going? Pace, budget, today's spend, transactions |
| Insights | Where did it go? Category breakdown, six-month trend, weekday pattern, calendar heatmap |
| Bills | What's coming? Recurring payments due in the next 30 days, and what's already posted |
| Goals | Am I saving? Monthly target, put aside, left to save, needed per day |

**Pace, not just totals.** The hero compares what you've spent against where you
should be on that day of the month — "4 days ahead of pace" — with a marker on
the budget bar. It is the difference between knowing a number and knowing whether
you are doing fine.

**Expenses, income and refunds.** Every entry has a type. A refund offsets the
category it came from rather than counting as income, so a returned purchase
leaves the month correct. Income never enters the spending charts.

**Recurring payments.** Daily, weekly or monthly, with catch-up if the app hasn't
been opened. Occurrences post automatically and are tagged, so a date can only
post once.

**Budgets.** One overall monthly cap plus per-category caps, with warnings at 80%
and 100%.

**Categories and rules.** Add, rename or hide categories; renaming migrates
existing rows. 28 built-in keyword rules categorise new entries offline.

**Search, filters, calendar.** Search across all months, filter by category or by
tapping a day on the heatmap.

**Backup.** Full JSON export and import (transactions, categories, budgets,
rules, recurring, savings goal), plus CSV export for Excel or Sheets.

**Themes and light/dark.** Five accent themes — Forest, Plum, Blue, Red, Orange —
each with its own light and dark surfaces. Auto follows your phone's setting, or
pin Light or Dark.

---

## Install on your phone

1. Open https://srini1392.github.io/MoneyWise/ in Chrome.
2. Menu → **Add to Home screen** → Install.

It then runs full screen, works offline, and appears in the share sheet — so you
can share a bank SMS straight to it and it will parse the amount, merchant and
date into the add form.

---

## Google Sheets sync (optional)

Without this the app is entirely local. With it, your phone and the sheet stay in
step: the app pulls on open and pushes changes automatically.

1. Create a Google Sheet.
2. **Extensions → Apps Script**, delete the placeholder, paste `apps-script.gs`.
3. **Deploy → New deployment → Web app**. Execute as **Me**, access **Anyone**.
4. Copy the `/exec` URL.
5. In the app: **Settings → Google Sheet sync**, paste the URL, tap
   **Save and sync now**. Use **Test connection** if it fails — it names the
   actual error.

The sheet gains a `Type` column for expense/income/refund; the script adds the
header to an existing sheet by itself.

**Treat that URL as a password.** It is a bearer credential — anyone who has it
can read and write the sheet. It is stored only on your phone, never in this repo.

---

## AI assistant (optional, bring your own Gemini key)

Settings → **AI assistant** takes a Google AI Studio key. **Save key and fetch
models** asks Google which models that key can use and fills the dropdown — no
model name is hardcoded, because Google retires and reroutes them.

Four things it does:

1. **Sort out uncategorised** — sends only the merchant names sitting in Misc,
   gets a category back for each, and you review before applying. It also writes
   a keyword rule per merchant, so the same shop is categorised offline next time.
2. **Read a message** — share or paste a bank/UPI alert and it fills the form.
3. **Read a whole statement** — paste a card statement, get every transaction
   back for review, then import the ones you tick.
4. **Ask about your money** — the question goes to the model, which returns a
   *filter*; the answer is computed on your phone. Your transactions are not sent.

**Duplicates are caught on import.** Rows are matched against what you already
have: the same bank reference (UPI RRN, UTR, card txn id) is a certainty, and
same-amount-within-three-days is shown as a suspicion you confirm. Matching is
one-to-one, so two genuine purchases of the same amount are not collapsed.

The key lives in this browser's storage on this device. Anyone who can open the
page there can read it, so use a key you can rotate. The free tier is rate
limited and Google may use prompts to improve its products.

---

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app — UI, storage, sync, AI |
| `manifest.json` | Install metadata, share target, quick-add shortcut |
| `sw.js` | Offline shell; bump `CACHE` when `index.html` changes |
| `icon-*.png`, `apple-touch-icon.png`, `favicon-96.png` | Icons |
| `apps-script.gs` | Google Sheets backend (not served — paste into Apps Script) |
| `_headers` | Cache hints for hosts that read them |
| `IMPROVEMENTS.md` | Changelog and the reasoning behind the fixes |

---

## Data and privacy

Everything lives in this browser's `localStorage` under `spend.v2.*`. Nothing is
sent anywhere unless you set up the sheet or the AI key. Export a JSON backup
before clearing site data or reinstalling — clearing browser data deletes the
local copy, and the sheet is only a copy if you set one up.

---

## Deploying an update

Upload the changed files to the repo root. Usually that is `index.html` and
`sw.js` — bump `CACHE` in `sw.js` whenever `index.html` changes, or the old shell
is served from cache. Reload twice and check the version in Settings.

---

## Troubleshooting

**Nothing changed after deploying.** GitHub Pages caches HTML briefly, and a
service worker can hold the old shell. The app revalidates navigations and checks
for a new worker on every launch, so a second reload usually settles it. If it
doesn't, clear site data for the site — that also deletes local entries, so
export first.

**Sync says it failed.** Use **Test connection**. The usual causes are the wrong
URL, a deployment that isn't set to "Anyone", or a redeploy that created a new
URL instead of a new version of the existing one.

**AI says the key is invalid.** Google returns that message verbatim; check the
key is from AI Studio and hasn't been restricted away from the Generative
Language API.

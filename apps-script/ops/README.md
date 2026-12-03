# Herd Co Operations — backend for `/admin`

`herdcoindy.com/admin` is a static page. It holds **no data**. Everything lives in a private
Google Sheet owned by the Herd Co Google account. This Apps Script checks the password on every call.

## One-time setup (~10 min)

1. Signed in as **levi@herdcoindy.com**, create a Google Sheet named **Herd Co Operations**.
2. **Extensions → Apps Script**. Delete the starter code, paste in `Code.gs` from this folder, and save.
3. Select `setup` in the function dropdown and click **Run**. Approve the permissions (Sheets + Drive).
   This creates the `Projects`, `Log` and `Files` tabs, plus a private Drive folder:
   *Herd Co Operations — Contracts & Files (private)*.
4. Reload the Sheet and pick **Herd Ops → Set password…**. Use 10+ characters. It's stored only as a salted hash.
5. In Apps Script, go to **Deploy → New deployment → Web app**. Set *Execute as*: **Me**, and *Who has access*: **Anyone**.
   Deploy, then copy the `/exec` URL.
6. In this repo, paste that URL into `assets/ops-config.js`:
   `window.HERD_OPS = { api: 'https://script.google.com/macros/s/…/exec' };`
   Commit and push. `/admin` now unlocks, and website consult requests show up as **Leads**.

## Later

- **Changing Code.gs:** go to Deploy → Manage deployments → ✏️ → Version: **New version**. This keeps the same URL.
- **Change password:** use ⋯ → Change password in `/admin`, or Herd Ops → Set password… in the Sheet. Both sign out every other device.
- **Lost phone / sign out everywhere:** Herd Ops → Sign out all devices.
- **10 wrong passwords** trigger a 15-minute lockout.
- Sessions last 12 hours, or 30 days if you tick "Keep me signed in on this device".

## Upgrading to v2 (automations, payments, contracts)

1. In the Sheet: **Extensions → Apps Script**, replace all of `Code.gs` with the new version, and save.
2. Run `setup` once. Google asks for new permissions (Gmail read, send email, Docs, external requests). Approve them.
   This adds the `Payments` and `Health` tabs and new Project columns. It also sorts existing projects into Client / Internal / Personal.
3. **Deploy → Manage deployments → ✏️ → Version: New version → Deploy.** The URL stays the same.
4. In /admin, open **⋯ → Settings & automations** and click **Turn on automations**.
   Then click **Create starter agreement**. This makes a complete, branded Client Project Agreement as a Google Doc in the contracts folder. Review it, edit it in Google Docs, and it becomes the template. You can paste a link to your own agreement Doc instead.

### What runs on its own
| When | What |
|---|---|
| Nightly, 3 AM | Checks every Live / Under-contract project's site, admin and backend URL. Emails you when something goes down or comes back up. Then logs new emails with each Client's address. |
| Mondays, 7 AM | Week-ahead digest: sites down, follow-ups, deliveries, renewals, clients gone quiet, balances due |

To skip monitoring for a project (for example, an app only your client's domain can open), set **Watch nightly = no** on its Architecture tab.

### Contract template placeholders
`{{provider}} {{client}} {{org}} {{contactName}} {{email}} {{phone}} {{service}} {{scope}} {{value}} {{deposit}} {{balance}} {{monthly}} {{deliveryDue}} {{date}} {{liveUrl}} {{domain}}`.
**Generate contract draft** (Contracts & files tab) copies the template into the private contracts folder and fills it in.
**Email to client** (on the draft) sends it from your account as a PDF with an editable message. It saves a "SENT" copy of exactly what went out, logs the email, and sets the next step to "Get the signed agreement back".
When the signed copy comes back, upload it as **Executed contract**. That fills in the contract date and offers to move the project to Under contract.

### Client handoff guide
**Spec / handoff → Client handoff** leaves out money, contacts and anything under an architecture heading that contains "Internal".

## Speed update (Nov 2026)

`/admin` now opens instantly with the last data it loaded, then refreshes in the background ("Syncing…" in the header).
To make the refresh itself faster, paste the new `Code.gs` into Apps Script, save, and redeploy:
**Deploy → Manage deployments → ✏️ → Version: New version → Deploy**. The URL stays the same. No setup() run needed.

## Pricing update (Nov 2026)

`/admin` has a **Pricing** tab: an offerings catalog with build, edit and process hours, an hourly rate, and a calculated price per offering. You can set a fixed price to override the calculated one, add a monthly fee, archive offerings, and edit the process steps that every project includes.

To turn it on, paste the new `Code.gs` into Apps Script, save, then go to **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**.
On the first load after that, the backend creates an `Offerings` tab and seeds it with 17 starter offerings. It only seeds when the tab is empty.
The hourly rate, rounding and process steps are stored in Script Properties (`PRICE_RATE`, `PRICE_ROUND`, `PRICE_PROCESS`).

## Costs update (Dec 2026)

`/admin` has a **Costs** tab for every recurring cost, internal or client: domains, hosting, software, filings.
Each cost has an amount, a billing cycle (monthly, quarterly, yearly, every 2 years, one time), a next-due date, and, for client costs, who covers it:

- **We pay, rebill the client** (optional rebill amount; flagged if it's less than the cost)
- **Covered by the client's monthly fee** (flagged if the project's monthly fee is less than the costs assigned to it)
- **Client pays on their own account** (tracked for reference, not counted as our spend)
- **Herd Co pays**: a client cost on this setting shows as **Not covered**

The tab shows what Herd Co pays per month and per year, client recurring revenue, uncovered costs and anything due in 30 days. **Renewed** rolls a cost's next-due date ahead one cycle and logs it on the project.
The Dashboard has a Costs card (due within 14 days, plus anything not covered), each project's **Deal & dates** tab lists its costs, and the Monday digest adds costs renewing in 30 days and uncovered client costs.

To turn it on, paste the new `Code.gs` into Apps Script, save, then **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**.
On the first load after that, the backend creates a `Costs` tab and seeds it with six known costs (Workspace, Claude, herdcoindy.com, the Indiana entity report, and the rbcstaffretreat.com and pgesdadsclub.com domains) with the amounts left blank to fill in. It only seeds when the tab is empty.

## Edit notes (Dec 2026)

Notes, calls, texts, emails and meetings in **Notes & activity** can be edited: open one and hit **Edit**, or use the **edit** link on the timeline. You can change the text, the type and when it happened. Automatic entries (stage changes, files) stay as they were logged.
Needs the new `Code.gs` pasted in and redeployed as a New version (same steps as above).

## What's where

| Tab / place | Holds |
|---|---|
| `Projects` | One row per client/project: stage, contact, money, dates, URLs, architecture notes |
| `Log` | Notes, calls, emails and automatic stage-change history |
| `Files` | Contracts and docs: kind, date, Drive link |
| `Payments` | Each payment: date, amount, method, invoice # |
| `Health` | Latest result for each monitored URL (rewritten each run) |
| `Offerings` | Pricing catalog: name, type, build/edit/shelf hours, set price, monthly fee, status, notes |
| `Costs` | Recurring costs: vendor, category, internal/client, project, amount, cycle, next due, who covers it, rebill amount, status |
| Drive folder | The uploaded files themselves (private to your account) |

You can also edit the Sheet directly. Add columns if you like, and the app keeps them.
The stage keys are `lead`, `discussion`, `contract`, `live`, `future` and `closed`.

# AbundRX STC funnel: redesign prototype

A standalone HTML, CSS and JavaScript version of the whole STC funnel. It does not touch the React or Next.js code, and it sends nothing over the network.

## Run it

From this folder, start a small local server (nothing to install or build):

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open `http://localhost:4173`. Press Ctrl+C to stop it.

Double-clicking `index.html` also works if your browser may read this folder. On a Mac, if the page opens as plain text with broken images, macOS is probably letting the browser read only that one file. Use the local address above, or turn on Documents Folder for the browser in System Settings > Privacy & Security > Files & Folders, then restart the browser.

## Host it

It is a static site. On Netlify, leave the build command empty and publish the root folder.

This is a design prototype. Accounts, orders and payments are simulated, so do not send patients to it.

## Look around quickly

The strip at the bottom of each page is for reviewers and is not part of the design.

- **Fill sample details** fills the current screen with made-up answers.
- **Start over** clears everything saved in the browser.

| To see | Do this |
|---|---|
| The "account already exists" message | Use `existing@example.com` on the intake |
| Intake finish errors | Open `pages/intake.html?simulate=offline` (or `session`, `account`, `error`), then finish it |
| Address could not be saved | `pages/checkout.html?simulate=save` |
| Payment failed | `pages/checkout.html?simulate=declined` |
| A promo code | `SAMPLE20`, made up for this prototype |
| ID by SSN | Type `1234`. Never use a real number |

## Settings

`js/config.js` holds the choices you may want to compare:

| Setting | Options |
|---|---|
| `saleCountdown` | `"evergreen"` (as on staging), `"fixed"`, `"off"` |
| `saleOpensItself` | `false`: the full offer opens only when asked. `true`: as on staging |
| `approvalTimer` | `true` as on staging, `false` hides it |
| `afterPayment` | Which steps follow payment: `"identity"`, `"video"` |
| `reviewerTools` | `false` hides the strip at the bottom |

Prices are in `data/catalog.js`.

## Files

```
index.html               landing page
pages/                   intake, order, checkout, thank-you, identity, video, portal (end page)
css/tokens.css           colours, type, spacing. Change the look here
css/base.css             reset and page basics
css/components.css       buttons, fields, header, footer, FAQ, dialog
css/landing.css …        one file per page or stage
js/engine.js             quiz rules, with no page code
js/intake.js             draws the quiz
js/ui.js                 icons, storage, menu, dialogs, countdowns
data/intake-schema.js    questions, wording and rules, from the schema staging serves
```

## Design tools used

Three open skill repositories were read and applied. They are guidance documents, not generators.

- **Unslop** by Damir Sokolovsky (CC BY 4.0): one accent, quiet surfaces, no gradients or glow.
- **Hallmark**: layout and accessibility rules, plus its linter, run on seven pages.
- **CRO** from marketingskills: one main action per section, proof beside the action, errors beside the field.

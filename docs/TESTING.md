# Testing

## How to run
```bash
npm test          # 45 automated unit/integration tests (node --test, zero extra dependencies)
npm run build     # production build must succeed
```
Tests live in `tests/` and exercise the real classes and utilities. LocalStorage is replaced by an in-memory stub in Node.

## Automated test cases (all passing)

### Password analyzer (`tests/password.test.js`)
| Case | Input | Expected |
|---|---|---|
| Empty / null / undefined | `''`, `null` | score 0, Very Weak, no crash |
| Common password | `password` | Very Weak, crack time *Instant*, common check fails |
| Common with substitutions | `Password1!` | flagged common; Weak or Very Weak |
| Numeric | `123456` | Very Weak |
| Keyboard pattern | `qwerty123` | sequential check fails |
| Repetition | `aaaaaa` | repeated-chars check fails |
| Strong random | `k9#Vr!2mXq@7Lz$Pw4` | Strong/Very Strong, entropy > 100 |
| Score bounds | assorted | always 0–100 |
| Entropy formula | `abcd` | 18.8 bits |
| Crack-time | 0 / 300 bits | Instant / Millions of years+; assumptions stated |
| Encapsulation | private fields | not reachable; result never contains the password |
| Immutability | mutate returned array | analyzer state unchanged |
| Privacy | `zzzXqwertyQ` | storage-safe checks contain no `zzz`/`qwe` fragments |
| Passphrase | 6 words | 6 words, all from list; deterministic with injected RNG; no duplicate words; entropy math; `secureRandomInt` in range and rejects bad input |
| Composition | 3 passwords | `RiskAssessment` level equals strength |

### URL investigator (`tests/url.test.js`)
| Case | Expected |
|---|---|
| `https://www.google.com`, GitHub, `bbc.co.uk`, `example.com` | Low Risk |
| Scheme-less `example.com` | not flagged as insecure HTTP |
| `http://192.168.1.1/login` | IP rule triggered |
| `paypal.com.secure-check.xyz` vs `accounts.google.com` / `mail.google.co.uk` | misleading subdomain only on the first |
| `bit.ly` | shortener |
| `google.com@evil…` vs `?mail=a@b.com` | `@` rule only for the user-info trick |
| encoded chars, long URL, punycode, port, `.pdf.exe` (not `.tar.gz`) | each rule fires correctly |
| Obvious phishing URL | High Risk, ≥4 rules, each with an explanation |
| Invalid input: `''`, spaces, `not a url`, `hello`, `javascript:`, `file:`, `http://`, 3000 chars, `undefined`, number | `isValid=false`, score 0, no crash |
| `data:` URI | flagged |
| Declarative extension | a rule added as data is evaluated with no engine change |
| Rule data integrity | unique ids, weights 1–20 |
| Safety | `fetch` is never called during analysis |
| Thresholds | 20 Low · 21–50 Medium · 51+ High; score capped at 100 |

### History, statistics, reports (`tests/storage-report.test.js`)
Save/list/filter/delete/clear · 100-entry cap · corrupted LocalStorage handled · statistics only from real scans · pure functions do not mutate input · **raw password text and fragments never reach storage** · password report has score, checks, recommendations, disclaimer, no `[object Object]` · URL report lists TRIGGERED and CLEAR rules plus the heuristic disclaimer · null/unknown report data handled.

## Browser end-to-end checks (Chromium via Playwright, production bundle)
Passed: all 6 nav links; empty-password and empty-URL errors; invalid-URL error; show/hide toggle; weak and strong password results; passphrase generate → analyze; LocalStorage contains no password text and masked subjects; safe → Low, phishing → High, IP rule; URLs never rendered as links; dashboard empty state, then charts and totals matching scans; history filter, search, empty-filter state, delete, clear-all; report preview and `.txt` download; 404 page; **mobile (390px)** hamburger menu and **no horizontal overflow** on URL, password and dashboard pages; zero console errors.

## Manual checklist for your own demo
1. Password page: analyze `password`, then `Summer2024!`, then generate a passphrase and analyze it.
2. URL page: click the four example chips; try `not a url` and an empty field.
3. Dashboard: confirm totals match what you scanned.
4. History: filter by type, delete one scan, clear all.
5. Reports: pick a scan, download the `.txt`.
6. Resize the browser below 860px and confirm the menu collapses.
7. Open DevTools → Application → Local Storage and verify no password appears.

## Build verification — important note
`npm run build` (Vite 8 / Rolldown) could **not** be run in the sandbox used to develop this, because the supplied `node_modules` contains Windows-only native binaries and the sandbox has no network to install Linux ones. The app was instead verified by bundling the same source with Bun (all 392 modules resolved, charts code-split) and running the end-to-end suite against that bundle. Please run `npm run build` on your machine before submission; no Vite-specific syntax is used, so it is expected to pass.

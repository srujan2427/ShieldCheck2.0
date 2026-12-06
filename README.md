# ShieldCheck

**An Explainable Personal Cybersecurity Analysis Platform** — a responsive React web app that analyzes password strength and phishing-URL indicators, scores the risk, explains every finding and recommends what to do next. Everything runs in the browser: no backend, no paid APIs, passwords are never stored or transmitted, and URLs are never visited.

## Features

| Module | What it does |
|---|---|
| Password Analyzer | 0–100 score; Very Weak → Very Strong; length/character diversity; repeated & sequential patterns; common-password check; entropy; brute-force crack-time with stated assumptions; every weakness explained; recommendations; secure passphrase generator; show/hide input |
| URL Investigator | URL validation; 18 declarative weighted rules (IP host, fake subdomain, shorteners, `@` trick, encoded chars, length, keywords, HTTP, punycode, …); 0–100 score; Low/Medium/High; every triggered rule explained; recommendations; heuristic disclaimer |
| Dashboard | Totals, password/URL statistics, recent activity, Recharts charts — all from real saved scans |
| History | LocalStorage metadata (type, time, score, result); filter, search, delete, clear-all |
| Reports | Readable password/URL reports, preview and `.txt` download |

## Run locally

```bash
npm install        # only if node_modules is missing or was installed on another OS
npm run dev        # http://localhost:5173
npm test           # 45 automated tests (Node's built-in runner, no extra packages)
npm run build      # production build -> dist/
npm run preview    # serve the production build
```

## Deploy on Netlify

`netlify.toml` is already configured (build `npm run build`, publish `dist`, SPA redirect, security headers).
1. Push the project to GitHub (`node_modules` and `dist` are git-ignored).
2. Netlify → **Add new site → Import an existing project** → pick the repo.
3. Leave the detected settings (build `npm run build`, publish `dist`) → **Deploy**.
   (Alternative: run `npm run build` and drag the `dist` folder onto app.netlify.com/drop.)

## Project structure

```
src/
  classes/     OOP: PasswordAnalyzer, URLInvestigator, RiskAssessment, SecurityReport
  utils/       Functional (pure): passwordUtils, urlUtils, historyUtils; Procedural: reportUtils; I/O: storageUtils
  data/        Declarative: urlRules, urlConfig, commonPasswords, wordList, securityTips
  components/  common, layout, password, url, dashboard, history, reports
  pages/       Home, Password, URL, Dashboard, History, Reports, NotFound
  hooks/       useScanHistory
  styles/      theme.css (design tokens), app.css
tests/         automated tests
docs/          ARCHITECTURE, ALGORITHMS, PARADIGMS, TESTING
```

## Documentation
[Architecture](docs/ARCHITECTURE.md) · [Algorithms](docs/ALGORITHMS.md) · [Programming paradigms](docs/PARADIGMS.md) · [Testing](docs/TESTING.md)

## Limitations
- Heuristics only: no threat-intelligence feeds, no live reputation lookups; cannot guarantee phishing detection.
- Entropy assumes random characters, so it overstates predictable passwords; the common-password list is small (~100 entries).
- History lives in one browser's LocalStorage (max 100 scans), not synced across devices.

# Architecture

ShieldCheck is a client-side single-page app (Vite + React + React Router). There is no server: analysis, storage and reporting all happen in the browser.

## Layers

```mermaid
flowchart TD
  subgraph UI["Presentation (React)"]
    Pages["pages/: Home, Password, URL, Dashboard, History, Reports"]
    Comps["components/: password, url, dashboard, history, reports, common, layout"]
    Hook["hooks/useScanHistory"]
  end
  subgraph OOP["Domain objects (OOP)"]
    PA[PasswordAnalyzer]
    UI2[URLInvestigator]
    RA[RiskAssessment]
    SR[SecurityReport]
  end
  subgraph FP["Pure logic (Functional)"]
    PU[passwordUtils]
    UU[urlUtils]
    HU[historyUtils]
  end
  subgraph DATA["Declarative data"]
    RULES[urlRules + urlConfig]
    LISTS[commonPasswords, wordList, securityTips]
  end
  subgraph IO["Side effects"]
    ST[storageUtils -> LocalStorage]
    RU[reportUtils -> text + download]
  end
  Pages --> Comps
  Pages --> PA & UI2 & SR
  Pages --> Hook --> ST
  PA --> PU
  UI2 --> UU
  UI2 -. injected rules .-> RULES
  PA --> LISTS
  SR --> RU
  Pages --> HU
  ST --> HU
```

## Data flow: scanning a URL

```mermaid
sequenceDiagram
  participant U as User
  participant P as URLPage
  participant I as URLInvestigator
  participant F as urlUtils (pure)
  participant S as storageUtils
  U->>P: enter URL, press Investigate
  P->>P: validate non-empty
  P->>I: investigate(url)
  I->>F: parseURL -> extractURLFeatures
  I->>F: evaluateURLRules(features, rules)
  I->>F: calculateURLRiskScore -> classifyURLRisk -> recommendations
  I-->>P: result object (copy)
  P->>S: saveScan (if enabled)
  P-->>U: score, triggered rules, advice, disclaimer
```

Password flow is identical, with `PasswordAnalyzer` and `passwordUtils`; the storage layer masks the subject and replaces check details with `safeDetail` so no fragment of the password is persisted.

## Routing
`/` Home · `/password` · `/url` · `/dashboard` (lazy-loaded with Recharts) · `/history` · `/reports?scan=<id>` · `*` 404. `netlify.toml` rewrites all paths to `index.html`.

## Key decisions
- **No backend**: satisfies the privacy requirement and free hosting.
- **Rules injected into `URLInvestigator`**: detection can change without touching the engine.
- **Pure core, impure edges**: only `storageUtils`, `reportUtils.downloadReport` and `secureRandomInt` touch the outside world.
- **Code-splitting** keeps the main bundle small; charts load only on the dashboard.
- **CSP and security headers** in `netlify.toml`; URLs are rendered as text, never as links.

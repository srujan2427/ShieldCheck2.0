# Programming Paradigms — where each is demonstrated

## Object-Oriented Programming
| Concept | Where |
|---|---|
| Encapsulation (true private `#fields`) | `classes/PasswordAnalyzer.js` (`#results`, `#password`, `#isAnalyzed`), `URLInvestigator.js` (`#rules`, `#results`), `RiskAssessment.js`, `SecurityReport.js` |
| Constructors / dependency injection | `new URLInvestigator(urlRules)`; `new RiskAssessment(type, score, factors)`; `new SecurityReport(scanData)` |
| Methods / public interface | `analyze()`, `getScore()`, `getRecommendations()`, `reset()`; `investigate()`, `getTriggeredRules()`; `generate()`, `download()`, `getMetadata()` |
| Composition | Classes delegate to pure functions and data: `PasswordAnalyzer` → `passwordUtils` + `commonPasswords`; `URLInvestigator` → `urlUtils` + injected rules; `SecurityReport` → `reportUtils` |
| Defensive copies | Getters return copies (`{...}`, `[...]`) so callers cannot mutate internal state |
| Used by the UI | `PasswordPage` (analyzer), `URLPage` (investigator), `ReportsPage` (`SecurityReport`) |

`RiskAssessment` is composed into both `PasswordAnalyzer.analyze` and `URLInvestigator.investigate`: each builds a `RiskAssessment(type, score, factors)` and returns its `getSummary()` as `result.assessment` (level, colour, factor count). Tests assert it always agrees with the pure classification functions.

## Functional Programming
| Concept | Where |
|---|---|
| Pure functions | `utils/passwordUtils.js` (`calculateEntropy`, `check*`, `calculatePasswordScore`, `classifyPasswordStrength`, `estimateCrackTime`, `generateRecommendations`, `sanitizeChecksForStorage`), `utils/urlUtils.js` (`parseURL`, `splitHostname`, `extractURLFeatures`, `evaluateURLRules`, `calculateURLRiskScore`, `classifyURLRisk`), `utils/historyUtils.js` (`filterScans`, `computeStatistics`, `buildTrendData`) |
| Immutability | `Object.freeze` on URL features; spread/`map`/`filter` return new data; `computeStatistics` builds counts with `reduce` + spread; tests prove inputs are not mutated |
| Higher-order functions / composition | `reduce`, `map`, `filter`, `some` pipelines; `evaluateURLRules` maps rules → results → filtered → scored |
| Reusable, injectable functions | `generatePassphrase(count, wordList, randomInt)` takes its list and random source as parameters |
| Honest exception | `secureRandomInt` is impure (crypto randomness) and is isolated and injected |

## Procedural Programming
| Where | Workflow |
|---|---|
| `utils/reportUtils.js` | `generatePasswordReport` / `generateURLReport` build the report in numbered sequential steps; `downloadReport`: blob → URL → anchor → click → cleanup |
| `URLInvestigator.investigate` | Step 1 parse → 2 features → 3 rules → 4 score → 5 classify → 6 recommend → 7 filter |
| `PasswordPage.runAnalysis`, `URLPage.runInvestigation` | validate → analyze → persist metadata → render |
| `utils/storageUtils.js` | `saveScan`, `deleteScan`, `clearAllScans` as straightforward imperative procedures |

## Declarative Programming
| Where | What |
|---|---|
| `data/urlRules.js` | 18 rules as data objects with `id/name/description/weight/category` and a declarative `check` predicate; adding a rule needs no engine change (tested) |
| `data/urlConfig.js` | Brands, shorteners, TLDs, keywords, public suffixes as lists |
| `data/commonPasswords.js`, `wordList.js`, `securityTips.js` | Configuration as data |
| `styles/theme.css` | Design tokens as CSS custom properties |
| React JSX | Declarative UI: the view is a function of state |

## Viva one-liner
*"The domain logic is OOP (encapsulated analyzer/investigator/report objects), the calculations are pure functional code, the workflows and report building are procedural, and the detection knowledge is declarative data injected into the objects."*

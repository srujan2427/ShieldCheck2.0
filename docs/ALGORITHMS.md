# Algorithms

## 1. Password strength score (0–100)
`PasswordAnalyzer.analyze` runs 8 checks and sums their points (`calculatePasswordScore`), clamped to 0–100.

| Check | Points |
|---|---|
| Length | <6: 5 · <8: 10 · <12: 15 · <16: 20 · ≥16: 25 |
| Uppercase | none 0 · one 5 · two+ 10 |
| Lowercase | 5 |
| Digits | none 0 · one 5 · two+ 10 |
| Special chars | none 0 · one 10 · two+ 15 |
| Repeated chars (`(.)\1{2,}`) | −15 if found, else +5 |
| Sequential patterns (3-char windows of alphabet / digits / keyboard rows, forwards and backwards) | −5 per distinct pattern, else +5 |
| Common password (exact match, or match after removing digits/symbols) | −30 if found, else +10 |

Categories: ≤15 Very Weak · ≤35 Weak · ≤55 Moderate · ≤75 Strong · >75 Very Strong. The attainable maximum is 85, which is Very Strong.

## 2. Entropy
`H = L × log2(R)`, `L` = length, `R` = character-pool size (26 lower + 26 upper + 10 digits + 33 symbols, for the classes present). It assumes random characters, so it overestimates predictable passwords — the score's pattern checks compensate.

## 3. Crack-time estimate
Average case = half the keyspace: `t = 2^H / (2 × 10^10)` seconds.
**Assumptions (shown in the UI and reports):** offline attack, 10 billion guesses/second, full brute force. **Override:** a password found in the common list is reported as *Instant* (dictionary attack).

## 4. Passphrase generator
Uniform random choice of `n` words from a 480-word list using `crypto.getRandomValues` with **rejection sampling** (no modulo bias). Entropy = `n × log2(480)` ≈ 8.91 bits/word (5 words ≈ 44.5 bits). The tool displays this true figure.

## 5. URL risk score (0–100)
1. **Parse** (`parseURL`): trim, reject empty/whitespace/over 2048 chars/`javascript:`/`vbscript:`/`file:`; add `https://` if no scheme (and remember that it was assumed); parse with `new URL`; accept only http/https/ftp and structurally valid hostnames; split into subdomains / domain / TLD (aware of `co.uk`-style suffixes). Nothing is fetched.
2. **Extract features** into a frozen object.
3. **Evaluate rules** — each rule is `{id, name, description, weight, category, check(features)}`.
4. **Score** = `min(100, Σ weight of triggered rules)`.
5. **Classify**: ≤20 Low · ≤50 Medium · >50 High.
6. **Recommend** per triggered category, with extra warnings for 3+ triggers.

Rules and weights: IP host 18 · misleading subdomain 18 · `@` user-info 16 · excessive subdomains 14 · punycode 14 · HTTP 12 · double extension 12 · shortener 10 · encoded chars 10 · keywords (≥2) 10 · numeric host 10 · suspicious TLD 8 · odd port 8 · long hostname 8 · dash-heavy 8 · path keywords 8 · long URL 6 · data URI 20.

Calibration example: `http://paypal.com.secure-login.verify-account.xyz/signin` → 78 High; `http://192.168.10.5/login/verify-account.html` → 48 Medium; `https://www.wikipedia.org` → 0 Low.

## 6. Statistics and trend
`computeStatistics` counts scans per level, averages scores and takes the 10 most recent; `buildTrendData` returns the last 20 scans oldest-first. Both are pure.

## 7. Privacy algorithm
Before saving, password scans have `subject` replaced with `••••••••` and each check's text replaced by `safeDetail` (which omits repeated runs and keyboard sequences). A test scans the raw storage to confirm no fragment of the password remains.

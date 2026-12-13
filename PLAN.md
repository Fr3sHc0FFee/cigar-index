# Cigar Index — plan

## What the original does (from its source)
cig-index.vercel.app = "your air quality index, but in ciggies".
- Inputs: city (autocomplete) + hours outside (default 24). "Use my location" button.
- Geocode: `geocoding-api.open-meteo.com/v1/search` (free, no key). Reverse geocode: `api.bigdatacloud.net/data/reverse-geocode-client`.
- Air: `air-quality-api.open-meteo.com/v1/air-quality` → current PM2.5 (+ US AQI).
- Formula: `cigs = pm25 / 22 * (hours / 24)`  (Berkeley Earth rule: 22 µg/m³ PM2.5 for 24h ≈ 1 cigarette).
- Show-off: a 3D CSS cigarette pack opens and shows up to 7 cigarettes; result lines show location, AQI, equivalence. "Close the pack" resets.
- Stack: Next.js, but the page is really one static screen with client JS.

## Our version
"Cigar Index — your air quality, in cigars." Same inputs and same data sources. The result is shown in cigars. The art is our own: a cedar humidor/cigar box that opens. We do not copy the original's pack art, name or styling. Footer line: "inspired by ciggie index" with a link to it.

### Formula
```
cigarettes = pm25 / 22 * (hours / 24)
cigars     = cigarettes / CIGARS_TO_CIGS      // one constant, top of app.js
```
**CIGARS_TO_CIGS = 20.** A typical large cigar holds about as much tobacco as a pack (20) of cigarettes. Large cigars have 5–20 g of tobacco, and a cigarette has under 1 g.
Sources: CDC https://www.cdc.gov/tobacco/other-tobacco-products/cigars.html · NCI https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/cigars-fact-sheet
This is a tobacco-weight equivalence, not a measured smoke exposure. The page must say so in one footnote line with both links.
Display: cigars to 2 decimal places, because most cities will show a fraction of a cigar. Also show "(≈ N cigarettes)" so the number stays honest.

### Stack (keep it tiny)
A plain static site with no framework and no build step. GitHub Pages serves it as-is. Use only relative paths, because the site lives under /cigar-index/.
```
cigar-index/
  index.html   markup — owned by Sonnet, using the DOM contract below
  app.js       fetch + math + render — owned by Sonnet
  style.css    all visuals + box animation — owned by Gemini
  og.jpg, icon.svg — Gemini
```

### DOM contract (the only coupling between the two tabs)
Sonnet must not style anything. Gemini must not change ids or JS.
| id / class | element | meaning |
|---|---|---|
| `#box` | div | the humidor; JS toggles `.open` on it |
| `#cigars` | div inside #box | JS fills it with up to 7 `div.cigar` (last one may get `.partial` + CSS var `--fill: 0..1`) |
| `#form` | form | holds `#loc` (text), `#dropdown` (div, `.hidden` toggled, children `button.opt`), `#hrs` (number), `#go` submit, `#geo` button, `#msg` (error/status text) |
| `#result` | div | `.hidden` toggled; `#rLoc`, `#rAqi`, `#rEq` text lines; `#reset` button |
| body | — | JS sets `data-state="idle|loading|result|error"` |

### Behaviour
1. Load: state idle, box closed, `#loc` = "New York City", `#hrs` = 24.
2. Typing in #loc (debounced 250 ms, ≥2 chars) → geocoding count=6 → dropdown of "City, Admin, Country".
3. Submit → loading → geocode if no pick → air-quality `current=pm2_5,us_aqi` → compute → render cigars → `#box.open`, show result.
4. Geo button → navigator.geolocation → reverse geocode for the label → same flow.
5. Errors (no city, no data, geo denied, network) → `#msg` text, state error. Never a blank screen.
6. Reset → close box, hide result, idle.

### Done when
- Works for 3 real cities + geolocation on mobile Safari and desktop Chrome.
- One assert-based self-check of the formula in `app.js` (`console.assert(cigsFrom(22,24)===1)`).
- Deployed on GitHub Pages from `main` / root: https://fr3shc0ffee.github.io/cigar-index/ . Pushing to `main` deploys it.

### Skipped on purpose
History, sharing cards, multiple pollutants, accounts, analytics.

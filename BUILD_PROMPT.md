Paste this into the Sonnet 5.5 tab (working dir: cigar-index):

---
Read PLAN.md in this folder and implement it. You own index.html and app.js only.
- Follow the "DOM contract" table exactly: same ids, classes and states. Gemini is writing style.css against it in parallel, so don't add styling or inline styles. Link style.css from index.html, and create an empty file if it doesn't exist yet.
- Plain HTML + vanilla JS, no framework, no build step, no dependencies.
- APIs: Open-Meteo geocoding + air-quality (current=pm2_5,us_aqi), BigDataCloud reverse geocode. No API keys.
- Put CIGARS_TO_CIGS = 20 at the top of app.js with a one-line comment citing CDC/NCI. Add the footnote line described in PLAN.md.
- Cap the visual at 7 `div.cigar`. Give the last one `.partial` with `style="--fill:0.x"` when the value isn't a whole number.
- Handle every error case in PLAN.md "Behaviour" step 5 by putting a message in #msg.
- Add console.assert self-checks for the formula.
- Test it: run `python3 -m http.server` and check New York, Delhi, Reykjavik, then report the PM2.5 → cigars numbers you got.
Use only relative paths for assets. Commit on a branch and open a PR to main. Don't push to main, because pushing to main deploys the site. Stop and tell me when it's done.
---

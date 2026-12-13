Paste this into Antigravity (Gemini 4 Hydrogen), working dir: cigar-index

---
You're designing "Cigar Index — your air quality, in cigars". Read PLAN.md first. You own style.css, icon.svg and og.jpg (1200x630) only. Don't edit index.html or app.js. Style against the "DOM contract" ids, classes and body[data-state] values in PLAN.md.

Concept: a single centred screen. The hero is a cedar humidor / cigar box drawn in pure CSS (3D transforms are fine). When `#box.open` is added, the lid swings open and reveals the `.cigar` elements laid side by side (up to 7). A `.cigar.partial` is shown cut to `--fill` (0–1) of its length, like a cigar that has been smoked down, with an ash tip.
Mood: old tobacconist / speakeasy. Warm cedar and deep maduro browns, cream paper, one accent (band gold or a deep red). A serif or engraved-label display face for the title, and a plain readable face for the form. Use Google Fonts via @import.
This must be ORIGINAL art. Don't imitate the ciggie-index cigarette-pack look or any real cigar brand's band or logo.
Requirements:
- Mobile first. Works at 360px wide. Form controls at least 44px tall.
- States: idle (box closed, form visible), loading (subtle smoke or pulse on the box), result (box open, #result visible, form hidden), error (#msg in the accent colour).
- `#dropdown` is a list of `button.opt` under #loc. Give it clear hover and focus styles.
- Respect prefers-reduced-motion (no lid animation, just show the open state).
- Text contrast WCAG AA.
Work on a branch and open a PR to main. Do not push to main, because that deploys the site. Use relative paths only.
To preview it before Sonnet's markup exists, make a throwaway mock.html with the contract ids, and delete it when you're done.
---

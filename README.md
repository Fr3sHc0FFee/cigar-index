# Cigar Index

**Your air quality, in cigars.** → [fr3shc0ffee.github.io/cigar-index](https://fr3shc0ffee.github.io/cigar-index/)

![An open cedar humidor holding five cigars, one of them lit](og.jpg)

"PM2.5 is 78.9 µg/m³" means very little to most people. "You breathed about a fifth of a cigar today" lands a bit harder.

Type a city (or share your location), say how many hours you spent outside, and a cedar humidor opens to show the damage. You didn't ask for these cigars. They're complimentary.

## What you get

- Current PM2.5 and US AQI for almost any city, from a forecast model rather than a sensor on your street
- Your exposure in cigars, with cigarettes alongside to keep us honest
- Up to seven cigars in the box, the last one smoked down to the right fraction. If you need an eighth, close this tab and close your windows.
- No sign-up, no API keys, no cigars actually harmed

## The math

```
cigarettes = PM2.5 / 22 × (hours / 24)
cigars     = cigarettes / 20
```

**22 µg/m³ for a full day ≈ 1 cigarette.** This is Berkeley Earth's rule of thumb.

**20 cigarettes = 1 cigar.** A large cigar holds roughly as much tobacco as a pack ([CDC](https://www.cdc.gov/tobacco/other-tobacco-products/cigars.html), [NCI](https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/cigars-fact-sheet)).

So it takes 440 µg/m³, all day and all night, to earn one whole cigar. Most cities will hand you a stub.

> **The fine print:** the cigar conversion compares tobacco weight. It is not a measurement of smoke exposure, and it is not medical advice. It is also not an endorsement of cigars.

## Run it yourself

No build step, no framework, no `node_modules` the size of a small moon.

```sh
git clone https://github.com/Fr3sHc0FFee/cigar-index.git
cd cigar-index
python3 -m http.server
```

Then open <http://localhost:8000>.

## What's in the box

| File | Job |
|---|---|
| `index.html` | The page |
| `app.js` | Fetches the air, does the math, fills the box |
| `style.css` | The cedar, the brass and the swinging lid |
| `icon.svg`, `og.jpg` | Tab icon and link preview |

The formula checks itself with `console.assert` on every page load. If the browser console is quiet, the arithmetic is behaving.

Pushing to `main` deploys the site through GitHub Pages.

## Where your data goes

The site has no server, accounts or analytics of its own. Your browser talks directly to:

- [Open-Meteo](https://open-meteo.com/), for city search and air quality
- [BigDataCloud](https://www.bigdatacloud.com/), to name your location, only if you press **Use my location**
- Google Fonts, for the lettering

## Credits

Inspired by incredible work at the [ciggie index](https://cig-index.vercel.app/), which had the idea first and deserve the credit. Visit their site and show them some love. Air data by [Open-Meteo](https://open-meteo.com/), using CAMS ENSEMBLE data from the [Copernicus Atmosphere Monitoring Service](https://atmosphere.copernicus.eu/).

## License

[MIT](LICENSE). The code is yours to reuse; the air is, regrettably, everyone's.

# 墨痕刺青 Inkmark Studio

Try a tattoo on the body at its real size in centimetres, see the price and time, then book an artist. The artist gets a ticket with the exact placement.

A working concept designed and built by Tidewright. The business, people and prices are invented, and everything you change stays in your browser.

| Page | What it is |
|---|---|
| `/` | The customer's view. Switch to 店主端 at the top, or open it on a computer to see both sides together |
| `/#owner` | The owner's view |
| `/slides/` | Five 3:4 Rednote cards with the app running live inside them |

## Slides

Press **干净截图 Clean Screenshot Mode** to hide the controls. Arrow keys or a swipe turn the page. Esc, or a tap outside the card, brings the controls back. `/slides/?clean&slide=3` opens one card directly.

## Files

- `js/art.js`: eight original designs. `js/body.js`: four body zones, each with its scale in pixels per cm.
- `js/rules.js`: price, time and the diary. `js/figure.js`: draws the design on the body. `js/app.js`: both views.
- `js/kit.js`, `js/slides-kit.js`: language, saved state and the card layout.

## Running it

GitHub Pages can serve this folder as it is.

```
npm install
npm run build                     # tests, then a smaller copy in dist/
python3 -m http.server 8123       # then, in another window:
python3 tests/flows.py            # every journey in a real browser (needs Playwright)
```

Fonts are under the SIL Open Font Licence (`fonts/OFL.txt`).

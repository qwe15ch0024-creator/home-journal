# Home Journal

[Try the interactive demo](https://home-journal-radar.shrewd-mouse-3698.chatgpt.site/)

Home Journal is a bilingual, browser-based tool for comparing apartments after inspections. It puts personal priorities alongside purchase price, recurring costs and simple market indicators. All four example homes, prices, ratings and notes are fictional.

**Try this first.** Willow Arcade and Fern Terrace both score 8.0. Open **Rankings** to see why Willow comes first. Edit its annual cost from $6,450 to $10,450 and save. Fern now comes first because Willow's 20-year total has risen to $695,000. The ratings stay unchanged.

## Run locally

Download and extract the repository or clone it. In the project directory run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost:8000](http://localhost:8000/) in a modern browser. The app uses plain HTML, CSS, JavaScript and SVG. No build step, API keys, account or package installation is required. The initial language is English. Choose 中文 to switch to Simplified Chinese.

## Scoring and visualisation

Rate each dimension from 0 to 10 in whole points. Higher is always better. The editor previews the six scores on a radar chart as you move the sliders.

| Dimension | What to consider |
| --- | --- |
| Location | Commute, transport and neighbourhood |
| Layout | Usable space, storage and circulation |
| Finishes | Condition, materials and renovation needs |
| Amenities | Facilities you can access and expect to use |
| Total cost | How comfortably the estimated cost fits your budget |
| Aspect & view | Daylight, orientation, privacy and outlook |

The overall score is the arithmetic mean of the six ratings, displayed to one decimal place. Rankings use the unrounded sum, then lower 20-year cost, then property name. Missing totals come last within a score tie. **Total cost is a manual affordability rating.** Changing a price updates the cost estimate without assigning a new rating.

Use **Radar charts** to compare strengths and weaknesses, read inspection notes, sort cards and hide sold homes. **Rankings** shows a side-by-side table, including owners corporation (OC) notes. Select a home name to edit it or attach a floor plan with **＋ Image**.

## Cost and comparison model

Money is in Australian dollars. Enter recurring costs such as OC fees, council rates and fixed water charges as a single annual amount.

| Metric | Formula | Willow Arcade |
| --- | --- | --- |
| 20-year total | Price + 20 × annual holding cost | $486,000 + 20 × $6,450 = $615,000 |
| Price per m² | Price ÷ area in m² | $5,786 |
| Ten-year price retention | Current price ÷ price ten years ago × 100 | 112.5% |
| Gross rental yield | Weekly rent × 52 ÷ current price × 100 | 5.78% |

Use a consistent floor-area convention across homes. A blank annual cost leaves the total unknown. Zero annual cost is treated as an explicit input. The table omits ratios when a required denominator is missing or zero.

## Limitations

- Equal weighting lets a strong feature offset a poor one. Screen out deal-breakers before comparing scores. The radar polygon's area has no role in the ranking.
- The 20-year calculation holds annual costs constant. It excludes financing, inflation, discounting, transaction costs, special levies, future repairs and resale proceeds unless you account for them separately.
- A retention value of 112.5% means a 12.5% nominal increase over the reference price. The app does not verify dates, sale prices, rent or OC finances. Gross yield excludes vacancy and expenses.
- Results depend on user inputs. This tool does not predict sale prices or assess building safety.

## Privacy and portability

The public demo has no backend, analytics or live listing feeds. Edits and attached images stay in browser local storage on the current origin. Storage is limited, unencrypted and can be cleared. Avoid sensitive records on shared devices.

**Backups** exports JSON containing all records, including notes and images. Import merges matching IDs by latest update time. **Export table** downloads a static HTML report for the current sold filter. Review exports before sharing. To reset the demo, clear its site data after backing up any work you want to keep.

## Code and checks

- `model.js` contains scoring, ranking and cost calculations.
- `app.js` handles SVG rendering, editing, validation, storage and exports.
- `sample.js` and `translations.js` contain synthetic examples and UI labels.
- `index.html` and `styles.css` define the responsive interface.

Run `node model.test.js` with Node.js 18+ to check rounding, missing values, ratios, ranking and tie-breaking. Node is optional for using the app.

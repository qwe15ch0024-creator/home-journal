# Home Journal

[Try the interactive demo](https://home-journal-radar.shrewd-mouse-3698.chatgpt.site/)

I designed Home Journal around a question I had while looking for a home to live in. **Which apartment best fits my daily routine and budget?** The six radar axes reflect my priorities as an owner-occupier. You choose the scores for your own needs. The dimensions and equal weights are fixed.

The app runs in English or Simplified Chinese. All four example homes and their figures are fictional. **You supply the property data.** The app calculates the figures locally without AI, web searches or market data feeds.

**Try this first.** Willow Arcade and Fern Terrace both score 8.0. Open **Rankings** to see why Willow comes first. Edit its annual cost from $6,450 to $10,450 and save. Fern now comes first because Willow's 20-year total has risen to $695,000. The ratings stay unchanged.

## Run locally

Download and extract the repository or clone it. In the project directory run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost:8000](http://localhost:8000/) in a modern browser. The app uses plain HTML, CSS, JavaScript and SVG. No build step, API keys, account or package installation is required. The initial language is English. Choose 中文 to switch to Simplified Chinese.

## Scoring a home for everyday living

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

### Affordability over 20 years

Enter a purchase price and a single annual holding cost in AUD. Include recurring expenses such as owners corporation fees, council rates and fixed water charges.

**20-year total = purchase price + 20 × annual holding cost**

For Willow Arcade the estimate is $486,000 + 20 × $6,450 = **$615,000**. A blank annual cost leaves the total unknown. Entering zero explicitly assumes no recurring costs. Use the estimate to decide how to rate affordability on the **Total cost** slider.

**How much is an extra feature worth to you?** The 20-year total is a calculation, while the **Total cost** score reflects your judgement. At the same price and annual cost, you might give a higher score to a home with a parking space if it saves you the cost of renting one. If two homes already meet your layout needs, you can also factor in what you would pay for extra usable floor space. Count that benefit once to avoid rewarding the same feature under both Layout and Total cost. These judgements change only the rating you enter, leaving the dollar estimate unchanged.

### Optional figures in Rankings

These figures appear alongside the scores for context. **They have no effect on the radar chart, average score or tie-breaks.** You can leave the extra fields blank and still compare homes.

| Indicator | What you enter in addition to Price (AUD) | Local calculation | Willow Arcade example |
| --- | --- | --- | --- |
| Price per m² | Area (m²), measured consistently across homes | Price ÷ area | $486,000 ÷ 84 = $5,786/m² |
| Ten-year price retention | **Price 10 years ago (AUD)** for the same property, from your own research | Current price ÷ historical price × 100 | $486,000 ÷ $432,000 × 100 = 112.5% |
| Gross rental yield | **Weekly rent (AUD)**, either actual rent or your estimate | Weekly rent × 52 ÷ current price × 100 | $540 × 52 ÷ $486,000 × 100 = 5.78% |

The editor stores the historical price as `pastPrice` and weekly rent as `rent`. If either input is missing or zero, its indicator displays **—**. The app cannot verify the reference date. If you only have a sale from a different year, leave the ten-year field blank. An asking price or expected rent makes the result a scenario estimate.

## Limitations for investment decisions

**The ranking measures personal suitability for living in a home.** A highly rated apartment may have a low rental yield. Investors would need a separate analysis of net cash flow, vacancy, financing, taxes, resale risk and other costs.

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

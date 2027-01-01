function mean(scores) {
  return (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
}
function totalCost(record) {
  if (record.price == null || record.annualCost == null) return null;
  if (
    !Number.isFinite(record.price) ||
    record.price < 0 ||
    !Number.isFinite(record.annualCost) ||
    record.annualCost < 0
  )
    return null;
  return (
    (Math.round(record.price * 100) +
      20 * Math.round(record.annualCost * 100)) /
    100
  );
}
const score = (r) => r.scores.reduce((a, b) => a + b, 0);
const ranked = (rs) =>
  [...rs].sort(
    (a, b) =>
      score(b) - score(a) ||
      (totalCost(a) ?? Infinity) - (totalCost(b) ?? Infinity) ||
      a.name.localeCompare(b.name),
  );

function metrics({ price, area, rent, pastPrice }) {
  return {
    unit: price > 0 && area > 0 ? Math.round(price / area) : null,
    grossYield: price > 0 && rent > 0 ? (52 * rent) / price : null,
    retention: price > 0 && pastPrice > 0 ? price / pastPrice : null,
  };
}
if (typeof module !== "undefined")
  module.exports = { mean, totalCost, ranked, metrics };

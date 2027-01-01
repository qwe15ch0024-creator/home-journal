const assert = require("node:assert/strict");
const { mean, totalCost, ranked, metrics } = require("./model.js");
const home = {
  name: "Willow",
  price: 486000,
  annualCost: 6450,
  area: 84,
  rent: 540,
  pastPrice: 432000,
  scores: [9, 8, 7, 6, 9, 9],
};
assert.equal(mean(home.scores), "8.0");
assert.equal(totalCost(home), 615000);
assert.equal(totalCost({ ...home, annualCost: null }), null);
assert.equal(totalCost({ ...home, annualCost: 0 }), 486000);
assert.equal(totalCost({ price: 11.11, annualCost: 0.13 }), 13.71);
assert.deepEqual(metrics(home), {
  unit: 5786,
  grossYield: 28080 / 486000,
  retention: 1.125,
});
assert.equal(metrics({ ...home, price: 0 }).grossYield, null);
assert.equal(metrics({ ...home, pastPrice: 0 }).retention, null);
const other = { ...home, name: "Fern", annualCost: 9000 };
const list = [other, home];
assert.equal(ranked(list)[0], home);
assert.equal(list[0], other);
assert.equal(
  ranked([home, { ...other, scores: [10, 10, 10, 10, 10, 10] }])[0].name,
  "Fern",
);
console.log("11 checks passed");

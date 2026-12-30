/* Treatments and plans, with the prices staging served on 29 December 2026.
   months, price per month, single payment total, and the badge and supply text shown on the card. */
window.STC = window.STC || {};
STC.catalog = {
  semaglutide: {
    name: "Compounded Semaglutide", short: "Semaglutide", image: "vial-semaglutide.webp", tint: "is-sema",
    plans: [
      { months: 6, monthly: 73, total: 438, badge: "Best Balance", supply: "24 Week Supply" },
      { months: 1, monthly: 79, total: 79 },
      { months: 3, monthly: 76, total: 228, supply: "12 Week Supply" },
      { months: 12, monthly: 49, total: 588, badge: "Best Value", supply: "48 Week Supply" }
    ]
  },
  tirzepatide: {
    name: "Compounded Tirzepatide", short: "Tirzepatide", image: "vial-tirzepatide.webp", tint: "is-tirz",
    plans: [
      { months: 6, monthly: 125, total: 750, badge: "Best Balance", supply: "24 Week Supply" },
      { months: 1, monthly: 79, total: 79 },
      { months: 3, monthly: 133, total: 399, supply: "12 Week Supply" },
      { months: 12, monthly: 99, total: 1188, badge: "Best Value", supply: "48 Week Supply" }
    ]
  }
};
STC.DEFAULT_MONTHS = 6;

// The order in progress: which medication and how many months. Falls back to the staging defaults.
STC.selection = function () {
  var saved = STC.store.get("choice") || {}, med = STC.catalog[saved.med] ? saved.med : "semaglutide";
  var product = STC.catalog[med];
  var plan = product.plans.find(function (p) { return p.months === saved.months; }) || product.plans[0];
  return { med: med, product: product, plan: plan, label: plan.months + "-Month Plan" };
};

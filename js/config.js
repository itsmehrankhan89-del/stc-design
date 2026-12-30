/* Settings for the prototype. Everything runs in the browser and nothing is sent anywhere. */
window.STC = window.STC || {};
STC.config = {
  // "evergreen" matches staging: each visitor gets their own countdown.
  // "fixed" counts down to saleEnds and hides the bar afterwards. "off" shows the offer with no countdown.
  saleCountdown: "evergreen",
  saleHours: 123,
  saleEnds: "2026-12-31T23:59:59-05:00",

  // Staging opens the full-screen offer by itself after 10 seconds, once a day.
  // false: it opens only when someone asks for it. true: same as staging.
  saleOpensItself: false,

  // The "approval is valid for" timer on the order page. It restarts on every visit, as on staging.
  approvalTimer: true,
  approvalMinutes: 30,

  // Steps after payment. On staging the server decides. Remove either one to see the shorter route.
  afterPayment: ["identity", "video"],

  // The strip at the bottom of each page for filling sample details.
  reviewerTools: true,

  // Policy pages belong to the whole site, so links open the existing ones.
  siteUrl: "https://staging.abundrx.health"
};

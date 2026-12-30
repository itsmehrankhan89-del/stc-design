/* After payment: works out the next step and fills in the confirmation page. */
(function () {
  "use strict";
  var STC = window.STC;
  STC.nextPage = function (current) {
    var steps = STC.config.afterPayment, at = steps.indexOf(current);
    return (steps[at + 1] || "portal") + ".html";
  };
  function put(sel, text) { document.querySelectorAll(sel).forEach(function (n) { n.textContent = text; }); }
  function address(a) {
    return [a.firstName + " " + a.lastName, a.street + (a.apartment ? ", " + a.apartment : ""), a.city + ", " + a.state + " " + a.zip].map(STC.esc).join("<br>");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var title = document.getElementById("thanks-title");
    if (!title) return;
    var o = STC.store.get("order");
    if (!o) { location.replace("order.html"); return; } // Staging also leaves this page when there is no order
    put("[data-first]", o.shipping.firstName ? ", " + o.shipping.firstName : "");
    put("[data-number]", o.number);
    put("[data-name]", o.name);
    put("[data-plan]", o.plan);
    put("[data-subtotal]", STC.money(o.subtotal, true));
    put("[data-discount]", "-" + STC.money(o.discount, true));
    put("[data-total]", STC.money(o.total, true));
    document.querySelector("[data-discount-row]").hidden = !o.discount;
    var pic = document.querySelector("[data-pic]");
    pic.className = o.tint;
    pic.firstElementChild.src = "../assets/images/" + o.image;
    document.querySelector("[data-shipping]").innerHTML = address(o.shipping);
    document.querySelector("[data-billing]").innerHTML = address(o.billing);
    document.querySelector("[data-next]").href = STC.nextPage("");

    // Hold the Back button here so the order cannot be sent twice, as on staging.
    history.pushState(null, "", location.href);
    addEventListener("popstate", function () { history.pushState(null, "", location.href); });
  });
})();

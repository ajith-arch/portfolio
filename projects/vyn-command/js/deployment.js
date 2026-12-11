/* VYN Command — Robot deployment (tablet). Sample data only. */
(function () {
  "use strict";
  var I = window.VYNIcon, $ = function (s) { return document.querySelector(s); };
  var ROBOTS = [
    { id: "VYN-24", b: 96, fw: true }, { id: "VYN-17", b: 92, fw: true }, { id: "VYN-21", b: 88, fw: true },
    { id: "VYN-22", b: 85, fw: true }, { id: "VYN-19", b: 82, fw: false }, { id: "VYN-18", b: 41, fw: true, charging: true }
  ];
  var ZONES = [
    ["Dining Hall", "Busy from 11:30. No robot nearby.", "High demand"], ["Science Center", "Class change at 10:00.", "Medium"], ["Student Union", "Steady through the day.", "Medium"],
    ["Marriott Library", "Quiet until 1 PM.", "Low"], ["Rec Center", "Quiet until 4 PM.", "Low"], ["Engineering", "Steady.", "Medium"]
  ];
  var st = { step: 1, sel: [], zone: null, done: false };
  function reason(r) { if (r.charging) return "Charging, 41%"; if (!r.fw) return "Firmware update needed"; return ""; }
  function ready(r) { return r.b >= 80 && r.fw; }

  function steps() {
    var names = ["Choose robots", "Choose a zone", "Check and deploy"];
    return '<div class="t-steps">' + names.map(function (n, i) {
      var k = i + 1, cls = st.done || k < st.step ? "is-done" : k === st.step ? "is-now" : "";
      return '<div class="t-step ' + cls + '"><span class="t-step__n">' + (cls === "is-done" ? I("check", "icon--16") : k) + "</span>" + n + "</div>";
    }).join("") + "</div>";
  }
  function top() { return '<div class="t-top"><span class="t-top__brand">VYN</span><span class="t-top__sub">Depot</span><div class="t-top__right"><span>North Depot</span><span>10:24 AM</span>' + '<span class="chip chip--neutral">Sam, Depot staff</span></div></div>'; }

  function body() {
    if (st.done) {
      return '<div class="t-done"><span class="t-done__i">' + I("check-circle", "icon--24") + '</span><h2 class="t-h">' + st.sel.length + " robot" + (st.sel.length > 1 ? "s" : "") + " deployed to " + st.zone + '</h2><p class="t-p">' + st.sel.join(", ") + " will be on the live map in a few seconds. Logged in the activity log.</p></div>";
    }
    if (st.step === 1) {
      return '<h2 class="t-h">Which robots are going out?</h2><p class="t-p">Robots that are not ready cannot be selected.</p><div class="t-grid">' + ROBOTS.map(function (r) {
        var ok = ready(r), on = st.sel.indexOf(r.id) > -1;
        return '<button type="button" class="t-card" data-r="' + r.id + '" aria-pressed="' + on + '"' + (ok ? "" : " disabled") + '><span class="t-card__top"><span class="t-card__id">' + r.id + '</span><span class="t-tick">' + (on ? I("check", "icon--16") : "") + '</span></span><span class="t-card__s">' + (ok ? "Battery " + r.b + "%" : reason(r)) + '</span>' + (ok ? '<span class="chip chip--ok">' + I("check-circle", "icon--14") + "Ready</span>" : '<span class="chip chip--warn">' + I("alert", "icon--14") + "Not ready</span>") + "</button>";
      }).join("") + "</div>";
    }
    if (st.step === 2) {
      return '<h2 class="t-h">Where should they go?</h2><p class="t-p">Zones with the most expected demand are listed first.</p><div class="t-grid">' + ZONES.map(function (z) {
        return '<button type="button" class="t-card" data-z="' + z[0] + '" aria-pressed="' + (st.zone === z[0]) + '"><span class="t-card__top"><span class="t-card__id" style="font-family:var(--font)">' + z[0] + '</span><span class="t-tick">' + (st.zone === z[0] ? I("check", "icon--16") : "") + '</span></span><span class="t-card__s">' + z[1] + '</span><span class="chip chip--' + (z[2] === "High demand" ? "warn" : "neutral") + '">' + z[2] + "</span></button>";
      }).join("") + "</div>";
    }
    return '<h2 class="t-h">Ready to deploy to ' + st.zone + "?</h2><p class=\"t-p\">Every selected robot passed the readiness checks.</p><div class=\"t-check\">" + st.sel.map(function (id) {
      var r = ROBOTS.filter(function (x) { return x.id === id; })[0];
      return '<div class="t-rob"><div class="t-rob__h"><span class="mono">' + id + '</span><span class="chip chip--ok">' + I("check-circle", "icon--14") + 'Ready</span></div><ul><li class="ok">' + I("check-circle", "icon--16") + "Battery " + r.b + "%</li><li class=\"ok\">" + I("check-circle", "icon--16") + "Sensors calibrated today</li><li class=\"ok\">" + I("check-circle", "icon--16") + "Firmware v2.4.1, latest</li><li class=\"ok\">" + I("check-circle", "icon--16") + "Compartment empty, locked</li></ul></div>";
    }).join("") + "</div>";
  }
  function foot() {
    if (st.done) return '<div class="t-foot"><span class="t-foot__msg">Done</span><button class="t-btn t-btn--p" type="button" data-again>Deploy more robots</button></div>';
    var msg, can;
    if (st.step === 1) { msg = st.sel.length ? st.sel.length + " selected" : "Select at least one robot"; can = st.sel.length > 0; }
    else if (st.step === 2) { msg = st.zone ? st.sel.length + " robot" + (st.sel.length > 1 ? "s" : "") + " to " + st.zone : "Select a zone"; can = !!st.zone; }
    else { msg = "Nothing is sent until you confirm"; can = true; }
    return '<div class="t-foot"><span class="t-foot__msg">' + msg + "</span>" + (st.step > 1 ? '<button class="t-btn t-btn--s" type="button" data-back>Back</button>' : "") +
      '<button class="t-btn t-btn--p" type="button" data-next' + (can ? "" : " disabled") + ">" + (st.step === 3 ? "Deploy " + st.sel.length + " robot" + (st.sel.length > 1 ? "s" : "") : "Continue") + (st.step < 3 ? I("arrow-right", "icon--20") : "") + "</button></div>";
  }
  function render() {
    $("[data-app]").innerHTML = top() + steps() + '<div class="t-body">' + body() + "</div>" + foot();
    var a = $("[data-app]");
    a.querySelectorAll("[data-r]").forEach(function (b) { b.addEventListener("click", function () { var i = st.sel.indexOf(b.dataset.r); if (i > -1) st.sel.splice(i, 1); else st.sel.push(b.dataset.r); render(); }); });
    a.querySelectorAll("[data-z]").forEach(function (b) { b.addEventListener("click", function () { st.zone = b.dataset.z; render(); }); });
    var n = a.querySelector("[data-next]"), bk = a.querySelector("[data-back]"), ag = a.querySelector("[data-again]");
    if (n) n.addEventListener("click", function () {
      if (st.step < 3) { st.step++; render(); return; }
      VYNConfirm({ title: "Deploy " + st.sel.length + " robot" + (st.sel.length > 1 ? "s" : "") + " to " + st.zone + "?", body: "They leave the depot now.", items: st.sel.map(function (s) { return s + " joins the live fleet"; }), confirm: "Deploy", onConfirm: function () { st.done = true; render(); } });
    });
    if (bk) bk.addEventListener("click", function () { st.step--; render(); });
    if (ag) ag.addEventListener("click", function () { st = { step: 1, sel: [], zone: null, done: false }; render(); });
  }
  render();
})();

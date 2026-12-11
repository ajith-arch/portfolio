/* VYN Command — Robot detail (VYN-07). Sample data only. */
(function () {
  "use strict";
  var I = window.VYNIcon, $ = function (s) { return document.querySelector(s); };

  var tiles = [
    { k: "Battery", i: "battery-low", v: "38%", s: "About 4.2 km range" },
    { k: "Speed", i: "gauge", v: "1.2 m/s", s: "Limit 1.5 m/s here" },
    { k: "Connection", i: "wifi", v: "Strong", s: "Latency 62 ms" },
    { k: "Compartment", i: "lock", v: "Locked", s: "Package secure" },
    { k: "Motor temp", i: "thermometer", v: "41 °C", s: "Normal range" }
  ];
  $("[data-tiles]").innerHTML = tiles.map(function (t) {
    return '<div class="card tile"><div class="tile__k">' + I(t.i, "icon--14") + t.k + '</div><div class="tile__v">' + t.v + '</div><div class="tile__s">' + t.s + "</div></div>";
  }).join("");

  var steps = [["Picked up", "10:02 AM", "is-done"], ["In transit", "On route now", "is-now"], ["Arriving", "About 10:29", ""], ["Handed off", "About 10:31", ""]];
  $("[data-steps]").innerHTML = steps.map(function (s) { return '<li class="' + s[2] + '"><strong>' + s[0] + "</strong>" + s[1] + "</li>"; }).join("");

  VYNMap.mount($("[data-map]"), {
    routes: [
      { d: "M30 30 L45 34 L58 36", color: "#94a3b8", dash: "2 8" },
      { d: "M58 36 L64 40 L66 45", color: "#1558f0" }
    ],
    markers: [{ x: 58, y: 36, kind: "ok", label: "VYN-07" }],
    tags: [
      { x: 30, y: 25, html: I("map-pin", "icon--14") + "Engineering" },
      { x: 66, y: 52, html: I("map-pin", "icon--14") + "Marriott Library" }
    ]
  });

  /* Battery chart: minutes -60..0 actual, 0..6 predicted */
  var W = 640, H = 210, L = 38, R = 14, T = 12, B = 30, pw = W - L - R, ph = H - T - B;
  var xs = function (m) { return L + ((m + 60) / 66) * pw; };
  var ys = function (v) { return T + (1 - v / 80) * ph; };
  var act = [62, 61, 59, 58, 56, 55, 53, 52, 50, 48, 47, 45, 44, 43, 41, 40, 39, 38.6, 38.3, 38];
  var pts = act.map(function (v, i) { return [xs(-60 + i * (60 / 19)), ys(v)]; });
  var line = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
  var area = line + " L" + pts[pts.length - 1][0].toFixed(1) + " " + (T + ph) + " L" + pts[0][0].toFixed(1) + " " + (T + ph) + " Z";
  var grid = [0, 20, 40, 60, 80].map(function (v) { return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + ys(v) + '" y2="' + ys(v) + '" stroke="#e2e8f0"/><text x="' + (L - 8) + '" y="' + (ys(v) + 4) + '" text-anchor="end">' + v + "%</text>"; }).join("");
  var xl = [[-60, "10:24 − 1 h"], [-30, "−30 min"], [0, "Now"], [6, "Drop-off"]].map(function (a) { return '<text x="' + xs(a[0]) + '" y="' + (H - 8) + '" text-anchor="' + (a[0] === -60 ? "start" : a[0] === 6 ? "end" : "middle") + '">' + a[1] + "</text>"; }).join("");
  $("[data-chart]").innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Battery fell from 62% to 38% over the last hour and is predicted to be 34% at drop-off">' +
    grid +
    '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + ys(10) + '" y2="' + ys(10) + '" stroke="#ef4444" stroke-dasharray="4 4"/><text x="' + (W - R) + '" y="' + (ys(10) - 5) + '" text-anchor="end" style="fill:#b42318">10% reserve</text>' +
    '<path d="' + area + '" fill="#1558f0" opacity=".08"/><path d="' + line + '" fill="none" stroke="#1558f0" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M' + xs(0) + " " + ys(38) + " L" + xs(6) + " " + ys(34) + '" stroke="#1558f0" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round"/>' +
    '<circle cx="' + xs(0) + '" cy="' + ys(38) + '" r="5" fill="#fff" stroke="#1558f0" stroke-width="2.5"/><text x="' + (xs(0) - 8) + '" y="' + (ys(38) - 10) + '" text-anchor="end" style="font-weight:600;fill:#0f172a">38% now</text>' +
    '<circle cx="' + xs(6) + '" cy="' + ys(34) + '" r="4" fill="#1558f0"/><text x="' + xs(6) + '" y="' + (ys(34) + 18) + '" text-anchor="end" style="font-weight:600;fill:#0f172a">34% predicted</text>' + xl + "</svg>";

  var diag = [["LiDAR and obstacle sensors", "All 3 reporting", "bot"], ["Cameras", "Front and rear clear", "camera"], ["Wheel motors", "Normal temperature", "gauge"], ["Compartment lock", "Locked, sensor agrees", "lock"], ["Positioning", "Accuracy within 0.3 m", "map-pin"]];
  $("[data-diag]").innerHTML = diag.map(function (d) {
    return '<div class="health__row"><span class="health__icon">' + I(d[2], "icon--18") + '</span><div><div class="health__label">' + d[0] + '</div><div class="health__value">' + d[1] + '</div></div><span class="chip chip--ok">' + I("check-circle", "icon--14") + "OK</span></div>";
  }).join("");

  var ev = [["10:23", "Diagnostics passed", "System · automatic"], ["10:15", "Slowed for pedestrian crossing", "VYN-07 · automatic"], ["10:09", "Left Engineering", "VYN-07"], ["10:02", "Package picked up", "Sender confirmed"], ["09:58", "Mission assigned", "AI dispatch · low-risk"]];
  $("[data-events]").innerHTML = ev.map(function (e) { return "<li><time>" + e[0] + '</time><span><strong>' + e[1] + '</strong><span class="who">' + e[2] + "</span></span></li>"; }).join("");

  var hist = [["#482", "Engineering → Marriott Library", "info", "navigation", "In progress", "—", 24], ["#475", "Science Center → Dining Hall", "ok", "check-circle", "Delivered", "11 min", 6], ["#470", "Rec Center → Library", "ok", "check-circle", "Delivered", "14 min", 8], ["#466", "Dining Hall → Engineering", "ok", "check-circle", "Delivered", "9 min", 5], ["#461", "Library → Student Union", "ok", "check-circle", "Delivered", "12 min", 7]];
  $("[data-history]").innerHTML = hist.map(function (h) {
    return '<tr><td><span class="mono m-id">' + h[0] + "</span></td><td>" + h[1] + '</td><td><span class="chip chip--' + h[2] + '">' + I(h[3], "icon--14") + h[4] + "</span></td><td>" + h[5] + '</td><td class="num">' + h[6] + "%</td></tr>";
  }).join("");

  var mt = [["Sensor cleaning", "Every 14 days · done Nov 12", "ok", "Done"], ["Wheel and motor inspection", "Every 30 days · due Dec 2", "neutral", "In 13 days"], ["Compartment lock test", "Every 30 days · done Nov 2", "ok", "Done"], ["Firmware update", "v2.4.1 is the latest", "ok", "Up to date"]];
  $("[data-maint]").innerHTML = mt.map(function (m) {
    return '<div class="maint"><span class="health__icon">' + I("wrench", "icon--18") + '</span><div><div class="maint__t">' + m[0] + '</div><div class="maint__s">' + m[1] + '</div></div><span class="chip chip--' + m[2] + '">' + (m[2] === "ok" ? I("check-circle", "icon--14") : I("calendar", "icon--14")) + m[3] + "</span></div>";
  }).join("");

  document.querySelectorAll("[data-act]").forEach(function (b) {
    b.addEventListener("click", function () {
      var charge = b.dataset.act === "charge";
      VYNConfirm(charge ? {
        title: "Send VYN-07 to charge?", body: "VYN-07 is mid-delivery. Mission #482 would need another robot.",
        items: ["Mission #482 is handed to the next best robot (VYN-16)", "The receiver sees a new ETA, about +4 min", "VYN-07 drives to Dock A and charges to 90%"], confirm: "Send to charge",
        onConfirm: function () { VYNToast("VYN-07 is heading to Dock A. Logged in the activity log."); }
      } : {
        title: "Pause mission #482?", body: "The robot stops safely where it is and holds the package.",
        items: ["VYN-07 stops at the next safe spot", "The receiver sees a delay notice", "You can resume or reassign at any time"], confirm: "Pause mission",
        onConfirm: function () { VYNToast("Mission #482 paused. Logged in the activity log."); }
      });
    });
  });
})();

/* VYN Command — Activity log. Sample data only. */
(function () {
  "use strict";
  var I = window.VYNIcon, $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var WHO = {
    ai: { chip: "info", icon: "sparkles", label: "Automatic" },
    human: { chip: "ok", icon: "user", label: "Operator" },
    system: { chip: "neutral", icon: "activity", label: "System" }
  };
  /* who, time, title, detail, result [tone, icon, label], why, confidence, undo */
  var E = [
    ["human", "10:25", "Reroute approved, VYN-04 via Student Union Walkway", "Mission #491 · +2 min ETA", ["ok", "check-circle", "Applied"], "Barrier blocked the original path. Sensors showed the walkway open.", "94%", "Jordan Diaz approved. Undo available until 10:30"],
    ["system", "10:18", "Barrier detected, VYN-04 stopped safely", "Mission #491", ["warn", "pause-circle", "Awaiting decision"], "Camera and obstacle sensor reported the same obstruction.", "94%", "Not applicable"],
    ["ai", "10:12", "Rerouted VYN-15 around a crowd at Rec Center", "Mission #489 · +1 min", ["ok", "check-circle", "Applied"], "Crowd density above the comfortable limit on the direct path.", "88%", "Undo available until 10:17"],
    ["ai", "10:03", "Receiver notified of a short delay", "Mission #486 · Student Union", ["ok", "check-circle", "Sent"], "ETA moved by 1 min, under the notify threshold of 2 min, sent as a courtesy update.", "97%", "Not applicable"],
    ["ai", "09:48", "Sent VYN-18 to charge", "Dock B · battery 27%", ["ok", "check-circle", "Applied"], "Idle and below the 30% charging rule. No missions waiting.", "99%", "Undo available until 09:53"],
    ["human", "09:41", "Transfer approved, mission #470 to VYN-07", "VYN-12 → VYN-07", ["ok", "check-circle", "Applied"], "VYN-12 predicted to reach 9% at drop-off, under the 10% reserve.", "81%", "Alex Kim approved. Completed, no undo"],
    ["ai", "09:30", "Moved VYN-21 to Science Center", "Pre-positioned for the 10:00 class change", ["ok", "check-circle", "Applied"], "Demand is usually higher here at this hour. Based on the last 4 weeks of sample data.", "72%", "Undo available until 09:35"],
    ["system", "09:12", "Firmware check passed", "All 24 robots on v2.4.1", ["ok", "check-circle", "Passed"], "Scheduled daily check.", "100%", "Not applicable"],
    ["human", "08:55", "Remote assist, VYN-02 at a blocked crossing", "Session 6 min · Alex Kim", ["ok", "check-circle", "Handed back"], "Autopilot could not choose between two equal paths.", "n/a", "Session closed, no undo"],
    ["ai", "08:40", "Sent VYN-09 to charge", "Dock A · battery 28%", ["ok", "check-circle", "Applied"], "Idle and below the 30% charging rule.", "99%", "Completed"],
    ["human", "08:32", "Declined, AI proposed retiring VYN-13 early", "Service interval not yet due", ["neutral", "x", "Declined"], "Operator judged the wear reading as normal and kept it in service.", "64%", "Declined by Jordan Diaz"],
    ["system", "08:00", "Shift started, 24 of 24 robots online", "Riverside Campus", ["ok", "check-circle", "Normal"], "Start-of-day self test passed.", "100%", "Not applicable"]
  ];
  var counts = { ai: 0, human: 0 };
  E.forEach(function (e) { if (e[0] === "ai") counts.ai++; if (e[0] === "human") counts.human++; });
  $("[data-sum]").innerHTML = [
    ["Automatic actions", "ai", 14, "All low risk", "sparkles"],
    ["Approved by people", "human", 3, "Transfers and reroutes", "user"],
    ["Declined", "", 1, "Recommendation not taken", "x"],
    ["Undone", "", 0, "No automatic action reversed", "undo"]
  ].map(function (t) {
    return '<div class="card tile"><div class="tile__k">' + I(t[4], "icon--14") + t[0] + '</div><div class="tile__v">' + t[2] + '</div><div class="tile__s">' + t[3] + "</div></div>";
  }).join("");

  var filter = "all", q = "", open = {};
  function render() {
    var rows = E.map(function (e, i) { return { e: e, i: i }; }).filter(function (r) {
      var e = r.e; if (filter !== "all" && e[0] !== filter) return false;
      return !q || (e[2] + " " + e[3]).toLowerCase().indexOf(q) > -1;
    });
    $("[data-count]").textContent = "Latest " + rows.length + " of 21 today";
    $("[data-empty]").hidden = rows.length > 0;
    $("[data-rows]").innerHTML = rows.map(function (r) {
      var e = r.e, w = WHO[e[0]], isOpen = !!open[r.i];
      var main = '<tr class="row" tabindex="0" aria-expanded="' + isOpen + '" data-i="' + r.i + '"><td><time>' + e[1] + '</time></td>' +
        '<td><span class="chip chip--' + w.chip + '">' + I(w.icon, "icon--14") + w.label + "</span></td>" +
        '<td><span class="what">' + esc(e[2]) + "<small>" + esc(e[3]) + "</small></span></td>" +
        '<td><span class="chip chip--' + e[4][0] + '">' + I(e[4][1], "icon--14") + e[4][2] + "</span></td>" +
        '<td><button type="button" aria-label="Show details">' + I("chevron-down", "icon--16 row__chev") + "</button></td></tr>";
      var det = isOpen ? '<tr class="exp"><td colspan="5"><div class="exp__in"><div><p>Why</p><p>' + esc(e[5]) + "</p></div><div><p>Confidence</p><p>" + e[6] + "</p></div><div><p>Reversible</p><p>" + esc(e[7]) + "</p></div></div></td></tr>" : "";
      return main + det;
    }).join("");
  }
  $("[data-rows]").addEventListener("click", function (ev) { var r = ev.target.closest(".row"); if (!r) return; open[r.dataset.i] = !open[r.dataset.i]; render(); });
  $("[data-rows]").addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { var r = ev.target.closest(".row"); if (r) { ev.preventDefault(); open[r.dataset.i] = !open[r.dataset.i]; render(); var n = document.querySelector('.row[data-i="' + r.dataset.i + '"]'); if (n) n.focus(); } } });
  document.querySelectorAll("[data-filter] button").forEach(function (b) {
    b.addEventListener("click", function () {
      filter = b.dataset.f;
      document.querySelectorAll("[data-filter] button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      render();
    });
  });
  $("[data-q]").addEventListener("input", function (e) { q = e.target.value.trim().toLowerCase(); render(); });
  render();
})();

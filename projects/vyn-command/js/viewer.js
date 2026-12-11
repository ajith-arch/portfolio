/* Screen switcher for the 7 VYN Command screens and the Fleet Overview states. */
(function () {
  "use strict";
  var S = [
    { n: "1", label: "Fleet Overview", src: "overview.html", d: "Attention queue first, campus map as context." },
    { n: "2", label: "Incident", src: "incident.html", d: "VYN-04 blocked path. Review, choose, approve." },
    { n: "3", label: "Robot Detail", src: "robot.html", d: "VYN-07 telemetry, battery prediction, history, maintenance." },
    { n: "4", label: "Activity Log", src: "activity.html", d: "Everything automatic and everything approved by people." },
    { n: "5", label: "Orchestration", src: "orchestration.html", d: "Proposals, active missions and manual dispatch." },
    { n: "6", label: "Remote Assist", src: "remote-assist.html", d: "Drive VYN-04 past the barrier with safety limits." },
    { n: "7", label: "Deployment", src: "deployment.html", d: "The depot tablet: choose robots, zone, check and deploy." },
    { sep: true },
    { n: "A", label: "AI unavailable", src: "overview.html?state=degraded", d: "Fleet Overview when AI recommendations are down." },
    { n: "B", label: "Queue clear", src: "overview.html?state=clear", d: "Fleet Overview when nothing needs a decision." },
    { n: "C", label: "Approved", src: "overview.html?state=approved", d: "Fleet Overview after an incident is approved." }
  ];
  var items = S.filter(function (s) { return !s.sep; });
  var frame = document.querySelector("[data-frame]"), tabs = document.querySelector("[data-tabs]");
  var cur = 0;
  tabs.innerHTML = S.map(function (s) {
    if (s.sep) return '<span class="vw__sep" aria-hidden="true"></span>';
    return '<button class="vw__tab" type="button" data-i="' + items.indexOf(s) + '"><i>' + s.n + "</i>" + s.label + "</button>";
  }).join("");
  function show(i, load) {
    cur = (i + items.length) % items.length;
    tabs.querySelectorAll(".vw__tab").forEach(function (b) { b.setAttribute("aria-current", String(+b.dataset.i === cur)); if (+b.dataset.i === cur) b.scrollIntoView({ block: "nearest", inline: "center" }); });
    var s = items[cur];
    document.querySelector("[data-title]").textContent = (isNaN(+s.n) ? "State " + s.n : "Screen " + s.n) + " · " + s.label;
    document.querySelector("[data-desc]").textContent = s.d;
    document.querySelector("[data-open]").setAttribute("href", s.src);
    if (load !== false) frame.setAttribute("src", s.src);
    try { history.replaceState(null, "", "#" + (isNaN(+s.n) ? "state-" + s.n.toLowerCase() : "screen-" + s.n)); } catch (e) {}
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest(".vw__tab"); if (b) show(+b.dataset.i); });
  document.querySelector("[data-prev]").addEventListener("click", function () { show(cur - 1); });
  document.querySelector("[data-next]").addEventListener("click", function () { show(cur + 1); });
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input,select,textarea")) return;
    if (e.key === "[") show(cur - 1); if (e.key === "]") show(cur + 1);
  });
  /* The screens tell the switcher where they are, so the active tab follows in-page links. */
  window.addEventListener("message", function (e) {
    if (!e.data || !e.data.vynPage) return;
    var p = e.data.vynPage;
    for (var i = 0; i < items.length; i++) { if (items[i].src === p) { if (i !== cur) show(i, false); return; } }
  });
  var h = location.hash.replace("#", ""), start = 0;
  items.forEach(function (s, i) { if (h === (isNaN(+s.n) ? "state-" + s.n.toLowerCase() : "screen-" + s.n)) start = i; });
  show(start, start !== 0);
})();

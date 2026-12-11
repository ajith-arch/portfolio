/* VYN Command — Incident workspace. Sample data only. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var OPT = {
    a: { label: "Approve reroute", done: "Reroute approved", sub: "VYN-04 is resuming via Student Union Walkway. New ETA 10:43 AM. The receiver has been told about a short delay.", eta: "10:43 AM",
         impact: ["VYN-04 resumes now on the Student Union Walkway", "ETA moves from 10:41 to 10:43 AM", "Battery ends near 59%, above the 10% reserve", "The receiver sees a short delay with the new ETA"] },
    b: { label: "Approve reroute", done: "Reroute approved", sub: "VYN-04 is resuming via Main Quad North. New ETA 10:44 AM. The receiver has been told about a short delay.", eta: "10:44 AM",
         impact: ["VYN-04 resumes now on Main Quad North", "ETA moves from 10:41 to 10:44 AM", "Battery ends near 57%, above the 10% reserve", "Busier walkway, so the robot may slow down"] },
    c: { label: "Request remote assist", done: "Remote assist requested", sub: "An operator will take over VYN-04 for the last 30 m. The robot stays stopped until they connect.", eta: "10:46 AM",
         impact: ["VYN-04 stays stopped until an operator connects", "ETA is estimated near 10:46 AM", "The operator drives the last 30 m manually", "Control returns to autopilot when the path is clear"] }
  };
  var TL = [
    { t: "10:18", cls: "is-crit", h: "Barrier detected on the walkway", w: "VYN-04 · camera and obstacle sensor" },
    { t: "10:18", h: "Robot stopped safely, 2.1 m short", w: "VYN-04 · automatic" },
    { t: "10:19", h: "Three alternatives evaluated", w: "AI planner · 94% confidence" },
    { t: "10:20", h: "Receiver told about a possible delay", w: "System · low-risk, automatic" },
    { t: "10:24", cls: "is-human", h: "Waiting for your decision", w: "Jordan Diaz · Operations" }
  ];
  var cur = "a", approved = false;

  $("[data-timeline]").innerHTML = TL.map(function (e) {
    return '<li class="' + (e.cls || "") + '"><time>' + e.t + '</time><span><strong>' + e.h + '</strong><span class="who">' + e.w + "</span></span></li>";
  }).join("");

  function render() {
    var o = OPT[cur];
    $("[data-approve-label]").textContent = o.label;
    $("[data-impact]").innerHTML = o.impact.map(function (i) { return "<li>" + i + "</li>"; }).join("");
    document.querySelectorAll(".opt").forEach(function (el) { el.classList.toggle("is-selected", el.dataset.opt === cur); });
    var map = $(".route-map"); map.classList.toggle("is-b", cur === "b"); map.classList.toggle("is-c", cur === "c");
  }
  document.querySelectorAll(".opt input").forEach(function (r) {
    r.addEventListener("change", function () { if (!approved) { cur = r.value; render(); } });
  });

  $("[data-approve]").addEventListener("click", function () {
    var o = OPT[cur]; approved = true;
    $("[data-done-title]").textContent = o.done;
    $("[data-done-sub]").textContent = o.sub;
    $("[data-done]").hidden = false;
    $(".decide").hidden = true; $(".options").setAttribute("disabled", "");
    var chip = $("[data-state-chip]");
    chip.className = "chip chip--ok";
    chip.lastChild.textContent = cur === "c" ? "Remote assist requested" : "Resuming";
    $("[data-eta]").textContent = o.eta;
    $("[data-recv]").textContent = "Delay notice sent, new ETA shown";
    var tl = $("[data-timeline]");
    tl.insertAdjacentHTML("beforeend", '<li class="is-human"><time>10:25</time><span><strong>' + o.done + '</strong><span class="who">Jordan Diaz · logged in activity log</span></span></li>');
    window.VYNToast(o.done);
  });
  $("[data-undo]").addEventListener("click", function () {
    approved = false;
    $("[data-done]").hidden = true; $(".decide").hidden = false; $(".options").removeAttribute("disabled");
    var chip = $("[data-state-chip]"); chip.className = "chip chip--warn"; chip.lastChild.textContent = "Stopped safely · Awaiting decision";
    $("[data-eta]").textContent = "10:41 AM"; $("[data-recv]").textContent = "Slight delay, new ETA shown";
    var tl = $("[data-timeline]"); tl.removeChild(tl.lastChild);
  });

  document.querySelectorAll("[data-toast-msg]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); window.VYNToast(el.dataset.toastMsg); });
  });
  render();
})();

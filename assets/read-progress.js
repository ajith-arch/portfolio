/* Reading progress for case studies: a thin line at the very top plus "N% read".
   Usage: <script src="../../assets/read-progress.js" defer data-host=".case-nav__actions"></script>
   data-host (optional): a selector for the nav element to put the "% read" label in.
   Without a host, the label sits as a small pill at the top right. */
(function () {
  "use strict";
  var s = document.currentScript, hostSel = s && s.getAttribute("data-host");
  var beforeSel = s && s.getAttribute("data-before"), noBar = s && s.hasAttribute("data-no-bar"), inherit = s && s.hasAttribute("data-inherit");
  if (document.getElementById("pct") || document.querySelector(".rp-bar")) return;

  var css = document.createElement("style");
  css.textContent =
    ".rp-bar{position:fixed;top:0;left:0;height:3px;width:0;background:var(--ink,#141517);z-index:2147483000;pointer-events:none}" +
    ".rp-pct{font:500 14px/1 Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#6a6e75;white-space:nowrap;font-variant-numeric:tabular-nums}" +
    ".rp-pct--float{position:fixed;top:10px;right:14px;z-index:2147482999;padding:7px 11px;border-radius:999px;background:rgba(255,255,255,.88);border:1px solid rgba(20,21,23,.1);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font-size:13px}" +
    ".rp-pct--nav{margin-right:18px}" +
    ".rp-pct--inherit{color:inherit;opacity:.75}.rp-wrap{display:flex;align-items:center;gap:16px}" +
    "@media(max-width:560px){.rp-pct--float{top:8px;right:8px;font-size:12px;padding:6px 9px}}";
  document.head.appendChild(css);

  var bar = document.createElement("div"); bar.className = "rp-bar"; bar.setAttribute("aria-hidden", "true");
  var lab = document.createElement("span"); lab.className = "rp-pct"; lab.textContent = "0% read";
  lab.setAttribute("aria-hidden", "true");

  function mount() {
    if (!noBar) document.body.appendChild(bar);
    var host = hostSel && document.querySelector(hostSel);
    var before = beforeSel && document.querySelector(beforeSel);
    if (inherit) lab.classList.add("rp-pct--inherit");
    if (before) {
      var w = document.createElement("span"); w.className = "rp-wrap";
      before.parentNode.insertBefore(w, before); w.appendChild(lab); w.appendChild(before);
    } else if (host) { lab.classList.add("rp-pct--nav"); host.insertBefore(lab, host.firstChild); }
    else { lab.classList.add("rp-pct--float"); document.body.appendChild(lab); }
    update();
  }

  var raf = 0, last = -1;
  function update() {
    raf = 0;
    if (noBar) bar.style.width = "0";
    var d = document.documentElement, max = Math.max(1, d.scrollHeight - window.innerHeight);
    var p = Math.max(0, Math.min(1, (window.pageYOffset || d.scrollTop) / max));
    bar.style.width = (p * 100).toFixed(2) + "%";
    var n = Math.round(p * 100);
    if (n !== last) { lab.textContent = n + "% read"; last = n; }
  }
  function onScroll() { if (!raf) raf = requestAnimationFrame(update); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);

  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();

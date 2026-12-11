/* VYNMap.mount(el, { markers, routes, tags, zoom })
 * markers: [{x,y,kind,label}]  kind: crit|warn|ok|idle   (x,y are % of the image)
 * routes:  [{d, color, dash}]   d uses a 0-100 viewBox
 * tags:    [{x,y,html}]
 * Returns { setRoute(i, show), el }.
 */
(function () {
  "use strict";
  var I = window.VYNIcon;
  var KIND = { crit: "octagon-x", warn: "battery-low", ok: "navigation", idle: "bot", pick: "package" };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  window.VYNMap = {
    mount: function (el, o) {
      o = o || {};
      el.classList.add("vmap");
      var routes = (o.routes || []).map(function (r, i) {
        return '<path data-r="' + i + '" d="' + r.d + '" stroke="' + (r.color || "#1558f0") + '"' + (r.dash ? ' stroke-dasharray="' + r.dash + '"' : "") + (r.opacity ? ' opacity="' + r.opacity + '"' : "") + "/>";
      }).join("");
      var pins = (o.markers || []).map(function (m) {
        var label = m.label ? '<span class="m-pin__label">' + esc(m.label) + "</span>" : "";
        return '<div class="m-pin m-pin--' + m.kind + '" style="left:' + m.x + "%;top:" + m.y + '%"><span class="m-pin__dot">' + I(KIND[m.kind] || "bot") + "</span>" + label + "</div>";
      }).join("");
      var tags = (o.tags || []).map(function (t) { return '<span class="vmap__tag" style="left:' + t.x + "%;top:" + t.y + '%">' + t.html + "</span>"; }).join("");
      el.innerHTML = '<div class="vmap__stage"><img src="assets/campus-map.webp" alt="" width="1420" height="1058" decoding="async" draggable="false"><div class="map__shade"></div>' +
        '<svg class="vmap__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + routes + "</svg>" + tags + pins + "</div>" +
        (o.zoom === false ? "" : '<div class="vmap__ctl"><button type="button" aria-label="Zoom in" data-z="1">' + I("plus", "icon--16") + '</button><button type="button" aria-label="Zoom out" data-z="-1">' + I("minus", "icon--16") + '</button><button type="button" aria-label="Reset view" data-z="0">' + I("maximize", "icon--16") + "</button></div>") +
        '<div class="vmap__scale">Sample map · not to scale</div>';
      var stage = el.querySelector(".vmap__stage");
      var s = 1, x = 0, y = 0;
      function clamp() {
        var w = el.clientWidth, h = el.clientHeight;
        x = Math.min(0, Math.max(w - w * s, x)); y = Math.min(0, Math.max(h - h * s, y));
      }
      function apply() { clamp(); stage.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")"; el.style.setProperty("--inv", (1 / s).toFixed(3)); }
      function zoom(f, cx, cy) {
        var ns = Math.min(3, Math.max(1, s * f)); if (ns === s) return;
        cx = cx == null ? el.clientWidth / 2 : cx; cy = cy == null ? el.clientHeight / 2 : cy;
        x = cx - (cx - x) * (ns / s); y = cy - (cy - y) * (ns / s); s = ns; apply();
      }
      el.querySelectorAll("[data-z]").forEach(function (b) {
        b.addEventListener("click", function (e) { e.stopPropagation(); var z = +b.dataset.z; if (z === 0) { s = 1; x = 0; y = 0; apply(); } else zoom(z > 0 ? 1.4 : 1 / 1.4); });
      });
      var drag = null;
      el.addEventListener("pointerdown", function (e) { if (e.target.closest(".vmap__ctl")) return; drag = { px: e.clientX, py: e.clientY, x: x, y: y }; el.classList.add("is-drag"); el.setPointerCapture(e.pointerId); });
      el.addEventListener("pointermove", function (e) { if (!drag) return; x = drag.x + e.clientX - drag.px; y = drag.y + e.clientY - drag.py; apply(); });
      function end() { drag = null; el.classList.remove("is-drag"); }
      el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
      el.addEventListener("wheel", function (e) { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); var r = el.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
      window.addEventListener("resize", apply);
      return {
        el: el,
        setRoute: function (i, show) { var p = el.querySelector('[data-r="' + i + '"]'); if (p) p.style.display = show ? "" : "none"; }
      };
    }
  };
})();

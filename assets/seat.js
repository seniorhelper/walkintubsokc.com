(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  var group = document.querySelector(".seatbtns"), body = $("s-body");
  if (!group || !body) { return; }
  /* head, shoulder, hip, knee, ankle, block height, label y */
  var S = { floor: [88,122, 92,150, 106,204, 184,200, 266,210, 0], seat: [110,66, 108,92, 115,152, 190,152, 196,210, 57] };
  var cur = S.seat.slice(), raf = 0;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function r(n) { return Math.round(n * 10) / 10; }
  function draw(p) {
    var hx = p[4], hy = p[5], kx = p[6], ky = p[7], ax = p[8], ay = p[9];
    $("s-head").setAttribute("cx", r(p[0])); $("s-head").setAttribute("cy", r(p[1]));
    body.setAttribute("d", "M" + [r(p[2]), r(p[3])] + "L" + [r(hx), r(hy)] + "L" + [r(kx), r(ky)] + "L" + [r(ax), r(ay)]);
    var a1 = Math.atan2(hy - ky, hx - kx), a2 = Math.atan2(ay - ky, ax - kx), turn = (a2 - a1 + 2 * Math.PI) % (2 * Math.PI);
    $("s-arc").setAttribute("d", "M" + [r(kx + 22 * Math.cos(a1)), r(ky + 22 * Math.sin(a1))] + "A22 22 0 0 " + (turn < Math.PI ? 1 : 0) + " " + [r(kx + 22 * Math.cos(a2)), r(ky + 22 * Math.sin(a2))]);
    var top = Math.min(hy + 8, 214);
    $("s-dim").setAttribute("d", "M62 " + r(top) + "V217M55 " + r(top) + "H69M55 217H69");
    $("s-block").setAttribute("height", r(Math.max(p[10], 0))); $("s-block").setAttribute("y", r(217 - p[10]));
  }
  function set(name, animate) {
    var from = cur.slice(), to = S[name], t0 = null;
    cancelAnimationFrame(raf);
    Array.prototype.forEach.call(group.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-seat") === name)); });
    var seat = name === "seat";
    $("s-lab").textContent = seat ? "Chair-height seat" : "Tub floor";
    $("s-knee").textContent = seat ? "Knees bent" : "Legs out flat";
    $("s-ghost").style.display = "none";
    $("s-arc").style.display = $("s-dim").style.display = seat ? "" : "none";
    $("s-cap").textContent = seat ? "Illustration. On a walk-in tub seat, your hips stay up and your knees bend as on a chair." : "Illustration. In a regular tub, you lower yourself to the floor and get back up from there.";
    function step(now) {
      if (t0 === null) { t0 = now; }
      var k = animate && !still ? Math.min((now - t0) / 1100, 1) : 1, m = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      cur = from.map(function (v, i) { return v + (to[i] - v) * m; });
      draw(cur);
      if (k < 1) { raf = requestAnimationFrame(step); }
    }
    raf = requestAnimationFrame(step);
  }
  var touched = false;
  group.hidden = false;
  group.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { touched = true; set(b.getAttribute("data-seat"), true); }
  });
  if (!still) {
    set("floor", false);
    setTimeout(function () { if (!touched) { set("seat", true); } }, 1600);
  } else { $("s-ghost").style.display = ""; }
})();

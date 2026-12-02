(function () {
  "use strict";

  var GITHUB_USER = "ahmedgardi3119-cloud";
  var EMAIL = "ahmedgardi.3119@gmail.com";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ================= Scroll progress (0..1) ================= */
  var progress = 0, targetP = 0;
  function readScroll() {
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetP = Math.min(1, Math.max(0, (window.scrollY || 0) / max));
  }

  /* ================= 3D ocean mesh: camera dives as you scroll ================= */
  var cv = $("#sea");
  var ctx = cv && cv.getContext && cv.getContext("2d");
  var W = 0, H = 0, mx = 0, my = 0, smx = 0, smy = 0;
  var COLS = 52, ROWS = 36, GAP = 0.95;
  var pxs = new Float32Array((COLS + 1) * (ROWS + 1));
  var pys = new Float32Array((COLS + 1) * (ROWS + 1));
  var ok = new Uint8Array((COLS + 1) * (ROWS + 1));

  function resize() {
    if (!cv) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function wave(x, z, t) {
    return 0.62 * Math.sin(x * 0.5 + t * 0.9) + 0.42 * Math.sin(z * 0.62 - t * 0.75) + 0.24 * Math.sin((x + z) * 0.85 + t * 1.25);
  }

  function draw(t) {
    if (!ctx) return;
    var p = progress;
    var pitch = lerp(0.2, 1.05, p) + smy * 0.05;
    var yaw = smx * 0.14 + lerp(-0.1, 0.18, p);
    var camH = lerp(2.5, 6.2, p);
    var f = H * 0.95, cx = W * 0.5, cy = H * lerp(0.46, 0.34, p);
    var sp = Math.sin(pitch), cp = Math.cos(pitch), sy = Math.sin(yaw), cyaw = Math.cos(yaw);
    var i, j, k = 0;

    /* background: deepens with scroll */
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgb(" + Math.round(lerp(7, 3, p)) + "," + Math.round(lerp(40, 14, p)) + "," + Math.round(lerp(72, 30, p)) + ")");
    g.addColorStop(1, "rgb(3,10,22)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    for (j = 0; j <= ROWS; j++) {
      for (i = 0; i <= COLS; i++, k++) {
        var x = (i - COLS / 2) * GAP, z = 1.5 + j * GAP;
        var xr = x * cyaw - z * sy, zr = x * sy + z * cyaw + 0;
        var y = wave(x, z, t) - camH;
        var y2 = y * cp + zr * sp, z2 = -y * sp + zr * cp;
        if (z2 < 0.4) { ok[k] = 0; continue; }
        ok[k] = 1; pxs[k] = cx + xr * f / z2; pys[k] = cy - y2 * f / z2;
      }
    }

    var r = Math.round(lerp(56, 30, p)), gg = Math.round(lerp(189, 120, p)), b = Math.round(lerp(248, 220, p));
    var base = lerp(0.62, 0.3, p);
    ctx.lineWidth = 1;
    /* rows (fade with distance) */
    for (j = 0; j <= ROWS; j++) {
      var a = base * Math.pow(1 - j / (ROWS + 1), 1.6);
      ctx.strokeStyle = "rgba(" + r + "," + gg + "," + b + "," + a.toFixed(3) + ")";
      ctx.beginPath();
      var started = false;
      for (i = 0; i <= COLS; i++) {
        k = j * (COLS + 1) + i;
        if (!ok[k]) { started = false; continue; }
        if (!started) { ctx.moveTo(pxs[k], pys[k]); started = true; } else ctx.lineTo(pxs[k], pys[k]);
      }
      ctx.stroke();
    }
    /* columns */
    ctx.strokeStyle = "rgba(" + r + "," + gg + "," + b + "," + (base * 0.3).toFixed(3) + ")";
    ctx.beginPath();
    for (i = 0; i <= COLS; i += 2) {
      started = false;
      for (j = 0; j <= ROWS; j++) {
        k = j * (COLS + 1) + i;
        if (!ok[k]) { started = false; continue; }
        if (!started) { ctx.moveTo(pxs[k], pys[k]); started = true; } else ctx.lineTo(pxs[k], pys[k]);
      }
    }
    ctx.stroke();

    /* soft horizon haze */
    var hz = ctx.createLinearGradient(0, 0, 0, H * 0.55);
    hz.addColorStop(0, "rgba(3,10,22,0)");
    hz.addColorStop(1, "rgba(3,10,22,0)");
    ctx.fillStyle = hz; ctx.fillRect(0, 0, W, H * 0.55);
  }

  var t0 = performance.now();
  function loop(now) {
    progress += (targetP - progress) * 0.08;
    smx += (mx - smx) * 0.06; smy += (my - smy) * 0.06;
    draw((now - t0) / 1000);
    requestAnimationFrame(loop);
  }
  resize();
  window.addEventListener("resize", function () { resize(); if (reduce) draw(2); });
  if (cv && ctx) {
    if (reduce) { progress = targetP; draw(2); }
    else requestAnimationFrame(loop);
  }

  /* ================= Scroll: nav, progress bar, active link ================= */
  var nav = $("#nav"), bar = $("#progress");
  var links = $$(".nav nav a");
  var sections = links.map(function (a) { return $(a.getAttribute("href")); });
  var ticking = false;
  function onScroll() {
    ticking = false;
    readScroll();
    if (reduce) { progress = targetP; draw(2); }
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle("solid", y > 30);
    if (bar) bar.style.transform = "scaleX(" + targetP.toFixed(4) + ")";
    var cur = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ================= Scroll reveal ================= */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add("in"); });
  }

  /* ================= Pointer: hero rig + project tilt ================= */
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && !reduce) {
    window.addEventListener("pointermove", function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    var rig = $("#rig"), scene = $("#scene");
    if (rig && scene) {
      scene.addEventListener("pointermove", function (e) {
        var r = scene.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        rig.style.setProperty("--ry", (-16 + px * 22).toFixed(1) + "deg");
        rig.style.setProperty("--rx", (8 - py * 16).toFixed(1) + "deg");
      });
      scene.addEventListener("pointerleave", function () {
        rig.style.setProperty("--ry", "-16deg"); rig.style.setProperty("--rx", "8deg");
      });
    }

    $$(".tilt").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--try", (px * 16).toFixed(1) + "deg");
        el.style.setProperty("--trx", (-py * 14).toFixed(1) + "deg");
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--try", "0deg"); el.style.setProperty("--trx", "0deg");
      });
    });
  }

  /* ================= Live GitHub details (fails quietly) ================= */
  function ago(iso) {
    var d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
    if (isNaN(d) || d < 0) return "";
    if (d === 0) return "today";
    if (d === 1) return "yesterday";
    if (d < 30) return d + " days ago";
    var m = Math.floor(d / 30);
    return m === 1 ? "1 month ago" : m + " months ago";
  }
  if (window.fetch) {
    fetch("https://api.github.com/users/" + GITHUB_USER + "/repos?per_page=100")
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (repos) {
        if (!Array.isArray(repos)) return;
        repos.forEach(function (r) {
          var box = document.getElementById("live-" + r.name);
          if (!box) return;
          var bits = [];
          var when = ago(r.pushed_at);
          if (when) bits.push("Last updated " + when);
          if (r.language) bits.push(r.language);
          box.textContent = bits.join("  ·  ");
        });
        var note = $("#ghNote");
        if (note) note.textContent = "Three projects, each built end to end. " + repos.length + " public repositories on GitHub.";
      })
      .catch(function () {});
  }

  /* ================= Contact ================= */
  var copyBtn = $("#copyBtn"), copied = $("#copied");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      function done(ok2) {
        if (!copied) return;
        copied.textContent = ok2 ? "Copied" : "Select the address and copy it";
        setTimeout(function () { copied.textContent = ""; }, 2400);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(function () { done(true); }, function () { done(false); });
      } else {
        var range = document.createRange();
        range.selectNodeContents($("#mailLink"));
        var sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(range);
        done(false);
      }
    });
  }

  var form = $("#mailForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#fName"), msg = $("#fMsg"), note = $("#formNote");
      var valid = true;
      [name, msg].forEach(function (f) {
        var bad = !f.value.trim();
        f.classList.toggle("invalid", bad);
        if (bad) valid = false;
      });
      if (!valid) { note.textContent = "Please fill in your name and a message."; return; }
      var subject = "Portfolio message from " + name.value.trim();
      var body = msg.value.trim() + "\n\n" + name.value.trim();
      note.textContent = "Opening your email app. If nothing opens, write to " + EMAIL + ".";
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }
})();

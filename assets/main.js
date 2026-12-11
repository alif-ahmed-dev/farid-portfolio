/* Farid Hossain — Portfolio motion layer
   Lenis smooth scroll + GSAP/ScrollTrigger + Three.js hero sculpture.
   Everything degrades: no JS / no WebGL still leaves a complete page. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* ---------- preloader ---------- */
  var pre = document.getElementById("preloader");
  function killPreloader() {
    if (!pre || pre.classList.contains("done")) return;
    window.__fhLift = performance.now();
    pre.classList.add("done");
    setTimeout(function () { pre.remove(); }, 1000);
    heroIntro();
  }
  if (pre && document.documentElement.classList.contains("arriving")) {
    pre.remove(); pre = null; requestAnimationFrame(heroIntro);
  } else if (pre && !reduced) {
    var count = pre.querySelector(".count");
    var bar = pre.querySelector(".bar i");
    var n = { v: 0 };
    if (window.gsap) {
      gsap.to(n, {
        v: 100, duration: 1.15, ease: "power2.inOut",
        onUpdate: function () {
          count.textContent = Math.round(n.v);
          bar.style.transform = "scaleX(" + n.v / 100 + ")";
        },
        onComplete: function () {
          var waitStart = performance.now();
          (function waitGL() {
            if (window.__fhGLReady || performance.now() - waitStart > 1600) killPreloader();
            else setTimeout(waitGL, 60);
          })();
        }
      });
    } else { killPreloader(); }
    setTimeout(killPreloader, 2600); /* hard safety */
  } else if (pre) { pre.remove(); }

  /* ---------- Lenis + GSAP ---------- */
  var lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on("scroll", ScrollTrigger.update);
  }

  /* ---------- letters: split for stagger + per-letter outline fill ----------
     Walks text nodes so nested .outline wrappers survive (Experi|ence).
     Outline letters get .och: hover fills solid black, leave -> outline. */
  function splitLetters(el, inOutline) {
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split("").forEach(function (ch) {
          var s2 = document.createElement("span");
          s2.className = inOutline ? "ch och" : "ch";
          s2.setAttribute("aria-hidden", "true");
          s2.textContent = ch === " " ? "\u00A0" : ch;
          frag.appendChild(s2);
        });
        el.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        splitLetters(node, inOutline || node.classList.contains("outline"));
      }
    });
  }
  if (!reduced) {
    document.querySelectorAll(".hero h1 .line > span, .page-hero h1 .line > span").forEach(function (el) {
      el.setAttribute("aria-label", el.textContent);
      splitLetters(el, el.classList.contains("outline"));
    });
    document.querySelectorAll(".foot-name").forEach(function (el) { splitLetters(el, true); });
    document.querySelectorAll(".marquee-track em").forEach(function (el) { splitLetters(el, true); });
    /* touch: tap an outline letter -> fills briefly, then back to outline */
    document.addEventListener("pointerdown", function (e) {
      var t = e.target.closest ? e.target.closest(".och") : null;
      if (!t || e.pointerType === "mouse") return;
      t.classList.add("filled");
      setTimeout(function () { t.classList.remove("filled"); }, 750);
    }, { passive: true });
  }

  /* ---------- hero intro: line masks rise ---------- */
  var introDone = false;
  function heroIntro() {
    if (introDone) return; introDone = true;
    var lines = document.querySelectorAll(".hero h1 .line > span, .page-hero h1 .line > span");
    if (!lines.length) return;
    if (window.gsap && !reduced) {
      var chars = document.querySelectorAll(".hero h1 .ch, .page-hero h1 .ch");
      gsap.fromTo(chars.length ? chars : lines, { yPercent: 118, rotate: 4 }, {
        yPercent: 0, rotate: 0, duration: 1.15, ease: "power4.out",
        stagger: 0.045, delay: 0.15, clearProps: "transform"
      });
      gsap.fromTo(".hero-meta, .hero-sub, .breadcrumb, .page-intro",
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.55 });
    }
  }
  if (!pre) heroIntro();

  /* ---------- scroll reveals ---------- */
  if (window.gsap && window.ScrollTrigger && !reduced) {
    gsap.utils.toArray("[data-reveal]").forEach(function (el) {
      gsap.fromTo(el, { opacity: 0, y: 44 }, {
        opacity: 1, y: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });
    /* staggered row groups */
    gsap.utils.toArray("[data-reveal-group]").forEach(function (group) {
      gsap.fromTo(group.children, { opacity: 0, y: 36 }, {
        opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08,
        scrollTrigger: { trigger: group, start: "top 86%" }
      });
    });
    /* parallax monogram + footer name drift */
    gsap.utils.toArray("[data-parallax]").forEach(function (el) {
      gsap.to(el, {
        yPercent: parseFloat(el.getAttribute("data-parallax")) || -12,
        ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
    /* section head rules draw in, labels slide */
    gsap.utils.toArray(".sec-head").forEach(function (el) {
      gsap.fromTo(el, { "--rule": 0 }, {
        "--rule": 1, duration: 1.2, ease: "power3.inOut",
        scrollTrigger: { trigger: el, start: "top 90%" }
      });
      gsap.fromTo(el.children, { opacity: 0, x: -18 }, {
        opacity: 1, x: 0, duration: 0.8, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 90%" }
      });
    });
    /* hero type parallax drift as portrait scatters */
    var heroH1 = document.querySelector(".hero h1");
    if (heroH1) gsap.to(heroH1, {
      yPercent: -14, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    /* counters */
    gsap.utils.toArray("[data-count]").forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      var obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: "top 88%", once: true,
        onEnter: function () {
          gsap.to(obj, {
            v: target, duration: 1.6, ease: "power3.out",
            onUpdate: function () { el.textContent = Math.round(obj.v) + suffix; }
          });
        }
      });
    });
  }

  /* ---------- marquee ---------- */
  var track = document.querySelector(".marquee-track");
  var marqueeTween = null;
  if (track && window.gsap && !reduced) {
    track.innerHTML += track.innerHTML; /* duplicate for loop */
    marqueeTween = gsap.to(track, { xPercent: -50, duration: 28.8, ease: "none", repeat: -1 });
    /* scroll velocity whips the marquee; direction flips it */
    var lastY = window.scrollY, mVel = 0;
    (function mLoop() {
      var y = window.scrollY;
      mVel += ((y - lastY) - mVel) * 0.12;
      lastY = y;
      var ts = 1 + Math.min(Math.abs(mVel) * 0.09, 5);
      marqueeTween.timeScale(mVel < -0.6 ? -ts : ts);
      requestAnimationFrame(mLoop);
    })();
  }

  /* ---------- custom cursor + magnetic ---------- */
  var cursor = document.getElementById("cursor");
  if (cursor && fine && !reduced) {
    var cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY; cursor.style.opacity = "1";
    }, { passive: true });
    (function loop() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cursor.style.transform = "translate(" + (cx) + "px," + (cy) + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("a, button").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cursor.classList.add("grow"); });
      el.addEventListener("mouseleave", function () { cursor.classList.remove("grow"); });
    });
    document.querySelectorAll(".work-row").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cursor.classList.add("view"); });
      el.addEventListener("mouseleave", function () { cursor.classList.remove("view"); });
    });
    document.querySelectorAll("nav.main a, .logo").forEach(function (el) {
      el.setAttribute("data-magnetic", "");
    });
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        if (window.gsap) gsap.to(el, { x: x * 0.28, y: y * 0.28, duration: 0.4, ease: "power3.out" });
        else el.style.transform = "translate(" + x * 0.28 + "px," + y * 0.28 + "px)";
      });
      el.addEventListener("mouseleave", function () {
        if (window.gsap) gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.35)" });
        else el.style.transform = "";
      });
    });
  }

  /* touch parity for magnetic elements: press pulls/scales, release springs */
  if (!fine && !reduced) {
    document.querySelectorAll("nav.main a, .logo, .btn").forEach(function (el) {
      el.addEventListener("touchstart", function () {
        if (window.gsap) gsap.to(el, { scale: 0.94, duration: 0.18, ease: "power3.out" });
      }, { passive: true });
      el.addEventListener("touchend", function () {
        if (window.gsap) gsap.to(el, { scale: 1, duration: 0.7, ease: "elastic.out(1,0.35)" });
      }, { passive: true });
    });
  }

  /* ---------- work list floating preview ---------- */
  var preview = document.getElementById("work-preview");
  if (preview && !reduced) {
    var px = 0, py = 0, ptx = 0, pty = 0, pvOn = false;
    window.addEventListener("mousemove", function (e) { ptx = e.clientX; pty = e.clientY; }, { passive: true });
    (function ploop() {
      var vx = ptx - px;
      px += vx * 0.11; py += (pty - py) * 0.11;
      preview.style.left = px + "px"; preview.style.top = py + "px";
      if (pvOn) {
        var tilt = Math.max(-9, Math.min(9, -3 + vx * 0.045));
        preview.style.transform = "translate(-50%,-55%) rotate(" + tilt + "deg) scale(1.045)";
      } else preview.style.transform = "";
      requestAnimationFrame(ploop);
    })();
    document.querySelectorAll(".work-row[data-pv]").forEach(function (row) {
      /* touch parity: press-and-hold a row shows its preview panel */
      row.addEventListener("touchstart", function (e) {
        var t = e.touches[0];
        ptx = t.clientX; pty = t.clientY - 90;
        preview.querySelectorAll(".pv").forEach(function (p) { p.classList.remove("on"); });
        var target = preview.querySelector('[data-pv-panel="' + row.getAttribute("data-pv") + '"]');
        if (target) target.classList.add("on");
        preview.classList.add("on"); pvOn = true;
      }, { passive: true });
      row.addEventListener("touchend", function () {
        setTimeout(function () { preview.classList.remove("on"); pvOn = false; }, 450);
      }, { passive: true });
      row.addEventListener("mouseenter", function () {
        preview.querySelectorAll(".pv").forEach(function (p) { p.classList.remove("on"); });
        var target = preview.querySelector('[data-pv-panel="' + row.getAttribute("data-pv") + '"]');
        if (target) target.classList.add("on");
        preview.classList.add("on"); pvOn = true;
      });
      row.addEventListener("mouseleave", function () {
        preview.classList.remove("on"); pvOn = false;
      });
    });
  }

  /* ---------- page transitions: ink curtain, zero blink/jolt ----------
     Departure: curtain rises from bottom, page swaps only while fully
     covered. Arrival: inline head script set html.arriving (black cover
     painted before first frame + preloader skipped), curtain starts
     covering and exits upward — content never flashes. */
  if (!reduced) {
    var arriving = document.documentElement.classList.contains("arriving");
    try { sessionStorage.removeItem("fh-nav"); } catch (err) {}
    var curtain = document.createElement("div");
    curtain.id = "curtain";
    curtain.setAttribute("aria-hidden", "true");
    document.body.appendChild(curtain);
    if (window.gsap) {
      gsap.set(curtain, { scaleY: arriving ? 1 : 0, transformOrigin: "top" });
      if (arriving) {
        var lift = function () {
          document.documentElement.classList.remove("arriving");
          gsap.to(curtain, { scaleY: 0, duration: 0.8, ease: "power3.inOut" });
        };
        if (document.fonts && document.fonts.ready) {
          Promise.race([document.fonts.ready,
            new Promise(function (r) { setTimeout(r, 350); })]).then(lift);
        } else { requestAnimationFrame(lift); }
      }
    } else {
      document.documentElement.classList.remove("arriving");
      curtain.style.display = "none";
    }
    /* bfcache restore: never come back covered */
    window.addEventListener("pageshow", function (e) {
      if (e.persisted && window.gsap) gsap.set(curtain, { scaleY: 0 });
    });
    /* prefetch internal pages on hover so swap is instant under curtain */
    document.addEventListener("mouseover", function (e) {
      var a = e.target.closest ? e.target.closest("a") : null;
      if (!a || a.dataset.prefetched) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#") return;
      var u; try { u = new URL(href, window.location.href); } catch (err) { return; }
      if (u.origin !== window.location.origin) return;
      a.dataset.prefetched = "1";
      var l = document.createElement("link");
      l.rel = "prefetch"; l.href = u.href;
      document.head.appendChild(l);
    }, { passive: true });
    var navigating = false;
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a") : null;
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || a.target === "_blank") return;
      var url;
      try { url = new URL(href, window.location.href); } catch (err) { return; }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      e.preventDefault();
      if (navigating) return;
      navigating = true;
      if (lenis) lenis.stop();
      try { sessionStorage.setItem("fh-nav", "1"); } catch (err) {}
      if (window.gsap) {
        var went = false;
        var go = function () { if (!went) { went = true; window.location.href = url.href; } };
        gsap.fromTo(curtain, { scaleY: 0, transformOrigin: "bottom" },
          { scaleY: 1, duration: 0.65, ease: "power3.inOut", onComplete: go });
        setTimeout(go, 1100); /* safety: never sit covered */
      } else { window.location.href = url.href; }
    });
  }

  document.querySelectorAll("[data-top]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  /* ---------- mobile menu ---------- */
  var burger = document.querySelector(".burger");
  var menu = document.querySelector(".mobile-menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      if (lenis) { open ? lenis.stop() : lenis.start(); }
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("open");
        if (lenis) lenis.start();
      });
    });
  }

  /* ---------- local time (New York) ---------- */
  var clock = document.querySelector("[data-clock]");
  if (clock) {
    var fmt = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false, timeZone: "America/New_York"
    });
    var tick = function () { clock.textContent = fmt.format(new Date()) + " ET"; };
    tick(); setInterval(tick, 1000);
  }
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Three.js particle portrait ----------
     Farid's own portrait sampled into a monochrome point cloud
     (assets/portrait-data.js). Dark points on light gray, z-depth
     from brightness, mouse repel + scroll scatter. Falls back to
     the monochrome photo if WebGL is unavailable. */
  /* About page photo: tap toggles color (hover handled in CSS) */
  document.querySelectorAll(".about-photo").forEach(function (fig) {
    fig.addEventListener("touchstart", function () { fig.classList.add("color-on"); }, { passive: true });
    fig.addEventListener("touchend", function () { fig.classList.remove("color-on"); }, { passive: true });
    fig.addEventListener("touchcancel", function () { fig.classList.remove("color-on"); }, { passive: true });
  });
  var canvas = document.getElementById("gl");
  function glFallback() {
    document.body.classList.add("no-gl");
    if (canvas) canvas.remove();
  }
  if (canvas && window.THREE && window.FARID_POINTS && !reduced) {
    var startGL = function () { try { initGL(canvas); } catch (e) { glFallback(); } };
    if (window.requestIdleCallback) requestIdleCallback(startGL, { timeout: 900 });
    else setTimeout(startGL, 60);
  } else if (canvas) {
    glFallback();
  }

  function initGL(cv) {
    document.body.classList.add("gl-on");
    var renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: "high-performance" });
    /* v24: explicit transparent clear — renderer.clear() on a canvas
       that has never rendered (reload restored at page bottom, portrait
       offscreen) painted opaque black over the whole page */
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    /* Decode a portrait data set: x, y, shade, seed per point.
       Two target states: A = hero portrait, B = second portrait that the
       particles gather into further down the page (About slot). If B data
       is absent, B mirrors A so the system still runs. */
    function decode(b64, aspect, grid) {
      /* v13 exact format: 1-bit grid mask + RGB888 per kept cell.
         Positions are implicit cell centres (zero jitter); shade is
         derived from true luminance, seed from a deterministic hash —
         so 800k-1.2M points stay ~3 B/pt on the wire. */
      var raw = atob(b64);
      var gw = grid[0], gh = grid[1];
      var maskBytes = Math.ceil(gw * gh / 8);
      var count = (raw.length - maskBytes) / 3;
      var W = 4.6, H = W / aspect;
      var pos = new Float32Array(count * 3);
      var shade = new Float32Array(count);
      var seed = new Float32Array(count);
      var color = new Float32Array(count * 3);
      var orderKey = new Float32Array(count);
      var cellOf = new Int32Array(count);
      var gridIdx = new Int32Array(gw * gh).fill(-1);
      var n = 0;
      for (var cell = 0; cell < gw * gh; cell++) {
        var byte = raw.charCodeAt(cell >> 3);
        if (!byte) { cell += 7 - (cell & 7); continue; } /* skip empty runs */
        if (!(byte & (128 >> (cell & 7)))) continue;
        var gx = cell % gw, gy = (cell / gw) | 0;
        var o = maskBytes + n * 3;
        var r = raw.charCodeAt(o) / 255;
        var g = raw.charCodeAt(o + 1) / 255;
        var b = raw.charCodeAt(o + 2) / 255;
        var lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        var sh = 1 - lum; /* raw darkness; faithful ramp lives in shader */
        pos[n * 3] = ((gx + 0.5) / gw - 0.5) * W;
        pos[n * 3 + 1] = (0.5 - (gy + 0.5) / gh) * H;
        pos[n * 3 + 2] = (sh - 0.45) * 0.015; /* depth whisper, no xy shift */
        shade[n] = sh;
        /* 2D cell hash, NOT sequential n: sequential seeds made adjacent
           rows correlate into the striped bottom-fade fringe */
        var hh = (gx * 374761393 + gy * 668265263) >>> 0;
        hh = ((hh ^ (hh >> 13)) * 1274126177) >>> 0;
        seed[n] = ((hh ^ (hh >> 16)) >>> 8) / 16777216;
        color[n * 3] = r; color[n * 3 + 1] = g; color[n * 3 + 2] = b;
        /* v15: hash order only — Bayer lattice prefixes printed a visible
           halftone dot grid on the rest portrait */
        orderKey[n] = seed[n];
        cellOf[n] = cell;
        gridIdx[cell] = n;
        n++;
      }
      /* 2x2 block-averaged colour: when drawn density < grid density,
         each point must carry its footprint average, not a point sample */
      var colorMip = new Float32Array(count * 3);
      for (var q = 0; q < count; q++) {
        var cell2 = cellOf[q], gx2 = cell2 % gw;
        var sr = color[q * 3], sg = color[q * 3 + 1], sb = color[q * 3 + 2], sn = 1;
        var nb = [cell2 + 1, cell2 + gw, cell2 + gw + 1];
        for (var k = 0; k < 3; k++) {
          if (k !== 1 && gx2 === gw - 1) continue;
          var ni = nb[k] < gw * gh ? gridIdx[nb[k]] : -1;
          if (ni >= 0) { sr += color[ni * 3]; sg += color[ni * 3 + 1]; sb += color[ni * 3 + 2]; sn++; }
        }
        colorMip[q * 3] = sr / sn; colorMip[q * 3 + 1] = sg / sn; colorMip[q * 3 + 2] = sb / sn;
      }
      return { pos: pos, shade: shade, seed: seed, color: color, colorMip: colorMip,
               orderKey: orderKey, count: count, W: W, H: H, gw: gw, gh: gh };
    }
    var aspectA = window.FARID_POINTS_ASPECT || 1;
    var A = decode(window.FARID_POINTS, aspectA, window.FARID_POINTS_GRID);
    var aspectB = window.FARID_POINTS_B_ASPECT || aspectA;
    var B = window.FARID_POINTS_B
      ? decode(window.FARID_POINTS_B, aspectB, window.FARID_POINTS_B_GRID)
      : A;
    /* v14 exact tiling: the grid holds MORE samples than the screen has
       pixels in the portrait box, so drawing all of them with a minimum
       point size overlapped 3-4x and mushed detail/fringe. Instead the
       geometry is hash-ordered and each frame draws only ~one point per
       device pixel of subject area (drawRange), point size = spacing.
       Geometry cap stays smooth on every device. */
    var fullCount = Math.max(A.count, B.count);
    var cores = navigator.hardwareConcurrency || 4;
    var mem = navigator.deviceMemory || 8;
    var conn = navigator.connection || {};
    var saveData = !!conn.saveData || /2g/.test(conn.effectiveType || "");
    /* capability tiers: invisible quality scaling, same look/feel */
    /* v20: denser caps — scroll journey draws far more particles;
       the fps watchdog still protects weak GPUs invisibly */
    var tier = "ultra", cap = 1320000, tierDPR = 2;
    if (!fine || window.innerWidth < 1280 || cores <= 6 || mem <= 4) { tier = "high"; cap = 980000; tierDPR = 1.75; }
    if (window.innerWidth < 820 || cores <= 4 || mem <= 3) { tier = "balanced"; cap = 700000; tierDPR = 1.5; }
    if (window.innerWidth < 480 || cores <= 2 || mem <= 2 || saveData) { tier = "lite"; cap = 460000; tierDPR = 1.25; }
    var tierScale = 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tierDPR));
    var count = Math.min(fullCount, cap);
    /* Hash-ordered selection: lowest-hash points first, so ANY prefix
       (drawRange) is a uniform-density subset of the whole portrait.
       Duplicates (when want > set.count) go last, never drawn at rest. */
    function pick(set, want) {
      var keys = set.orderKey;
      var order = new Array(set.count);
      for (var q2 = 0; q2 < set.count; q2++) order[q2] = q2;
      order.sort(function (a, b) { return keys[a] - keys[b]; });
      var idx = new Int32Array(want);
      var uniq = Math.min(want, set.count);
      for (var q3 = 0; q3 < uniq; q3++) idx[q3] = order[q3];
      for (var q4 = uniq; q4 < want; q4++) idx[q4] = order[q4 % set.count];
      return idx;
    }
    var pickA = pick(A, count), pickB = pick(B, count);
    var posA = new Float32Array(count * 3);
    var shadeA = new Float32Array(count);
    var seedA = new Float32Array(count);
    var colorA = new Float32Array(count * 3);
    for (var i2 = 0; i2 < count; i2++) {
      var ai = pickA[i2];
      posA[i2 * 3] = A.pos[ai * 3];
      posA[i2 * 3 + 1] = A.pos[ai * 3 + 1];
      posA[i2 * 3 + 2] = A.pos[ai * 3 + 2];
      shadeA[i2] = A.shade[ai];
      seedA[i2] = A.seed[ai];
      colorA[i2 * 3] = A.color[ai * 3];
      colorA[i2 * 3 + 1] = A.color[ai * 3 + 1];
      colorA[i2 * 3 + 2] = A.color[ai * 3 + 2];
    }
    var colorMipA = new Float32Array(count * 3);
    for (var i3 = 0; i3 < count; i3++) {
      var ai3 = pickA[i3];
      colorMipA[i3 * 3] = A.colorMip[ai3 * 3];
      colorMipA[i3 * 3 + 1] = A.colorMip[ai3 * 3 + 1];
      colorMipA[i3 * 3 + 2] = A.colorMip[ai3 * 3 + 2];
    }
    var posB = new Float32Array(count * 3);
    var shadeB = new Float32Array(count);
    var colorBv = new Float32Array(count * 3);
    var colorMipB = new Float32Array(count * 3);
    /* Fit B inside A's box (aspects differ) and stride-sample B evenly
       over the whole portrait — sequential sampling would truncate it. */
    var fitB = Math.min(A.W / B.W, A.H / B.H);
    for (var j = 0; j < count; j++) {
      var bj = pickB[j];
      posB[j * 3] = B.pos[bj * 3] * fitB;
      posB[j * 3 + 1] = B.pos[bj * 3 + 1] * fitB;
      posB[j * 3 + 2] = B.pos[bj * 3 + 2];
      shadeB[j] = B.shade[bj];
      colorBv[j * 3] = B.color[bj * 3];
      colorBv[j * 3 + 1] = B.color[bj * 3 + 1];
      colorBv[j * 3 + 2] = B.color[bj * 3 + 2];
      colorMipB[j * 3] = B.colorMip[bj * 3];
      colorMipB[j * 3 + 1] = B.colorMip[bj * 3 + 1];
      colorMipB[j * 3 + 2] = B.colorMip[bj * 3 + 2];
    }
    /* FH monogram intro positions: sample the logo rects (viewBox
       40 37 160 166) area-weighted, mapped into the portrait box */
    var posIntro = new Float32Array(count * 3);
    var FH_RECTS = [[48,45,18,150],[48,45,60,18],[48,111,72,18],
                    [120,45,18,150],[174,45,18,150],[120,111,72,18]];
    var fhAreas = FH_RECTS.map(function (r) { return r[2] * r[3]; });
    var fhTotal = fhAreas.reduce(function (a, b) { return a + b; }, 0);
    var fhRng = 0x9E3779B9 | 0;
    for (var fi = 0; fi < count; fi++) {
      /* v21: mulberry32 stream — sequential multiplicative hashes
         put FH points on a lattice whose gaps striped the thin
         horizontal bars; a real RNG stream fills every bar evenly
         for any drawn prefix */
      fhRng = fhRng + 0x6D2B79F5 | 0;
      var rt = Math.imul(fhRng ^ fhRng >>> 15, 1 | fhRng);
      rt = rt + Math.imul(rt ^ rt >>> 7, 61 | rt) ^ rt;
      var h1 = ((rt ^ rt >>> 14) >>> 0) / 4294967296;
      fhRng = fhRng + 0x6D2B79F5 | 0;
      rt = Math.imul(fhRng ^ fhRng >>> 15, 1 | fhRng);
      rt = rt + Math.imul(rt ^ rt >>> 7, 61 | rt) ^ rt;
      var h2 = ((rt ^ rt >>> 14) >>> 0) / 4294967296;
      fhRng = fhRng + 0x6D2B79F5 | 0;
      rt = Math.imul(fhRng ^ fhRng >>> 15, 1 | fhRng);
      rt = rt + Math.imul(rt ^ rt >>> 7, 61 | rt) ^ rt;
      var h3 = ((rt ^ rt >>> 14) >>> 0) / 4294967296;
      var pickR = h1 * fhTotal, ri = 0;
      while (pickR > fhAreas[ri]) { pickR -= fhAreas[ri]; ri++; }
      var rect = FH_RECTS[ri];
      var fx = rect[0] + h2 * rect[2], fy = rect[1] + h3 * rect[3];
      posIntro[fi * 3] = ((fx - 40) / 160 - 0.5) * 2.7;
      posIntro[fi * 3 + 1] = (0.5 - (fy - 37) / 166) * 2.8 + 0.15;
      posIntro[fi * 3 + 2] = (h2 - 0.5) * 0.05;
    }
    var W = A.W, H = A.H;
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(posA, 3));
    geo.setAttribute("aPosB", new THREE.BufferAttribute(posB, 3));
    geo.setAttribute("aShade", new THREE.BufferAttribute(shadeA, 1));
    geo.setAttribute("aShadeB", new THREE.BufferAttribute(shadeB, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seedA, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colorA, 3));
    geo.setAttribute("aColorB", new THREE.BufferAttribute(colorBv, 3));
    geo.setAttribute("aColorMip", new THREE.BufferAttribute(colorMipA, 3));
    geo.setAttribute("aColorBMip", new THREE.BufferAttribute(colorMipB, 3));
    geo.setAttribute("aPosIntro", new THREE.BufferAttribute(posIntro, 3));

    var uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uMouseVel: { value: new THREE.Vector2(0, 0) },
      uMouseStr: { value: 0 },
      /* cursor trail: last 16 positions (x, y, birthTime, speed) +
         velocities — particles along the cursor path scatter, then
         spring back as each trail point decays (~1s) */
      uTrailOn: { value: 0 },
      uTrail: { value: Array.from({ length: 16 }, function () { return new THREE.Vector4(99, 99, -10, 0); }) },
      uTrailVel: { value: Array.from({ length: 16 }, function () { return new THREE.Vector2(0, 0); }) },
      uScatter: { value: 0 },
      uMorph: { value: 0 },
      uPointPx: { value: 1.5 },
      uHalfH: { value: H / 2 },
      uSnap: { value: 1 },
      uIntro: { value: 0 },
      uFinal: { value: 0 },
      uMipMix: { value: 0 },
      uShock: { value: new THREE.Vector4(0, 0, -10, 0) },
      /* v21 water ripples: last 4 (x, y, birthTime, strength) in
         portrait space — click/tap + pointer-enter fire one */
      uRipples: { value: Array.from({ length: 4 }, function () { return new THREE.Vector4(99, 99, -10, 0); }) },
      uPhotoA: { value: 1 },
      uPhotoB: { value: 0 },
      uPartVis: { value: 0 },
      uHover: { value: 0 },
      uViewport: { value: new THREE.Vector2(1, 1) },
      uPR: { value: Math.min(window.devicePixelRatio || 1, tierDPR) }
    };
    var mat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: [
        "attribute vec3 aPosB;",
        "attribute float aShade;",
        "attribute float aShadeB;",
        "attribute float aSeed;",
        "attribute vec3 aColor;",
        "attribute vec3 aColorB;",
        "attribute vec3 aColorMip;",
        "attribute vec3 aColorBMip;",
        "attribute vec3 aPosIntro;",
        "uniform float uTime;",
        "uniform vec2 uMouse;",
        "uniform vec2 uMouseVel;",
        "uniform float uMouseStr;",
        "uniform vec4 uTrail[16];",
        "uniform float uTrailOn;",
        "uniform vec2 uTrailVel[16];",
        "uniform float uScatter;",
        "uniform float uMorph;",
        "uniform float uPointPx;",
        "uniform float uHalfH;",
        "uniform float uPR;",
        "uniform float uSnap;",
        "uniform vec2 uViewport;",
        "uniform float uIntro;",
        "uniform float uHover;",
        "uniform float uFinal;",
        "uniform float uMipMix;",
        "uniform vec4 uShock;",
        "uniform vec4 uRipples[4];",
        "varying float vShade;",
        "varying vec3 vColor;",
        "varying float vFade;",
        "varying float vHole;",
        "varying float vSeed;",
        "varying float vLight;",
        "varying float vSoft;",
        "varying float vIntro;",
        "varying float vLocal;",
        "varying vec2 vVel;",
        "varying float vStretch;",
        "void main(){",
        /* v20 staggered morph: each particle starts on its own delay —
           seed jitter + a diagonal wave sweep across the portrait, so
           the journey ripples through the body instead of lerping as
           one rigid sheet. Exact 0/1 at both rest states. */
        "  float sweep = clamp(0.5 + (position.x * 0.16 - position.y * 0.13), 0.0, 1.0);",
        "  float delay = aSeed * 0.26 + sweep * 0.20;",
        "  float mRaw = clamp((uMorph - delay) / 0.54, 0.0, 1.0);",
        "  float m = mRaw * mRaw * (3.0 - 2.0 * mRaw);",
        "  float mVel = 6.0 * mRaw * (1.0 - mRaw) / 0.54;", /* morph speed 0..~2.8 */
        "  vShade = mix(aShade, aShadeB, m);",
        "  vColor = mix(mix(aColor, aColorMip, uMipMix), mix(aColorB, aColorBMip, uMipMix), m);",
        "  vIntro = 0.0; /* set from per-particle introE below */",
        "  vSoft = 0.0;",
        "  vSeed = aSeed;",
        "  vec3 p = mix(position, aPosB, m);",
        /* v14 dust dissolve: long smooth gradient (A lowest ~19% of
           height, B lowest ~24%); fragment thins density + alpha and
           the point shrinks, while drift eases in quadratically with
           decorrelated seeds — dissolving dust, no striped fringe. */
        "  float fadeA = smoothstep(-uHalfH, -uHalfH * 0.62, p.y);",
        "  float fadeB = smoothstep(-uHalfH, -uHalfH * 0.52, p.y);",
        "  vFade = mix(fadeA, fadeB, m);",
        "  vSoft = 1.0 - vFade;",
        "  float drift = pow(1.0 - vFade, 2.0);",
        "  float seed2 = fract(aSeed * 13.73);",
        "  float seed3 = fract(aSeed * 29.17);",
        "  p.y -= drift * (0.06 + seed2 * 0.38);",
        "  p.x += (seed3 - 0.5) * drift * 0.36;",
        "  p.z += (seed2 - 0.5) * drift * 0.22;",
        /* gentle breathing wave through the depth */
        "  p.z += sin(uTime * 1.309 + p.x * 1.4 + p.y * 1.1) * 0.006;",
        /* scroll scatter v20: layered fluid journey, not a radial puff —
           (1) outward drift, (2) analytic curl-noise flow field each
           particle rides at its own phase, (3) a slow vortex swirl
           around the portrait centre, (4) depth layers (z spread by
           seed) so near/far particles parallax against each other. */
        "  float ang = aSeed * 6.2831;",
        "  vec3 dir = vec3(cos(ang), sin(ang) * 0.7 + 0.35, (aSeed - 0.5) * 1.6);",
        "  p += dir * uScatter * (0.30 + aSeed * 1.15);",
        "  p.y += uScatter * uScatter * (0.22 + aSeed * 0.62);",
        "  float sc = min(uScatter, 1.15);",
        "  float ph = aSeed * 6.2831;",
        "  vec2 cp = p.xy * 1.35 + vec2(ph * 0.37, ph * 0.61);",
        "  float tt = uTime * 0.55;",
        "  vec2 curl = vec2(",
        "    sin(cp.y * 2.1 + tt + ph) + 0.55 * sin(cp.x * 3.7 - tt * 1.3),",
        "    cos(cp.x * 1.9 - tt * 0.9 + ph) + 0.55 * cos(cp.y * 3.3 + tt * 1.1));",
        "  p.xy += curl * sc * 0.16;",
        "  p.z += sin(cp.x * 2.6 + cp.y * 2.2 + tt * 1.4 + ph) * sc * 0.20;",
        /* vortex: inner particles swirl faster, direction eases with m */
        "  float rad = length(p.xy) + 0.001;",
        "  float swirlA = sc * 0.85 * exp(-rad * 0.55) * (0.65 + aSeed * 0.7);",
        "  float cs = cos(swirlA), sn = sin(swirlA);",
        "  p.xy = mat2(cs, -sn, sn, cs) * p.xy;",
        /* depth layers: seed-stratified z, grows through the journey */
        "  float zLayer = fract(aSeed * 7.31) - 0.5;",
        "  p.z += zLayer * sc * 1.15;",
        "  vVel = curl * sc + dir.xy * sc * 0.8;",
        "  vStretch = clamp(sc * 0.55 + mVel * 0.16, 0.0, 1.0);",
        /* mouse repel, scaled to portrait width (B is narrow/full-body,
           a hero-sized radius would blow a hole through the torso) */
        "  float mScale = mix(1.0, 0.42, m);",
        "  vec2 d = p.xy - uMouse;",
        "  float dist = length(d);",
        /* v14 precise local repel: radius ~1/4 of before, gentler push */
        "  float push = exp(-(dist * dist) / (0.085 * mScale * mScale)) * uMouseStr;",
        "  p.z += push * 0.035;",
        /* cursor torch light: tight radius, subtle brighten */
        "  vLight = exp(-(dist * dist) / (0.07 * mScale * mScale)) * uMouseStr;",
        /* attraction trail: tight ring dragged along cursor velocity */
        "  p.z += push * length(uMouseVel) * 0.03;",
        /* cursor-path dispersion: every recent cursor position shoves
           nearby particles outward + seed-random disorder + velocity drag;
           strength decays exp(-age*2.4) with a damped sine so particles
           spring back and settle — face fully reforms ~1s after the
           cursor leaves. Radius scales with morph like the head repel. */
        "  vHole = 0.0;",
        "  vec2 rnd = vec2(cos(aSeed * 6.2831), sin(aSeed * 6.2831));",
        "  for (int i = 0; i < 16; i++) {",
        "    if (uTrailOn < 0.5) break;",
        "    vec4 tp = uTrail[i];",
        "    float age = uTime - tp.z;",
        "    if (age < 0.0 || age > 2.4) continue;",
        "    vec2 vel = uTrailVel[i];",
        "    float spd = length(vel);",
        "    vec2 vdir = spd > 0.001 ? vel / spd : vec2(1.0, 0.0);",
        "    vec2 vperp = vec2(-vdir.y, vdir.x);",
        /* impulse centre travels with inertia along the swipe */
        "    vec2 centre = tp.xy + vdir * min(age * (0.10 + spd * 0.08), 0.30) * mScale;",
        "    vec2 td = p.xy - centre;",
        "    float along = dot(td, vdir);",
        "    float perp = dot(td, vperp);",
        /* anisotropic falloff: long stream along motion, narrow across —
           continuous fluid ribbon, never dotted circles */
        "    float sigA = (0.26 + min(spd, 2.5) * 0.10) * mScale;",
        "    float sigP = 0.135 * mScale;",
        "    float g = exp(-(along * along) / (sigA * sigA) - (perp * perp) / (sigP * sigP));",
        /* fast attack, long glide home with slight overshoot settle */
        "    float life = (1.0 - exp(-age * 9.0)) * exp(-age * 1.85);",
        "    float fall = g * life;",
        "    float throwAmt = fall * (0.17 + min(spd, 2.5) * 0.11) * mScale;",
        "    p.xy += vdir * throwAmt;",
        "    p.xy += vperp * sign(perp) * fall * fall * 0.032 * mScale;",
        /* v20 fluid swirl: particles curl around the swipe axis like
           water off a paddle — tangential roll + seed-phase eddy */
        "    vec2 tang = vec2(-td.y, td.x) / max(length(td), 0.02);",
        "    float eddy = sin(uTime * 6.0 + aSeed * 6.2831 + age * 9.0);",
        "    p.xy += tang * fall * fall * (0.045 + 0.03 * eddy) * mScale;",
        "    p.xy += rnd * fall * fall * 0.010 * mScale;",
        "    p.z += fall * 0.06;",
        "    vVel += vdir * fall * 1.6 + tang * fall * 0.8;",
        "    vStretch = max(vStretch, clamp(fall * 1.1, 0.0, 1.0));",
        "    vHole = max(vHole, fall);",
        "  }",
        /* v21 water ripple: expanding ring wave through the portrait —
           radial displacement + z lift on a travelling wave packet */
        "  for (int i = 0; i < 4; i++) {",
        "    vec4 rp = uRipples[i];",
        "    float rage = uTime - rp.z;",
        "    if (rage < 0.0 || rage > 2.4 || rp.w < 0.01) continue;",
        "    vec2 rd = p.xy - rp.xy;",
        "    float rdist = length(rd);",
        "    vec2 rdir = rdist > 0.001 ? rd / rdist : vec2(1.0, 0.0);",
        "    float radius = rage * 2.35;",
        "    float packet = exp(-pow(rdist - radius, 2.0) / 0.045)",
        "      * exp(-rage * 1.45) * rp.w;",
        "    float phase = (rdist - radius) * 20.0;",
        "    p.xy += rdir * packet * 0.068 * cos(phase);",
        "    p.z += packet * 0.055 * sin(phase);",
        "    vHole = max(vHole, packet * 0.95);",
        "    vVel += rdir * packet * 1.4;",
        "    vStretch = max(vStretch, clamp(packet * 1.2, 0.0, 1.0));",
        "  }",
        "  float localG = exp(-(dist * dist) / (0.06 * mScale * mScale));",
        "  vLocal = max(vHole, localG * uHover);",
        /* intro gathers with the same per-particle stagger */
        "  float introRaw = clamp((max(uIntro, uFinal) - delay * 0.8) / 0.64, 0.0, 1.0);",
        "  float introE = introRaw * introRaw * (3.0 - 2.0 * introRaw);",
        "  p = mix(p, aPosIntro, introE);",
        "  vFade = mix(vFade, 1.0, introE);",
        /* v21: blackness follows THIS particle's gather amount, so the
           FH monogram is uniform solid black and colour only returns
           as each particle leaves the monogram for the face */
        "  vIntro = introE;",
        "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
        /* v14: point = exactly the drawn spacing on screen (uPointPx set
           per-frame from subject area / drawn count), shrink in the dust
           fade, never a fat minimum that overlaps neighbours */
        "  float shrink = mix(0.30, 1.0, pow(vFade, 0.65));",
        /* velocity size: fast particles swell slightly (motion energy),
           depth layers attenuate naturally through -mv.z */
        "  float vSize = 1.0 + min(uScatter, 1.0) * 0.40 + vStretch * 0.35 + vIntro * 1.15;",
        "  gl_PointSize = max(uPointPx * 10.0 / -mv.z * shrink * vSize, 1.0);",
        "  gl_Position = projectionMatrix * mv;",
        /* snap formed portraits to the device-pixel grid: one point,
           one pixel, exact tiling like the photo itself */
        "  if (uSnap > 0.001) {",
        "    vec2 px = (gl_Position.xy / gl_Position.w * 0.5 + 0.5) * uViewport;",
        "    vec2 snapped = floor(px) + 0.5;",
        "    vec2 ndc = (mix(px, snapped, uSnap) / uViewport - 0.5) * 2.0;",
        "    gl_Position.xy = ndc * gl_Position.w;",
        "  }",
        "}"
      ].join("\n"),
      fragmentShader: [
        "varying float vShade;",
        "varying vec3 vColor;",
        "varying float vFade;",
        "varying float vHole;",
        "varying float vSeed;",
        "varying float vLight;",
        "varying float vIntro;",
        "varying float vSoft;",
        "varying float vLocal;",
        "varying vec2 vVel;",
        "varying float vStretch;",
        "uniform float uScatter;",
        "uniform float uIntro;",
        "uniform float uPointPx;",
        "uniform float uHover;",
        "uniform float uPartVis;",
        "void main(){",
        /* dust dissolve: density thins smoothly (random per-particle
           survival), alpha eases — no rows, stripes or hard edge */
        "  float keep = pow(clamp(vFade / 0.88, 0.0, 1.0), 1.6);",
        "  if (vSeed > keep) discard;",
        /* v14 faithful medium B&W: white shirt stays near-white (0.88),
           skin mid-gray, suit deep but detailed (0.045 floor) — the old
           0.72 light end turned every highlight gray */
        "  float lumC = dot(vColor, vec3(0.2126, 0.7152, 0.0722));",
        "  vec3 bw = mix(vec3(0.88), vec3(0.045), pow(1.0 - lumC, 1.08));",
        /* v17: WHOLE portrait turns colourful on hover (smooth uHover
           fade); displacement stays local near the cursor */
        "  vec3 col = mix(bw, vColor, clamp(max(uHover, vLocal * 1.5), 0.0, 1.0));",
        "  col = mix(col, vec3(0.07), smoothstep(0.18, 0.72, vIntro));",
        "  col = clamp(mix(col, col * 1.20 + 0.05, vLight * 0.28), 0.0, 1.0);",
        "  float dustA = mix(0.30, 1.0, pow(vFade, 0.7));",
        /* v20 velocity stretch: point sprite elongates along its motion
           direction (ellipse mask), so fast particles streak like fluid
           instead of reading as square pixels */
        "  vec2 pc = gl_PointCoord - 0.5;",
        "  float vlen = length(vVel);",
        "  vec2 vdir2 = vlen > 0.001 ? vVel / vlen : vec2(1.0, 0.0);",
        "  float along = dot(pc, vdir2) / (1.0 + vStretch * 0.9);",
        "  float across = dot(pc, vec2(-vdir2.y, vdir2.x)) * (1.0 + vStretch * 0.45);",
        "  float pd = length(vec2(along, across));",
        "  float softMix = clamp(max(vSoft, vStretch), 0.0, 1.0);",
        "  dustA *= mix(1.0, smoothstep(0.5, 0.10, pd) * 0.94 + 0.06, softMix * 0.9);",
        /* seamless takeover: particle alpha is the exact complement of
           the photo plane alpha (uPartVis from CPU), same colours — the
           layer never reads as a separate sheet over the photo */
        "  float vis = max(max(uPartVis, smoothstep(0.04, 0.45, vIntro)), clamp(vLocal * 1.7, 0.0, 1.0));",
        "  float a = dustA * vis * (1.0 - min(uScatter, 1.0) * 0.30);",
        "  if (a < 0.004) discard;",
        "  gl_FragColor = vec4(col, a);",
        "}"
      ].join("\n")
    });

    mat.depthTest = false;
    var points = new THREE.Points(geo, mat);
    points.renderOrder = 2;
    var group = new THREE.Group();
    /* v15 clean-photo underlay: exact-crop photo planes aligned to the
       particle boxes. At rest the photo carries clarity (no dot grid);
       particles take over through scatter/hover. */
    var texLoader = new THREE.TextureLoader();
    function photoMesh(bwUrl, colorUrl, w, h, which) {
      var bwT = texLoader.load(bwUrl), colT = texLoader.load(colorUrl);
      bwT.encoding = THREE.sRGBEncoding; colT.encoding = THREE.sRGBEncoding;
      var m = new THREE.ShaderMaterial({
        uniforms: { uBw: { value: bwT }, uCol: { value: colT },
          uHover: uniforms.uHover, uMouse: uniforms.uMouse,
          uPhotoA: uniforms.uPhotoA, uPhotoB: uniforms.uPhotoB, uTime: uniforms.uTime, uMouseVel: uniforms.uMouseVel, uSize: { value: new THREE.Vector2(w, h) },
          uMorph: uniforms.uMorph, uWhich: { value: which }, uRipples: uniforms.uRipples },
        transparent: true, depthWrite: false, depthTest: false,
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: [
          "uniform sampler2D uBw; uniform sampler2D uCol;",
          "uniform float uHover; uniform vec2 uMouse; uniform vec2 uSize; uniform float uPhotoA; uniform float uPhotoB; uniform float uMorph; uniform float uWhich; uniform float uTime; uniform vec2 uMouseVel; uniform vec4 uRipples[4];",
          "varying vec2 vUv;",
          "void main(){",
          "  vec2 lp0 = (vUv - 0.5) * uSize;",
          "  float ms = mix(1.0, 0.42, uMorph);",
          "  vec2 md = lp0 - uMouse;",
          "  float mdist = length(md);",
          /* v17 local fluid wave: visible ripple + drag smear near cursor
             only; rest of photo untouched and perfectly clear */
          "  float fall = exp(-dot(md, md) / (0.10 * ms * ms)) * uHover;",
          "  float wave = sin(mdist * 26.0 / ms - uTime * 7.0) * fall;",
          "  vec2 dir = mdist > 0.001 ? md / mdist : vec2(0.0);",
          "  vec2 wuv = vUv + (dir * wave * 0.011 - uMouseVel * fall * 0.010) / vec2(uSize.x / uSize.y, 1.0);",
          /* v21 click/enter water ripple on the photo itself: expanding
             ring refracts the image, crest catches a little light */
          "  float crest = 0.0;",
          "  for (int i = 0; i < 4; i++) {",
          "    vec4 rp = uRipples[i];",
          "    float rage = uTime - rp.z;",
          "    if (rage < 0.0 || rage > 2.4 || rp.w < 0.01) continue;",
          "    vec2 rd = lp0 - rp.xy;",
          "    float rdist = length(rd);",
          "    vec2 rdir = rdist > 0.001 ? rd / rdist : vec2(1.0, 0.0);",
          "    float radius = rage * 2.35;",
          "    float packet = exp(-pow(rdist - radius, 2.0) / 0.045)",
          "      * exp(-rage * 1.45) * rp.w;",
          "    float phase = (rdist - radius) * 20.0;",
          "    wuv += rdir * packet * 0.023 * cos(phase) / vec2(uSize.x / uSize.y, 1.0);",
          "    crest += packet * sin(phase);",
          "  }",
          "  vec4 bw = texture2D(uBw, wuv);",
          "  vec4 col = texture2D(uCol, wuv);",
          /* v17: whole portrait colourful on hover, smooth fade */
          "  vec4 c = mix(bw, col, clamp(uHover, 0.0, 1.0));",
          "  c.rgb = clamp(c.rgb + crest * 0.085, 0.0, 1.0);",
          "  float fadeH = mix(0.19, 0.24, uWhich);",
          "  float fade = smoothstep(0.0, fadeH, vUv.y);",
          "  float side = mix(1.0 - uMorph, uMorph, uWhich);",
          "  gl_FragColor = vec4(c.rgb, c.a * fade * side * mix(uPhotoA, uPhotoB, uWhich));",
          "}"
        ].join("\n")
      });
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      mesh.position.z = -0.03; mesh.renderOrder = 1;
      return mesh;
    }
    group.add(photoMesh("assets/portrait-a-bw.png?v=24", "assets/portrait-a-color.png?v=24", W, H, 0));
    group.add(photoMesh("assets/portrait-b-bw.png?v=24", "assets/portrait-b-color.png?v=24", B.W * fitB, B.H * fitB, 1));
    group.add(points);
    scene.add(group);

    /* Journey layout. Canvas is fixed; the portrait starts in a hero zone
       measured from the DOM (below meta row, headroom guaranteed, labels
       never overlapped), scatters as you scroll down, then gathers into
       the About photo slot as portrait B. Scrolling back up reverses the
       whole journey and reforms portrait A in the hero. */
    var hero = document.querySelector(".hero");
    var slot = document.getElementById("morph-slot");
    var heroBox = { cx: 0, cyDoc: 0, w: 600 };
    var slotBox = null;
    function docPos(el) {
      var x = 0, y = 0;
      while (el) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
      return { x: x, y: y };
    }
    var vw = 1, vh = 1, wpp = 0.01;
    function layout() {
      vw = window.innerWidth; vh = window.innerHeight;
      renderer.setSize(vw, vh, false);
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      var visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      wpp = visH / vh; /* world units per pixel */
      var sy = window.scrollY || 0;
      var heroR = hero.getBoundingClientRect();
      var metaR = hero.querySelector(".hero-meta").getBoundingClientRect();
      var h1R = hero.querySelector("h1").getBoundingClientRect();
      var zone;
      if (vw > 640) {
        zone = {
          x0: vw * (vw > 1280 ? 0.56 : 0.565), x1: vw * 0.985,
          y0: metaR.bottom - heroR.top + 18,
          y1: h1R.bottom - heroR.top + vh * 0.06
        };
      } else {
        zone = {
          x0: vw * 0.03, x1: vw * 0.97,
          y0: 82,
          y1: metaR.top - heroR.top - 8
        };
      }
      var zoneW = Math.max(zone.x1 - zone.x0, 80);
      var zoneH = Math.max(zone.y1 - zone.y0, 80);
      var boxW = Math.min(zoneW, zoneH * aspectA);
      heroBox = {
        cx: (zone.x0 + zone.x1) / 2,
        cyDoc: heroR.top + sy + zone.y0 + (boxW / aspectA) / 2,
        w: boxW
      };
      if (slot) {
        var img0 = slot.querySelector("img") || slot;
        var dp = docPos(img0);
        slotBox = { cx: dp.x + img0.offsetWidth / 2, topDoc: dp.y,
                    w: img0.offsetWidth, h: img0.offsetHeight };
      }
    }
    layout();
    window.addEventListener("resize", function () { layout(); });
    window.addEventListener("load", function () { layout(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); });

    var scrollVelBoost = 0, lastSy = window.scrollY || 0;
    function clamp01(v) { return Math.min(1, Math.max(0, v)); }
    function smooth(a, b, v) {
      var t = clamp01((v - a) / (b - a));
      return t * t * (3 - 2 * t);
    }
    /* progress 0 = hero portrait A formed; 1 = portrait B formed in About.
       Scatter is a bell over the journey; morph runs through the middle.
       Fully reversible: scroll up and A reforms in the hero. */
    var dispP = -1, journeyP = 0;
    var drawnCount = count;
    geo.setDrawRange(0, drawnCount);
    function journey(dt) {
      var sy = window.scrollY || 0;
      var p;
      var slotCx = heroBox.cx, slotCy = heroBox.cyDoc - sy, slotW = heroBox.w;
      if (slot && slotBox) {
        /* B tall/full-body fitted inside A's box: on-screen height =
           boxW/aspectA. Largest height slot + viewport allow. */
        var wantH = Math.min(slotBox.h, slotBox.w / aspectB, vh * 0.92);
        slotCx = slotBox.cx;
        slotCy = slotBox.topDoc - sy + slotBox.h - wantH / 2;
        slotW = wantH * aspectA;
        /* B fully formed exactly when the About frame is in view:
           journey ends when slot top reaches 12% of viewport height
           (was: slot centre at 52% — half the portrait already past). */
        var endScroll = Math.max(slotBox.topDoc - vh * 0.12, 1);
        p = clamp01(sy / endScroll);
      } else {
        p = clamp01(sy / (vh * 0.72));
      }
      /* damped journey progress: scatter/morph glide with the scroll
         (Lenis already eases scrollY; this removes any residual step) */
      if (dispP < 0 || Math.abs(p - dispP) > 0.35) dispP = p; /* jump-scroll: snap, portrait never glides over footer/CTA */
      dispP += (p - dispP) * (1 - Math.exp(-(dt || 0.016) * 13));
      if (Math.abs(p - dispP) < 0.0004) dispP = p;
      p = dispP; journeyP = p;
      var e = smooth(0, 1, p);
      var aCx = heroBox.cx, aCy = heroBox.cyDoc - sy;
      var cx = aCx + (slotCx - aCx) * e;
      var cy = aCy + (slotCy - aCy) * e;
      var boxW = heroBox.w + (slotW - heroBox.w) * e;
      group.scale.setScalar((boxW * wpp) / W);
      group.position.set((cx - vw / 2) * wpp, (vh / 2 - cy) * wpp, 0);
      var bell = Math.pow(Math.sin(Math.PI * Math.min(p / 0.88, 1)), 1.25);
      uniforms.uScatter.value = Math.min(1.35, bell * (1 + scrollVelBoost));
      uniforms.uMorph.value = smooth(0.22, 0.82, p);
      /* v14 exact tiling: draw ~one point per device pixel of subject
         area; point size = that spacing (no overlap, no gaps). Subject
         area interpolates A box -> B fitted box through the morph. */
      var boxH = boxW / aspectA;
      var fracA = A.count / (A.gw * A.gh);
      var fracB = B.count / (B.gw * B.gh);
      var areaA = boxW * boxH * fracA;
      var areaB = boxW * (B.W * fitB / W) * boxH * fracB;
      var mS = smooth(0.0, 1.0, uniforms.uMorph.value);
      var subjArea = areaA + (areaB - areaA) * mS;
      var pr = uniforms.uPR.value;
      var activity = Math.max(Math.min(uniforms.uScatter.value, 1),
        uniforms.uMouseStr.value, uniforms.uIntro.value);
      /* v20: much denser through the scroll journey (activity up to
         3.2x rest density, capped by tier; watchdog trims if needed) */
      var target = Math.round(subjArea * pr * pr * (0.6 + 2.6 * activity) * tierScale);
      target = Math.max(160000, Math.min(count, target));
      target = Math.round(target / 4096) * 4096;
      if (Math.abs(target - drawnCount) > count * 0.02) {
        drawnCount = target;
        geo.setDrawRange(0, drawnCount);
      }
      var spacingCss = Math.sqrt(subjArea / drawnCount);
      var density = drawnCount / (A.count + (B.count - A.count) * mS);
      uniforms.uMipMix.value = Math.min(1, Math.max(0, (0.88 - density) / 0.55));
      uniforms.uPointPx.value = spacingCss * pr * 1.18;
      uniforms.uViewport.value.set(vw * pr, vh * pr);
      /* snap only when formed (hero rest / About rest), release through
         the scatter journey so motion stays fluid */
      var formed = Math.max(1 - smooth(0.015, 0.10, p), smooth(0.90, 0.985, p));
      uniforms.uSnap.value = formed * (1 - Math.min(uniforms.uScatter.value, 1)) * (1 - uniforms.uIntro.value); /* v21: no pixel-snap in FH — snap lattice moired the thin horizontal bars into stripes */
      return cy;
    }

    var mx = 0, my = 0, smx = 0, smy = 0;
    var lastMouseT = 0, prevHit = null;
    var clockT = new THREE.Clock();
    var trailIdx = 0, lastTrail = null;
    var colorTarget = 0;
    var targetMouse = new THREE.Vector2(99, 99);
    var tmpV = new THREE.Vector3(), tmpDir = new THREE.Vector3();
    function pointerMove(clientX, clientY, forceTrail) {
      mx = (clientX / window.innerWidth - 0.5) * 2;
      my = (clientY / window.innerHeight - 0.5) * 2;
      var ndcX = (clientX / window.innerWidth) * 2 - 1;
      var ndcY = -(clientY / window.innerHeight) * 2 + 1;
      tmpV.set(ndcX, ndcY, 0.5).unproject(camera);
      tmpDir.copy(tmpV).sub(camera.position).normalize();
      var dist = -camera.position.z / tmpDir.z;
      var hitX = camera.position.x + tmpDir.x * dist;
      var hitY = camera.position.y + tmpDir.y * dist;
      var lx = (hitX - group.position.x) / group.scale.x;
      var ly = (hitY - group.position.y) / group.scale.y;
      if (prevHit) {
        uniforms.uMouseVel.value.set(
          Math.max(-1.4, Math.min(1.4, (lx - prevHit.x) * 2.2)),
          Math.max(-1.4, Math.min(1.4, (ly - prevHit.y) * 2.2)));
      }
      /* record pointer path for dispersion trail (mouse + touch;
         reduced-motion never inits GL at all) */
      var tNow = clockT.getElapsedTime();
      if (forceTrail || !lastTrail || Math.hypot(lx - lastTrail.x, ly - lastTrail.y) > 0.055) {
        var spd = lastTrail
          ? Math.min(Math.hypot(lx - lastTrail.x, ly - lastTrail.y) / Math.max(tNow - lastTrail.t, 0.008), 6)
          : 0;
        uniforms.uTrail.value[trailIdx].set(lx, ly, tNow, spd);
        var vdt = lastTrail ? Math.max(tNow - lastTrail.t, 0.008) : 1;
        uniforms.uTrailVel.value[trailIdx].set(
          lastTrail ? Math.max(-3, Math.min(3, (lx - lastTrail.x) / vdt)) : 0,
          lastTrail ? Math.max(-3, Math.min(3, (ly - lastTrail.y) / vdt)) : 0);
        trailIdx = (trailIdx + 1) % 16;
        lastTrail = { x: lx, y: ly, t: tNow };
      }
      prevHit = { x: lx, y: ly };
      lastMouseT = performance.now();
      targetMouse.set(lx, ly); /* frame loop damps uMouse toward this */
      /* color hover: pointer inside current portrait bounds (morph-aware
         width: A wide, B narrow full-body) -> particles turn colorful */
      var mNow = uniforms.uMorph.value;
      var halfW = (W * (1 - mNow) + B.W * fitB * mNow) / 2 * 0.94;
      var halfH = H / 2 * 0.98;
      colorTarget = (Math.abs(lx) < halfW && Math.abs(ly) < halfH
        && uniforms.uScatter.value < 0.35) ? 1 : 0;
      /* v21: pointer entering the portrait drops a water ripple */
      if (colorTarget && !prevInside) fireRipple(lx, ly, 0.85);
      prevInside = !!colorTarget;
      return { x: lx, y: ly, inside: !!colorTarget };
    }
    var prevInside = false, rippleIdx = 0, lastRippleT = -9;
    function fireRipple(lx, ly, strength) {
      if (uniforms.uIntro.value > 0.05 || uniforms.uScatter.value > 0.35) return;
      var now = clockT.getElapsedTime();
      if (now - lastRippleT < 0.30) return; /* tap = enter + down: one ripple */
      lastRippleT = now;
      uniforms.uRipples.value[rippleIdx].set(lx, ly, now, strength);
      rippleIdx = (rippleIdx + 1) % 4;
    }
    /* v21: click/tap on the portrait = expanding fluid ripple */
    window.addEventListener("pointerdown", function (e) {
      if (e.target && e.target.closest && e.target.closest("a,button")) return;
      var pos = pointerMove(e.clientX, e.clientY, true);
      if (pos && pos.inside) {
        lastRippleT = -9; /* a deliberate click always ripples */
        fireRipple(pos.x, pos.y, 1.0);
      }
    }, { passive: true });
    if (fine) window.addEventListener("mousemove", function (e) {
      pointerMove(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener("mouseleave", function () { colorTarget = 0; prevInside = false; });
    /* touch: finger drag disperses along its path, release reforms.
       Passive listeners + no preventDefault — page scroll stays native;
       dispersion simply follows the touch point during scroll/drag. */
    /* Touch state is re-applied every frame while the finger is down:
       stationary hold keeps color + dispersion alive, scroll-drag keeps
       working even when the browser stops sending touchmove (native
       scroll takeover / touchcancel), because the finger's last screen
       position is re-projected onto the moving portrait each frame. */
    var touchPos = null, lastForceTrail = 0;
    function onTouch(e) {
      if (e.touches && e.touches[0]) {
        touchPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        pointerMove(touchPos.x, touchPos.y, true);
      }
    }
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", function () {
      touchPos = null;
      lastMouseT = 0; /* head repel releases; trail decays -> reform */
      colorTarget = 0; prevInside = false;
      prevHit = null; lastTrail = null;
    }, { passive: true });
    /* touchcancel = browser took the gesture for scrolling, finger is
       usually still down: keep touchPos, touchend will clear it. */

    /* FH intro: every homepage load/reload, ~2.5s total (0.9s hold + 1.6s morph). Particles
       hold the monogram, then morph into portrait A. Reduced motion
       never inits GL, so it skips the intro entirely. */
    var introT0 = -1;
    if ((window.scrollY || 0) < 10) {
      introT0 = -2; /* armed; starts at preloader lift */
      uniforms.uIntro.value = 1;
    }
    var running = true;
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(frame);
    });

    var lastFrameT = 0, frameEMA = 0.016, lastWatch = 0;
    function frame() {
      if (!running) return;
      requestAnimationFrame(frame);
      var t = clockT.getElapsedTime();
      /* dt-based exponential damping: identical buttery motion at
         30/60/120Hz, no frame-rate-dependent jitter or pop */
      var dt = Math.min(Math.max(t - lastFrameT, 0.0001), 0.05);
      lastFrameT = t;
      /* fps watchdog: degrade invisibly if frame time stays high,
         recover cautiously when headroom returns */
      frameEMA = frameEMA * 0.95 + dt * 0.05;
      if (t - lastWatch > 2) {
        lastWatch = t;
        if (frameEMA > 0.026 && tierScale > 0.55) {
          tierScale = Math.max(0.55, tierScale * 0.78);
          if (tierDPR > 1.1) {
            tierDPR = Math.max(1.1, tierDPR - 0.25);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tierDPR));
            uniforms.uPR.value = Math.min(window.devicePixelRatio || 1, tierDPR);
            layout();
          }
        } else if (frameEMA < 0.011 && tierScale < 1) {
          tierScale = Math.min(1, tierScale * 1.18);
        }
      }
      function damp(rate) { return 1 - Math.exp(-dt * rate); }
      uniforms.uTime.value = t;
      /* v22 timing: FH holds ~0.9s, then morphs to the face over
         ~1.6s with smootherstep easing (no jerk). The clock starts
         at the first frame AFTER preloader lift, so a late GL init
         can never skip the monogram. If the visitor scrolls right
         away, the intro fast-forwards so it never confuses. */
      if (introT0 === -2 && window.__fhLift) introT0 = performance.now() + 150;
      if (introT0 > 0) {
        if ((window.scrollY || 0) > 80) {
          uniforms.uIntro.value += (0 - uniforms.uIntro.value) * damp(7);
          if (uniforms.uIntro.value < 0.01) { uniforms.uIntro.value = 0; introT0 = -1; }
        } else {
          var ie = (performance.now() - introT0) / 1000;
          if (ie < 0.9) uniforms.uIntro.value = 1;
          else if (ie < 2.5) {
            var ip = (ie - 0.9) / 1.6;
            uniforms.uIntro.value = 1 - ip * ip * ip * (ip * (ip * 6 - 15) + 10);
          } else { uniforms.uIntro.value = 0; introT0 = -1; }
        }
      }
      var syNow = window.scrollY || 0;
      var vInst = Math.min(Math.abs(syNow - lastSy) / 46, 0.85);
      lastSy = syNow;
      scrollVelBoost += (vInst - scrollVelBoost) * damp(5);
      var idle = performance.now() - lastMouseT;
      var targetStr = lastMouseT && idle < 900 ? 1 : 0;
      /* ease in gently, release faster so the face reforms within ~1s */
      var strRate = targetStr > uniforms.uMouseStr.value ? 5 : 7;
      uniforms.uMouseStr.value += (targetStr - uniforms.uMouseStr.value) * damp(strRate);
      uniforms.uMouseVel.value.multiplyScalar(Math.exp(-dt * 6));
      uniforms.uTrailOn.value = (lastMouseT && idle < 2600) ? 1 : 0;
      /* head repel glides to the cursor instead of jumping per event */
      uniforms.uMouse.value.lerp(targetMouse, damp(18));
      /* hover presence (stationary cursor keeps the colour pool) */
      uniforms.uHover.value += (colorTarget - uniforms.uHover.value) * damp(4.5);
      var portraitCy = journey(dt);
      /* v16 root-cause fix: the photo plane NEVER hides for hover.
         It only fades for the scroll scatter / intro morph, so the
         portrait stays a perfectly clear photo at all times and only
         a small local pool around the cursor colours / disperses. */
      /* v18: per-side photo fade keyed to journey progress, NOT scatter.
         The old scatter-linear fade left portrait A at ~3-15% alpha
         behind the particles mid-morph (visible ghost shadow over the
         work list). A is fully gone by p=0.14, B only fades in as it
         gathers (p 0.78-0.88, fully formed before scatter ends). */
      uniforms.uPhotoA.value = (1 - smooth(0.025, 0.14, journeyP)) * (1 - smooth(0.08, 0.45, uniforms.uIntro.value)); /* v21: photo stays out until FH has mostly become the face — no colour stripes behind the monogram */
      uniforms.uPhotoB.value = smooth(0.78, 0.88, journeyP);
      /* particles fade in exactly as the photo fades out (complement),
         so the handover is invisible — one image, two states */
      uniforms.uPartVis.value = Math.min(1,
        1 - Math.max(uniforms.uPhotoA.value, uniforms.uPhotoB.value) +
        Math.min(uniforms.uScatter.value, 1) * 0.35);
      if (touchPos) {
        var force = performance.now() - lastForceTrail > 110;
        if (force) lastForceTrail = performance.now();
        pointerMove(touchPos.x, touchPos.y, force);
      }
      smx += (mx - smx) * damp(2.4);
      smy += (my - smy) * damp(2.4);
      var sway = (1 - uniforms.uMorph.value * 0.88) * (1 - uniforms.uSnap.value * 0.82);
      group.rotation.y = (Math.sin(t * 0.24) * 0.014 + smx * 0.035) * sway;
      group.rotation.x = (Math.sin(t * 0.19) * 0.009 - smy * 0.03) * sway;
      /* pause GPU work when portrait is far offscreen (footer etc.) */
      if (portraitCy > -vh * 0.75 && portraitCy < vh * 1.75) {
        if (cv.style.visibility === "hidden") cv.style.visibility = "";
        renderer.render(scene, camera);
        window.__fhCleared = false;
      } else if (!window.__fhCleared) {
        /* v17: clear stale frame — otherwise last portrait frame stays
           frozen over CTA/footer after fast scroll past About.
           v24: also hide the canvas outright while offscreen — a
           clear-only canvas (reload restored at the bottom, portrait
           never rendered yet) composited as opaque black fullscreen
           on every device. Hidden canvas can never cover the page. */
        renderer.clear();
        cv.style.visibility = "hidden";
        window.__fhCleared = true;
      }
    }
    requestAnimationFrame(frame);
    window.__fhGLReady = true;
  }

})();

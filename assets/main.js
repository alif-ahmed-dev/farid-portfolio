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
        onComplete: killPreloader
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
    marqueeTween = gsap.to(track, { xPercent: -50, duration: 26, ease: "none", repeat: -1 });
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

  /* ---------- work list floating preview ---------- */
  var preview = document.getElementById("work-preview");
  if (preview && fine && !reduced) {
    var px = 0, py = 0, ptx = 0, pty = 0, pvOn = false;
    window.addEventListener("mousemove", function (e) { ptx = e.clientX; pty = e.clientY; }, { passive: true });
    (function ploop() {
      px += (ptx - px) * 0.11; py += (pty - py) * 0.11;
      preview.style.left = px + "px"; preview.style.top = py + "px";
      requestAnimationFrame(ploop);
    })();
    document.querySelectorAll(".work-row[data-pv]").forEach(function (row) {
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
    try { initGL(canvas); } catch (e) { glFallback(); }
  } else if (canvas) {
    glFallback();
  }

  function initGL(cv) {
    document.body.classList.add("gl-on");
    var renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    /* Decode a portrait data set: x, y, shade, seed per point.
       Two target states: A = hero portrait, B = second portrait that the
       particles gather into further down the page (About slot). If B data
       is absent, B mirrors A so the system still runs. */
    function decode(b64, aspect) {
      var raw = atob(b64);
      var count = raw.length / 8; /* x16, y16, shade8, seed8, rgb565 */
      var W = 4.6, H = W / aspect;
      var pos = new Float32Array(count * 3);
      var shade = new Float32Array(count);
      var seed = new Float32Array(count);
      var color = new Float32Array(count * 3);
      for (var i = 0; i < count; i++) {
        var x = ((raw.charCodeAt(i * 8) << 8) | raw.charCodeAt(i * 8 + 1)) / 65535;
        var y = ((raw.charCodeAt(i * 8 + 2) << 8) | raw.charCodeAt(i * 8 + 3)) / 65535;
        var sh = raw.charCodeAt(i * 8 + 4) / 255;
        var c565 = (raw.charCodeAt(i * 8 + 6) << 8) | raw.charCodeAt(i * 8 + 7);
        color[i * 3] = ((c565 >> 11) & 31) / 31;
        color[i * 3 + 1] = ((c565 >> 5) & 63) / 63;
        color[i * 3 + 2] = (c565 & 31) / 31;
        pos[i * 3] = (x - 0.5) * W;
        pos[i * 3 + 1] = (0.5 - y) * H;
        pos[i * 3 + 2] = (sh - 0.45) * 0.24; /* darker = closer */
        shade[i] = sh;
        seed[i] = raw.charCodeAt(i * 8 + 5) / 255;
      }
      return { pos: pos, shade: shade, seed: seed, color: color, count: count, W: W, H: H };
    }
    var aspectA = window.FARID_POINTS_ASPECT || 1;
    var A = decode(window.FARID_POINTS, aspectA);
    var aspectB = window.FARID_POINTS_B_ASPECT || aspectA;
    var B = window.FARID_POINTS_B
      ? decode(window.FARID_POINTS_B, aspectB)
      : A;
    /* Render at the denser portrait's count (v9 pixel-accurate detail:
       A ~310k, B ~346k) so neither face is stride-thinned. The sparser
       set is stride-sampled up with a sub-point spiral offset on repeats
       so duplicates fill detail instead of stacking alpha. */
    var count = Math.max(A.count, B.count);
    var posA = new Float32Array(count * 3);
    var shadeA = new Float32Array(count);
    var seedA = new Float32Array(count);
    var colorA = new Float32Array(count * 3);
    for (var i2 = 0; i2 < count; i2++) {
      var ai = Math.floor(i2 * A.count / count) % A.count;
      var h1 = Math.sin(i2 * 127.1) * 43758.5453, h2 = Math.sin(i2 * 311.7) * 12543.123;
      posA[i2 * 3] = A.pos[ai * 3] + ((h1 - Math.floor(h1)) - 0.5) * 0.005;
      posA[i2 * 3 + 1] = A.pos[ai * 3 + 1] + ((h2 - Math.floor(h2)) - 0.5) * 0.005;
      posA[i2 * 3 + 2] = A.pos[ai * 3 + 2];
      shadeA[i2] = A.shade[ai];
      seedA[i2] = A.seed[ai];
      colorA[i2 * 3] = A.color[ai * 3];
      colorA[i2 * 3 + 1] = A.color[ai * 3 + 1];
      colorA[i2 * 3 + 2] = A.color[ai * 3 + 2];
    }
    var posB = new Float32Array(count * 3);
    var shadeB = new Float32Array(count);
    var colorBv = new Float32Array(count * 3);
    /* Fit B inside A's box (aspects differ) and stride-sample B evenly
       over the whole portrait — sequential sampling would truncate it. */
    var fitB = Math.min(A.W / B.W, A.H / B.H);
    for (var j = 0; j < count; j++) {
      var bj = Math.floor(j * B.count / count) % B.count;
      posB[j * 3] = B.pos[bj * 3] * fitB;
      posB[j * 3 + 1] = B.pos[bj * 3 + 1] * fitB;
      posB[j * 3 + 2] = B.pos[bj * 3 + 2];
      shadeB[j] = B.shade[bj];
      colorBv[j * 3] = B.color[bj * 3];
      colorBv[j * 3 + 1] = B.color[bj * 3 + 1];
      colorBv[j * 3 + 2] = B.color[bj * 3 + 2];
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

    var uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uMouseVel: { value: new THREE.Vector2(0, 0) },
      uMouseStr: { value: 0 },
      /* cursor trail: last 16 positions (x, y, birthTime, speed) +
         velocities — particles along the cursor path scatter, then
         spring back as each trail point decays (~1s) */
      uTrail: { value: Array.from({ length: 24 }, function () { return new THREE.Vector4(99, 99, -10, 0); }) },
      uTrailVel: { value: Array.from({ length: 24 }, function () { return new THREE.Vector2(0, 0); }) },
      uScatter: { value: 0 },
      uColorMix: { value: 0 },
      uMorph: { value: 0 },
      uSize: { value: 19 },
      uHalfH: { value: H / 2 },
      uPR: { value: Math.min(window.devicePixelRatio || 1, 1.5) }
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
        "uniform float uTime;",
        "uniform vec2 uMouse;",
        "uniform vec2 uMouseVel;",
        "uniform float uMouseStr;",
        "uniform vec4 uTrail[24];",
        "uniform vec2 uTrailVel[24];",
        "uniform float uScatter;",
        "uniform float uMorph;",
        "uniform float uSize;",
        "uniform float uHalfH;",
        "uniform float uPR;",
        "varying float vShade;",
        "varying vec3 vColor;",
        "varying float vFade;",
        "varying float vHole;",
        "void main(){",
        "  float m = smoothstep(0.0, 1.0, uMorph);",
        "  vShade = mix(aShade, aShadeB, m);",
        "  vColor = mix(aColor, aColorB, m);",
        "  vec3 p = mix(position, aPosB, m);",
        /* A: dissolve only near the bottom (lowest ~14%) so torso/suit
           stays solid — v6 fade started up at the chest.
           B: same particle dissolve at the feet (lowest ~19%) instead of
           legs ending flat/solid. */
        "  float fadeA = smoothstep(-uHalfH, -uHalfH * 0.72, p.y);",
        "  float fadeB = smoothstep(-uHalfH, -uHalfH * 0.62, p.y);",
        "  vFade = mix(fadeA, fadeB, m);",
        "  float drift = (1.0 - fadeA) * (1.0 - m) + (1.0 - fadeB) * m;",
        "  p.y -= drift * aSeed * 0.5;",
        "  p.x += (aSeed - 0.5) * drift * 0.4;",
        /* gentle breathing wave through the depth */
        "  p.z += sin(uTime * 0.7 + p.x * 1.4 + p.y * 1.1) * 0.02;",
        /* scroll scatter: drift outward + dissolve (bell curve over journey) */
        "  float ang = aSeed * 6.2831;",
        "  vec3 dir = vec3(cos(ang), sin(ang) * 0.7 + 0.35, (aSeed - 0.5) * 1.6);",
        "  p += dir * uScatter * (0.9 + aSeed * 3.4);",
        "  p.y += uScatter * uScatter * (0.4 + aSeed * 1.1);",
        /* mouse repel, scaled to portrait width (B is narrow/full-body,
           a hero-sized radius would blow a hole through the torso) */
        "  float mScale = mix(1.0, 0.42, m);",
        "  vec2 d = p.xy - uMouse;",
        "  float dist = length(d);",
        "  float push = exp(-(dist * dist) / (0.42 * mScale * mScale)) * uMouseStr;",
        "  p.xy += normalize(d + 0.0001) * push * 0.20 * mScale;",
        "  p.z += push * 0.45;",
        /* attraction trail: ring of particles dragged along cursor velocity */
        "  float ring = smoothstep(1.5 * mScale, 0.85 * mScale, dist) * smoothstep(0.25 * mScale, 0.8 * mScale, dist);",
        "  p.xy += uMouseVel * ring * 0.16 * uMouseStr;",
        "  p.z += ring * length(uMouseVel) * 0.12 * uMouseStr;",
        /* cursor-path dispersion: every recent cursor position shoves
           nearby particles outward + seed-random disorder + velocity drag;
           strength decays exp(-age*2.4) with a damped sine so particles
           spring back and settle — face fully reforms ~1s after the
           cursor leaves. Radius scales with morph like the head repel. */
        "  vHole = 0.0;",
        "  vec2 rnd = vec2(cos(aSeed * 6.2831), sin(aSeed * 6.2831));",
        "  for (int i = 0; i < 24; i++) {",
        "    vec4 tp = uTrail[i];",
        "    float age = uTime - tp.z;",
        /* longer, softer life: displacement grows in, then melts back */
        "    float life = (1.0 - exp(-age * 7.0)) * exp(-age * 1.15) * step(0.0, age) * step(age, 2.6);",
        "    vec2 td = p.xy - tp.xy;",
        "    float tdist = length(td);",
        /* wide soft falloff (gaussian-ish) — no hard sand-digging edge */
        "    float g = exp(-(tdist * tdist) / (0.30 * mScale * mScale));",
        "    float fall = g * life;",
        "    vec2 radial = td / max(tdist, 0.001);",
        /* curl swirl: rotate push direction by fall+seed so particles
           stream around the cursor like liquid, not straight-line sand */
        "    float sw = fall * (1.5 + aSeed * 0.9) + sin(uTime * 0.9 + aSeed * 12.0) * 0.12 * fall;",
        "    float cs = cos(sw), sn = sin(sw);",
        "    vec2 sdir = mat2(cs, -sn, sn, cs) * radial;",
        "    float spring = 1.0 + 0.16 * sin(age * 9.0) * exp(-age * 3.0);",
        "    p.xy += sdir * pow(fall, 1.35) * (0.34 + tp.w * 0.10) * mScale * spring;",
        "    p.xy += rnd * fall * fall * 0.05 * mScale;",
        /* velocity inheritance: particles are carried along the stroke */
        "    p.xy += uTrailVel[i] * fall * 0.20 * mScale;",
        "    p.z += fall * 0.20;",
        "    vHole = max(vHole, fall);",
        "  }",
        "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
        /* v9: ~2x points, so points shrink (detail resolves, no mush) */
        "  float size = uSize * 0.64 * (0.66 + vShade * 0.34) * uPR;",
        "  gl_PointSize = size / -mv.z;",
        "  gl_Position = projectionMatrix * mv;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "varying float vShade;",
        "varying vec3 vColor;",
        "varying float vFade;",
        "varying float vHole;",
        "uniform float uScatter;",
        "uniform float uColorMix;",
        "void main(){",
        "  vec2 uv = gl_PointCoord - 0.5;",
        "  float d = length(uv);",
        "  float alpha = smoothstep(0.5, 0.43, d);",
        /* v8 MEDIUM ramp: between v6 solid black and v7 washed 0.16 —
           darkest 0.07 (near-black only in deepest shadow), light end
           0.72, linear shade so midtones keep presence. */
        "  vec3 bw = mix(vec3(0.72), vec3(0.07), vShade);",
        /* v12: the SAME particles carry true sampled RGB; hover mixes
           B&W -> color in place, dispersion continues while colored */
        "  vec3 col = mix(bw, vColor, uColorMix);",
        "  float a = alpha * (0.86 + vShade * 0.14) * vFade * (1.0 - uScatter * 0.55) * (1.0 - vHole * 0.20);",
        "  if (a < 0.004) discard;",
        "  gl_FragColor = vec4(col, a);",
        "}"
      ].join("\n")
    });

    var points = new THREE.Points(geo, mat);
    var group = new THREE.Group();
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
          x0: vw * (vw > 1024 ? 0.53 : 0.47), x1: vw * 0.945,
          y0: metaR.bottom - heroR.top + 18,
          y1: h1R.bottom - heroR.top
        };
      } else {
        zone = {
          x0: vw * 0.09, x1: vw * 0.91,
          y0: 92,
          y1: metaR.top - heroR.top - 24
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
    var dispP = -1;
    function journey(dt) {
      var sy = window.scrollY || 0;
      var p;
      var slotCx = heroBox.cx, slotCy = heroBox.cyDoc - sy, slotW = heroBox.w;
      if (slot) {
        var img = slot.querySelector("img") || slot;
        var r = img.getBoundingClientRect();
        /* B is tall/full-body and fitted inside A's box in the shader, so
           its on-screen height = boxW / aspectA and width = height*aspectB.
           Pick the largest height the slot + viewport allow. */
        var wantH = Math.min(r.height, r.width / aspectB, vh * 0.9);
        slotCx = r.left + r.width / 2;
        slotCy = r.top + r.height - wantH / 2;
        slotW = wantH * aspectA;
        var slotDocCy = slotCy + sy;
        var endScroll = Math.max(slotDocCy - vh * 0.52, 1);
        p = clamp01(sy / endScroll);
      } else {
        p = clamp01(sy / (vh * 0.72));
      }
      /* damped journey progress: scatter/morph glide with the scroll
         (Lenis already eases scrollY; this removes any residual step) */
      if (dispP < 0) dispP = p;
      dispP += (p - dispP) * (1 - Math.exp(-(dt || 0.016) * 9));
      if (Math.abs(p - dispP) < 0.0004) dispP = p;
      p = dispP;
      var e = smooth(0, 1, p);
      var aCx = heroBox.cx, aCy = heroBox.cyDoc - sy;
      var cx = aCx + (slotCx - aCx) * e;
      var cy = aCy + (slotCy - aCy) * e;
      var boxW = heroBox.w + (slotW - heroBox.w) * e;
      group.scale.setScalar((boxW * wpp) / W);
      group.position.set((cx - vw / 2) * wpp, (vh / 2 - cy) * wpp, 0);
      uniforms.uSize.value = Math.max(11, Math.min(22, 20.5 * (boxW / 620)));
      var bell = Math.pow(Math.sin(Math.PI * p), 1.25);
      uniforms.uScatter.value = Math.min(1.35, bell * (1 + scrollVelBoost));
      uniforms.uMorph.value = smooth(0.3, 0.92, p);
      return p;
    }

    var mx = 0, my = 0, smx = 0, smy = 0;
    var lastMouseT = 0, prevHit = null;
    var clockT = new THREE.Clock();
    var trailIdx = 0, lastTrail = null;
    var colorTarget = 0;
    var targetMouse = new THREE.Vector2(99, 99);
    var tmpV = new THREE.Vector3(), tmpDir = new THREE.Vector3();
    function pointerMove(clientX, clientY) {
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
      if (!lastTrail || Math.hypot(lx - lastTrail.x, ly - lastTrail.y) > 0.032) {
        var spd = lastTrail
          ? Math.min(Math.hypot(lx - lastTrail.x, ly - lastTrail.y) / Math.max(tNow - lastTrail.t, 0.008), 6)
          : 0;
        uniforms.uTrail.value[trailIdx].set(lx, ly, tNow, spd);
        uniforms.uTrailVel.value[trailIdx].set(
          lastTrail ? Math.max(-1.4, Math.min(1.4, (lx - lastTrail.x) * 2.2)) : 0,
          lastTrail ? Math.max(-1.4, Math.min(1.4, (ly - lastTrail.y) * 2.2)) : 0);
        trailIdx = (trailIdx + 1) % 24;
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
    }
    if (fine) window.addEventListener("mousemove", function (e) {
      pointerMove(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener("mouseleave", function () { colorTarget = 0; });
    /* touch: finger drag disperses along its path, release reforms.
       Passive listeners + no preventDefault — page scroll stays native;
       dispersion simply follows the touch point during scroll/drag. */
    function onTouch(e) {
      if (e.touches && e.touches[0]) pointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", function () {
      lastMouseT = 0; /* head repel releases; trail decays -> reform */
      colorTarget = 0;
      prevHit = null; lastTrail = null;
    }, { passive: true });
    window.addEventListener("touchcancel", function () {
      lastMouseT = 0; colorTarget = 0; prevHit = null; lastTrail = null;
    }, { passive: true });

    var running = true;
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(frame);
    });

    var lastFrameT = 0;
    function frame() {
      if (!running) return;
      requestAnimationFrame(frame);
      var t = clockT.getElapsedTime();
      /* dt-based exponential damping: identical buttery motion at
         30/60/120Hz, no frame-rate-dependent jitter or pop */
      var dt = Math.min(Math.max(t - lastFrameT, 0.0001), 0.05);
      lastFrameT = t;
      function damp(rate) { return 1 - Math.exp(-dt * rate); }
      uniforms.uTime.value = t;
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
      /* head repel glides to the cursor instead of jumping per event */
      uniforms.uMouse.value.lerp(targetMouse, damp(18));
      /* B&W <-> color crossfade ~600ms, same particles throughout */
      var cRate = colorTarget > uniforms.uColorMix.value ? 4.6 : 3.6;
      uniforms.uColorMix.value += (colorTarget - uniforms.uColorMix.value) * damp(cRate);
      if (Math.abs(colorTarget - uniforms.uColorMix.value) < 0.002) uniforms.uColorMix.value = colorTarget;
      journey(dt);
      smx += (mx - smx) * damp(2.4);
      smy += (my - smy) * damp(2.4);
      var sway = 1 - uniforms.uMorph.value * 0.88;
      group.rotation.y = (Math.sin(t * 0.24) * 0.035 + smx * 0.08) * sway;
      group.rotation.x = (Math.sin(t * 0.19) * 0.022 - smy * 0.07) * sway;
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }

})();

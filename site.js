/* AUTUMN* — site behaviour: preloader, page transitions, cursor, word reveal, cassette tilt. */
(function () {
    'use strict';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* Preloader (home only, once per session) */
    var pre = document.querySelector('.preloader');
    if (pre) {
        var seen = false;
        try { seen = sessionStorage.getItem('autumn-seen') === '1'; sessionStorage.setItem('autumn-seen', '1'); } catch (e) {}
        if (seen || reduce) { pre.classList.add('is-gone'); document.body.classList.remove('has-preloader'); }
        else { setTimeout(function () { pre.classList.add('is-gone'); }, 3200); }
    }

    /* Page transition: quick fade out before following an internal link */
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        var href = a.getAttribute('href');
        if (!href || href.charAt(0) === '#' || a.target === '_blank' || /^(mailto:|tel:|https?:)/.test(href)) return;
        if (reduce) return;
        e.preventDefault();
        document.body.classList.add('is-leaving');
        setTimeout(function () { location.href = a.href; }, 320);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) document.body.classList.remove('is-leaving'); });

    /* Cursor follower */
    if (fine && !reduce) {
        var c = document.createElement('div');
        c.className = 'cursor'; c.setAttribute('aria-hidden', 'true');
        document.body.appendChild(c);
        var x = 0, y = 0, tx = 0, ty = 0;
        window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; c.classList.add('on'); });
        document.addEventListener('pointerleave', function () { c.classList.remove('on'); });
        (function loop() { x += (tx - x) * 0.2; y += (ty - y) * 0.2; c.style.transform = 'translate(' + x + 'px,' + y + 'px)'; requestAnimationFrame(loop); })();
        document.addEventListener('pointerover', function (e) {
            c.classList.toggle('big', !!(e.target.closest && e.target.closest('.index-list a, .big-link, .cassette-stage, .cassette-wrap, .carousel-item, .drum-pad')));
        });
    }

    /* Word-by-word reveal tied to scroll */
    var st = document.querySelector('.statement-text');
    if (st) {
        var words = st.textContent.trim().split(/\s+/);
        st.setAttribute('aria-label', st.textContent.trim());
        st.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
        var spans = st.querySelectorAll('.w');
        var update = function () {
            var r = st.getBoundingClientRect(), vh = window.innerHeight;
            var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
            var n = Math.round(p * spans.length);
            for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('on', i < n || reduce);
        };
        window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); update();
    }

    /* Cassette tilt toward the pointer */
    if (fine && !reduce) {
        document.querySelectorAll('.cassette-stage, .cassette-wrap').forEach(function (box) {
            var img = box.querySelector('img');
            box.addEventListener('pointermove', function (e) {
                var r = box.getBoundingClientRect();
                var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
                img.style.setProperty('--ry', (px * 10).toFixed(2) + 'deg');
                img.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
            });
            box.addEventListener('pointerleave', function () { img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg'); });
        });
    }

    /* Thin scroll-progress line */
    var bar = document.createElement('div');
    bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var prog = function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.setProperty('--p', h > 0 ? Math.min(1, window.scrollY / h).toFixed(4) : 0);
    };
    window.addEventListener('scroll', prog, { passive: true }); window.addEventListener('resize', prog); prog();

    /* Marquee: duplicate content so the loop is seamless */
    document.querySelectorAll('.marquee-track').forEach(function (t) { t.innerHTML += t.innerHTML; });
})();


/* AUTUMN* extras: cursor, magnetic links, tilt */
(function () {
    'use strict';
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;

    var c = document.createElement('div'); c.className = 'cursor'; document.body.appendChild(c);
    var x = 0, y = 0, cx = 0, cy = 0;
    document.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; c.classList.add('on'); });
    document.addEventListener('mouseleave', function () { c.classList.remove('on'); });
    (function loop() { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; c.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', function (e) { c.classList.toggle('big', !!(e.target.closest && e.target.closest('a, button, video, .carousel-item'))); });

    function magnet(el, strength) {
        el.addEventListener('mousemove', function (e) {
            var r = el.getBoundingClientRect();
            el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * strength) + 'px,' + ((e.clientY - r.top - r.height / 2) * strength) + 'px)';
        });
        el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    }
    document.querySelectorAll('.cta-link').forEach(function (el) { magnet(el, 0.25); });

    document.querySelectorAll('.member-photo').forEach(function (el) {
        el.addEventListener('mousemove', function (e) {
            var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
            el.style.transform = 'perspective(900px) rotateY(' + (px * 10) + 'deg) rotateX(' + (-py * 10) + 'deg) translateZ(0)';
        });
        el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
})();

/* ==========================================================================
   Floating stars and circles — a handful that drift around the HERO only.
   They live in a layer that covers the first (hero) section of the page, wrap
   around that layer's edges and scroll away with the hero, so the rest of the
   page stays clean. Move the cursor or a finger into one and it is pushed away
   (stars also spin); click or tap inside the hero for a small burst.
   Difference blend, so overlaps flip colour. Edit SHAPES to change count/size.
   ========================================================================== */
(function () {
    'use strict';
    if (window.__autumnStars) return; window.__autumnStars = true;
    var main = document.querySelector('main');
    var hero = main && main.querySelector('.home-hero, .page-hero');
    if (!hero) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // [shape, size px] — fewer, calmer shapes; phones get even fewer
    var SHAPES = window.innerWidth < 700
        ? [['star', 34], ['dot', 26], ['star', 24], ['dot', 14]]
        : [['star', 46], ['dot', 52], ['star', 30], ['dot', 18], ['star', 62], ['dot', 32]];

    var layer = document.createElement('div');
    layer.className = 'float-layer'; layer.setAttribute('aria-hidden', 'true');
    main.insertBefore(layer, main.firstChild);
    var W = 0, H = 0;
    function measure() {
        // the layer spans the full width of <main> and the height from the top of main to the bottom of the hero
        H = hero.offsetTop + hero.offsetHeight; W = main.clientWidth;
        layer.style.height = H + 'px';
    }
    measure();
    function rnd(a, b) { return a + Math.random() * (b - a); }

    var stars = SHAPES.map(function (sh, i) {
        var size = sh[1], dot = sh[0] === 'dot', node;
        if (dot) { node = document.createElement('div'); node.className = 'float-dot'; node.style.width = node.style.height = size + 'px'; }
        else { node = new Image(); node.src = 'assets/star-diff.png'; node.alt = ''; node.draggable = false; node.className = 'float-star'; node.style.width = size + 'px'; }
        layer.appendChild(node);
        var base = rnd(0.08, 0.24), ang = rnd(0, Math.PI * 2);
        var s = { img: node, s: size, spin: !dot, x: rnd(0, W), y: rnd(0, H), bx: Math.cos(ang) * base, by: Math.sin(ang) * base,
                  vx: 0, vy: 0, r: rnd(0, 360), av: 0, bav: dot ? 0 : rnd(-0.18, 0.18) };
        s.vx = s.bx; s.vy = s.by;
        setTimeout(function () { node.classList.add('on'); }, 400 + i * 160);
        return s;
    });
    function place(s) { s.img.style.transform = 'translate3d(' + (s.x - s.s / 2).toFixed(1) + 'px,' + (s.y - s.s / 2).toFixed(1) + 'px,0) rotate(' + s.r.toFixed(1) + 'deg)'; }
    stars.forEach(place);
    if (reduce) return;

    var px = -9999, py = -9999, lpx = -9999, lpy = -9999, pspeed = 0, visible = true, running = false;
    window.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; }, { passive: true });
    document.addEventListener('pointerleave', function () { px = py = -9999; });
    window.addEventListener('resize', function () { measure(); stars.forEach(function (s) { if (s.x > W) s.x = rnd(0, W); if (s.y > H) s.y = rnd(0, H); }); });
    window.addEventListener('pointerdown', function (e) {
        var r = layer.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top;
        if (cy < 0 || cy > H) return;
        stars.forEach(function (s) {
            var dx = s.x - cx, dy = s.y - cy, d = Math.hypot(dx, dy) || 1, R = 220;
            if (d < R) { var f = (1 - d / R) * 7; s.vx += dx / d * f; s.vy += dy / d * f; if (s.spin) s.av += (Math.random() < 0.5 ? -1 : 1) * f * 0.6; }
        });
    }, { passive: true });

    // only animate while the hero is on screen
    function start() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(layer);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden && visible) start(); });

    var last = performance.now();
    function frame(now) {
        if (!visible || document.hidden) { running = false; return; }
        var dt = Math.min(2.5, (now - last) / 16.667); last = now;
        var r = layer.getBoundingClientRect(), lx = px - r.left, ly = py - r.top;
        var inside = px > -9000;
        var moved = (inside && lpx > -9000) ? Math.hypot(px - lpx, py - lpy) / dt : 0;
        pspeed += (moved - pspeed) * 0.25; lpx = px; lpy = py;
        for (var i = 0; i < stars.length; i++) {
            var s = stars[i], dx = s.x - lx, dy = s.y - ly, d = Math.hypot(dx, dy) || 1, R = s.s * 0.6 + 80;
            if (inside && d < R) {
                var f = Math.pow(1 - d / R, 2) * (0.5 + Math.min(pspeed, 40) / 18);
                s.vx += dx / d * f * dt; s.vy += dy / d * f * dt;
                if (s.spin) s.av += ((dx * (ly - s.y)) > 0 ? 1 : -1) * f * 0.7 * dt;
            }
            s.vx += (s.bx - s.vx) * 0.02 * dt; s.vy += (s.by - s.vy) * 0.02 * dt;
            s.av += (s.bav - s.av) * 0.02 * dt;
            var sp = Math.hypot(s.vx, s.vy); if (sp > 8) { s.vx *= 8 / sp; s.vy *= 8 / sp; }
            if (s.av > 8) s.av = 8; else if (s.av < -8) s.av = -8;
            s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.av * dt;
            var m = s.s * 0.8;
            if (s.x < -m) s.x = W + m; else if (s.x > W + m) s.x = -m;
            if (s.y < -m) s.y = H + m; else if (s.y > H + m) s.y = -m;
            place(s);
        }
        requestAnimationFrame(frame);
    }
    start();
})();

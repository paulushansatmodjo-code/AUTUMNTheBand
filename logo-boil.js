/* AUTUMN* — stop-motion "boil" for the logo.
   Cycles through 8 hand-jittered frames at an uneven ~8-10 fps, like cut-out animation shot on twos.
   Each <img class="logo-boil"> may set data-frames="folder" (default: logo-frames).
   Respects prefers-reduced-motion (logo stays still). */
(function () {
    'use strict';
    var logos = Array.prototype.slice.call(document.querySelectorAll('img.logo-boil'));
    if (!logos.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var COUNT = 8, cache = {};

    function load(dir) {
        if (cache[dir]) return cache[dir];
        var srcs = [], loads = [];
        for (var i = 1; i <= COUNT; i++) {
            var im = new Image();
            im.src = dir + '/f' + i + '.png';
            srcs.push(im.src);
            loads.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve());
        }
        return (cache[dir] = { srcs: srcs, ready: Promise.all(loads) });
    }

    logos.forEach(function (img) {
        var set = load(img.getAttribute('data-frames') || 'logo-frames');
        set.ready.then(function () {
            var last = -1, visible = true;
            if ('IntersectionObserver' in window) {
                new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(img);
            }
            (function step() {
                if (visible && !document.hidden) {
                    var n;
                    do { n = Math.floor(Math.random() * COUNT); } while (n === last);
                    last = n;
                    img.src = set.srcs[n];
                }
                setTimeout(step, 100 + Math.random() * 50 + (Math.random() < 0.2 ? 120 : 0));
            })();
        });
    });
})();

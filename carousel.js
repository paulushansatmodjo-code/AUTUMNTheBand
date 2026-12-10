/* AUTUMN* — centred carousel. Markup: [data-carousel] > .carousel-viewport > .carousel-track > items,
   plus .carousel-prev / .carousel-next. Clicking an item centres it and fires "carousel-pick". */
(function () {
    'use strict';
    document.querySelectorAll('[data-carousel]').forEach(function (root) {
        var vp = root.querySelector('.carousel-viewport');
        var track = root.querySelector('.carousel-track');
        var items = Array.prototype.slice.call(track.children);
        var prev = root.querySelector('.carousel-prev');
        var next = root.querySelector('.carousel-next');
        var i = Number(root.dataset.start || 0);

        function layout() {
            var it = items[i];
            var center = it.offsetLeft + it.offsetWidth / 2;
            track.style.transform = 'translateX(' + (vp.clientWidth / 2 - center) + 'px)';
            items.forEach(function (el, k) {
                el.classList.toggle('is-active', k === i);
                el.setAttribute('aria-current', k === i ? 'true' : 'false');
            });
            prev.disabled = i === 0;
            next.disabled = i === items.length - 1;
        }
        function go(n, fire) {
            i = Math.max(0, Math.min(items.length - 1, n));
            layout();
            if (fire) root.dispatchEvent(new CustomEvent('carousel-pick', { detail: { index: i, item: items[i] } }));
            else root.dispatchEvent(new CustomEvent('carousel-move', { detail: { index: i, item: items[i] } }));
        }

        items.forEach(function (el, k) { el.addEventListener('click', function () { go(k, true); }); });
        prev.addEventListener('click', function () { go(i - 1, false); });
        next.addEventListener('click', function () { go(i + 1, false); });
        root.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { go(i - 1, false); e.preventDefault(); }
            if (e.key === 'ArrowRight') { go(i + 1, false); e.preventDefault(); }
        });

        var x0 = null;
        vp.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
        vp.addEventListener('pointerup', function (e) {
            if (x0 === null) return;
            var dx = e.clientX - x0; x0 = null;
            if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1), false);
        });

        window.addEventListener('resize', layout);
        window.addEventListener('load', layout);
        layout();
        go(i, false);
    });
})();

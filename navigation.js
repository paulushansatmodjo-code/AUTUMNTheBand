/* AUTUMN* — navigation, dropdowns, active page, scroll reveal.
   (navigation.js was referenced by every page but was not in the upload.) */
(function () {
    'use strict';
    var burger = document.getElementById('hamburger');
    var links = document.getElementById('nav-links');
    var dropdowns = Array.prototype.slice.call(document.querySelectorAll('.dropdown'));

    function closeDropdowns(except) {
        dropdowns.forEach(function (d) {
            if (d === except) return;
            d.classList.remove('open');
            var b = d.querySelector('.dropbutton');
            if (b) b.setAttribute('aria-expanded', 'false');
        });
    }

    if (burger && links) {
        burger.addEventListener('click', function () {
            var open = links.classList.toggle('open');
            links.classList.toggle('mobile-menu', open);
            burger.setAttribute('aria-expanded', String(open));
        });
    }

    dropdowns.forEach(function (d) {
        var b = d.querySelector('.dropbutton');
        if (!b) return;
        b.addEventListener('click', function (e) {
            e.preventDefault();
            var open = !d.classList.contains('open');
            closeDropdowns(d);
            d.classList.toggle('open', open);
            b.setAttribute('aria-expanded', String(open));
        });
    });

    document.addEventListener('click', function (e) {
        if (!e.target.closest('.dropdown')) closeDropdowns(null);
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeDropdowns(null);
    });

    /* Highlight the current page / section */
    var file = (location.pathname.split('/').pop() || 'index.html');
    var sections = {
        'BandIntro.html': 0, 'Members.html': 0, 'PhotoGallery.html': 0, 'Founder.html': 0, 'Company.html': 0,
        'InteractiveInstruments.html': 1, 'SendMap.html': 1,
        'NextGig.html': 2, 'RockstarsPlaylist.html': 2, 'CTA.html': 2, 'Adress.html': 2
    };
    if (file === 'index.html') {
        var home = document.querySelector('[data-page="home"]');
        if (home) home.classList.add('active');
    } else if (file === 'Contact.html') {
        var c = document.querySelector('[data-page="contact"]');
        if (c) c.classList.add('active');
    } else if (sections.hasOwnProperty(file)) {
        var d = dropdowns[sections[file]];
        if (d) d.classList.add('current-section');
        var btn = d && d.querySelector('.dropbutton');
        if (btn) btn.classList.add('active');
    }

    /* Nav text colour: cream over dark sections (home photo, navy panels, footer), navy elsewhere */
    var header = document.querySelector('.site-header');
    if (header) {
        var darkSel = '.home-hero.has-photo, .highlight-panel, .site-footer';
        var tone = function () {
            var y = 34, dark = false;
            document.querySelectorAll(darkSel).forEach(function (el) {
                var r = el.getBoundingClientRect();
                if (r.top <= y && r.bottom >= y) dark = true;
            });
            header.classList.toggle('on-dark', dark);
            header.classList.toggle('is-scrolled', window.pageYOffset > 8);
        };
        window.addEventListener('scroll', tone, { passive: true });
        window.addEventListener('resize', tone);
        window.addEventListener('load', tone);
        tone();
    }

    /* Scroll reveal */
    var items = document.querySelectorAll('.scroll-reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('show'); io.unobserve(en.target); }
            });
        }, { threshold: 0.12 });
        items.forEach(function (el) { io.observe(el); });
    } else {
        items.forEach(function (el) { el.classList.add('show'); });
    }
})();

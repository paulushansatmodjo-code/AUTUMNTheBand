/* AUTUMN* - YouTube embeds that load on click.
   Each .yt link shows a thumbnail and a play button. Clicking swaps it for the real player,
   so the page does not download seven players up front. Without JavaScript the link just opens YouTube. */
(function () {
    document.querySelectorAll('a.yt[data-yt]').forEach(function (a) {
        a.addEventListener('click', function (e) {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            var f = document.createElement('iframe');
            f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0&playsinline=1';
            f.title = a.dataset.title || 'YouTube video';
            f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            f.allowFullscreen = true;
            f.referrerPolicy = 'strict-origin-when-cross-origin';
            a.replaceWith(f);
            f.classList.add('yt-frame');
            f.parentNode.classList.add('is-playing');
        });
    });
})();

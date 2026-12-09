/* ---- Loading skeletons: only for media that is genuinely slow.
   The 200ms clock starts when the item is actually on (or about to be on) screen, so cached or fast loads never show one. ---- */
(function () {
    var DELAY = 200;
    var hasIO = 'IntersectionObserver' in window;
    function isLoaded(m) { return m.tagName === 'IMG' ? (m.complete && m.naturalWidth > 0) : m.dataset.loaded === '1'; }
    function arm(box, media, dark) {
        if (!box || isLoaded(media)) return;
        box.classList.add('skel-host');
        if (dark) box.classList.add('skel--dark');
        var t = null, finished = false;
        function done() { finished = true; if (t) clearTimeout(t); box.classList.remove('skel'); media.dataset.loaded = '1'; }
        media.addEventListener('load', done, { once: true });
        media.addEventListener('error', done, { once: true });
        function startClock() { if (!finished && !t) { t = setTimeout(function () { if (!finished && !isLoaded(media)) box.classList.add('skel'); }, DELAY); setTimeout(done, 15000); } }
        if (hasIO) {
            var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); startClock(); } }, { rootMargin: '0px 0px 0px 0px' });
            io.observe(box);
        } else startClock();
    }
    document.querySelectorAll('.clinic-slide img, .about-portrait img, .figure-frame img, .practice-image img, .tech-image img').forEach(function (img) { arm(img.parentElement, img, false); });

    /* Map: the Google map is heavy, so it only starts loading shortly before it scrolls into view */
    document.querySelectorAll('.map-container:not(.nd-map) iframe[data-src]').forEach(function (f) {
        var box = f.parentElement; box.classList.add('skel-map');
        arm(box, f, !!f.closest('#contact'));
        function go() { if (!f.src) f.src = f.dataset.src; }
        if (hasIO) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '700px 0px' }); io.observe(box); }
        else go();
    });
    document.querySelectorAll('.video-wrapper iframe').forEach(function (f) { arm(f.parentElement, f, false); });
})();

/* ---- Polish layer: shared-element page transitions, origin-aware review pop-up, a calm tap confirmation ---- */
(function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* 1. Shared element: the treatment card's title travels into the new page's headline */
    var SEL = 'a.treatment-link, a.t-card--link';
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest(SEL);
        if (!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
        var title = a.querySelector('h3, h4');
        if (!title) return;
        document.querySelectorAll('[style*="view-transition-name"]').forEach(function (el) { el.style.viewTransitionName = ''; });
        title.style.viewTransitionName = 't-title';
        try { sessionStorage.setItem('vt-title', '1'); } catch (err) {}
    });
    /* on arrival: hand the headline over from the travelling title, so it doesn't also play its word reveal */
    try {
        if (sessionStorage.getItem('vt-title') === '1') {
            sessionStorage.removeItem('vt-title');
            var h = document.querySelector('.treatment-hero h1.page-title');
            if (h) { h.classList.remove('split-reveal'); h.classList.add('vt-target'); }
        }
    } catch (err) {}
    window.addEventListener('pageshow', function (e) { /* coming back with the back button: clear the name so it can travel again */
        if (e.persisted) document.querySelectorAll('[style*="view-transition-name"]').forEach(function (el) { el.style.viewTransitionName = ''; });
    });

    /* 2. Review pop-up grows out of the card you tapped, and folds back into it */
    var overlay = document.getElementById('review-modal-overlay'), content = document.getElementById('review-modal-content');
    if (overlay && content && window.gsap && !reduce) {
        var origin = null;
        function fromCard() {
            var c = origin.getBoundingClientRect(), m = content.getBoundingClientRect();
            return { x: (c.left + c.width / 2) - (m.left + m.width / 2), y: (c.top + c.height / 2) - (m.top + m.height / 2), scaleX: c.width / m.width, scaleY: c.height / m.height };
        }
        document.addEventListener('click', function (e) {
            var btn = e.target.closest && e.target.closest('.read-full-story-btn');
            if (!btn) return;
            origin = btn.closest('.review-item-summary');
            requestAnimationFrame(function () {
                if (!origin) return;
                content.classList.add('flip-open');
                var f = fromCard();
                gsap.fromTo(content, { x: f.x, y: f.y, scaleX: f.scaleX, scaleY: f.scaleY, opacity: 0.4, borderRadius: 22 },
                    { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, borderRadius: 18, duration: 0.75, ease: 'expo.out' });
            });
        }, true);
        function close(ev) {
            if (!origin || !overlay.classList.contains('visible')) return;
            var f = fromCard(), card = origin; origin = null;
            gsap.to(content, { x: f.x, y: f.y, scaleX: f.scaleX, scaleY: f.scaleY, opacity: 0, duration: 0.45, ease: 'power3.in',
                onComplete: function () { gsap.set(content, { clearProps: 'all' }); content.classList.remove('flip-open'); } });
            card.focus && card.focus({ preventScroll: true });
        }
        document.getElementById('review-modal-close') && document.getElementById('review-modal-close').addEventListener('click', close, true);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); }, true);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); }, true);
    }

    /* 3. A calm closing moment: a small confirmation when someone taps to WhatsApp or call */
    var toast;
    function say(msg) {
        if (!toast) { toast = document.createElement('div'); toast.className = 'nd-toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); document.body.appendChild(toast); }
        toast.textContent = msg; toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show');
        clearTimeout(toast._t); toast._t = setTimeout(function () { toast.classList.remove('show'); }, 2600);
    }
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
        var href = a.getAttribute('href');
        if (/wa\.me|whatsapp\.com/.test(href)) say('Opening WhatsApp\u2026');
        else if (/^tel:/.test(href)) say('Calling Nurture Dental\u2026');
    });
})();

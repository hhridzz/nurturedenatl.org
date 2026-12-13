/* Nurture Dental: scripts shared by every page */

// ── STATS COUNTER ──
function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    if (!isFinite(target)) return;
    // data-decimals forces a fixed number of decimal places (a 5.0 Google rating
    // should not render as a bare "5"); otherwise decimals follow the target.
    const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : (target % 1 !== 0 ? 1 : 0);
    const isDecimal = decimals > 0;
    // data-suffix keeps the final string identical to the one already in the HTML,
    // so the counter lands on exactly what a crawler or a no-JS visitor reads.
    const suffix = el.dataset.suffix || '';
    const finalText = (isDecimal ? target.toFixed(decimals) : target.toLocaleString('en-IN')) + suffix;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = finalText;
        return;
    }
    const duration = 1800;
    const start = performance.now();
    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = eased * target;
        el.textContent = isDecimal ? current.toFixed(decimals) : Math.floor(current).toLocaleString('en-IN');
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = finalText;
    }
    requestAnimationFrame(update);
}

document.addEventListener('DOMContentLoaded', function() {
    if (window.AOS) {
        AOS.init({
            duration: 650,
            easing: 'ease-out-quart',
            once: true,
            offset: 0,
            disable: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        });
    }

    const customCursor = document.querySelector('.custom-cursor');
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) {
        document.body.classList.add('touch-device');
    } else {
        document.body.classList.remove('touch-device');
        // Cursor glides after the pointer (eased follow) instead of snapping to it.
        let cx = -100, cy = -100, tx = -100, ty = -100, cursorLive = false;
        document.addEventListener('mousemove', function(e) {
            tx = e.clientX; ty = e.clientY;
            if (!cursorLive) { cx = tx; cy = ty; cursorLive = true; requestAnimationFrame(glide); }
        });
        function glide() {
            cx += (tx - cx) * 0.22;
            cy += (ty - cy) * 0.22;
            if (customCursor) {
                customCursor.style.left = cx.toFixed(1) + 'px';
                customCursor.style.top = cy.toFixed(1) + 'px';
            }
            requestAnimationFrame(glide);
        }
        // Delegated, so buttons created later (such as review cards) get the pointer state too.
        const hoverSel = 'a, button, input, textarea, .review-item-summary, #review-modal-close';
        document.addEventListener('mouseover', e => {
            if (customCursor && e.target.closest && e.target.closest(hoverSel)) customCursor.classList.add('pointer');
        });
        document.addEventListener('mouseout', e => {
            if (customCursor && e.target.closest && e.target.closest(hoverSel)) customCursor.classList.remove('pointer');
        });
    }

    // ── REVIEWS (home shows the first few via data-limit, the reviews page shows all) ──
    const reviewsData = [
        { name: "Gunjan M.", stars: 5, jist: "An amazing experience with Dr. Ami. She gives the best and most genuine advice... thoroughly professional.", fullText: "It has been an amazing experience with Dr Ami in my treatment of cavities and the braces procedure. My mom too had visiting her and we are fully satisfied with the experience we’ve had. She gives the best and genuine advice on the procedures and is a through professional." },
        { name: "Bansari S.", stars: 5, jist: "Dr. Ami is a fabulous dentist and a natural with children, making them feel completely comfortable.", fullText: "Dr Ami is a fab dentist. She’s a natural with children making them feel comfortable of the whole process by talking to them. She has always the best in mind for her patients providing latest innovations. I am very happy with services provided at the clinic and the consultants attached to the clinic." },
        { name: "Niketha N.", stars: 5, jist: "Thank you, Dr. Ami, for taking such good care. The entire staff was friendly and caring. My smile is even brighter!", fullText: "Thank you, Dr. Ami for taking such good care of my dental procedures. The entire staff was friendly and caring. Reasonably priced and amazing work! Now my SMILE is even more brighter😁." },
        { name: "Rohan M.", stars: 5, jist: "Changed my perspective on dental visits. The clinic is so calming, and Dr. Ami's expertise is top-notch.", fullText: "I was always hesitant about dental visits, but Dr. Ami and her team completely changed my perspective. The clinic is so modern and calming, and Dr. Ami's expertise in cosmetic dentistry gave me the smile I only dreamed of. Highly recommend!" },
        { name: "Priya S.", stars: 5, jist: "Nurture Dental is the best! Dr. Ami is incredibly skilled and explains everything so clearly. My kids love it.", fullText: "Nurture Dental is the best! Dr. Ami is incredibly skilled and explains everything so clearly. My kids actually look forward to their appointments. The whole team is fantastic and makes you feel like family." },
        { name: "Sameer J.", stars: 5, jist: "From routine check-ups to complex procedures, Dr. Ami’s attention to detail is exceptional. A master of her craft.", fullText: "From routine check-ups to complex procedures, Dr. Ami’s attention to detail is exceptional. The clinic environment is very reassuring, and her team ensures you're comfortable throughout. Truly a master of her craft and I couldn't be happier with my results." }
    ];

    const reviewsGrid = document.getElementById('reviewsGrid');
    const modalOverlay = document.getElementById('review-modal-overlay');
    const modalCloseBtn = document.getElementById('review-modal-close');
    const modalReviewerName = document.getElementById('modal-reviewer-name');
    const modalReviewStars = document.getElementById('modal-review-stars');
    const modalReviewText = document.getElementById('modal-review-text');

    function renderStars(count) {
        let starHtml = '';
        for (let i = 0; i < count; i++) {
            starHtml += `<i class="fas fa-star"></i> `;
        }
        return starHtml;
    }

    if (reviewsGrid && modalOverlay) {
        // The review cards now ship inside the HTML, so search engines, AI readers and
        // anyone without JavaScript can read the reviewer, the stars and the summary.
        // Only build them here if a page hasn't got them in its markup.
        let cards = Array.prototype.slice.call(reviewsGrid.querySelectorAll('.review-item-summary'));

        if (!cards.length) {
            const limit = parseInt(reviewsGrid.getAttribute('data-limit'), 10);
            const visibleReviews = limit > 0 ? reviewsData.slice(0, limit) : reviewsData;
            visibleReviews.forEach(review => {
                const itemSummary = document.createElement('div');
                itemSummary.classList.add('review-item-summary');
                itemSummary.setAttribute('data-aos', 'fade-up');
                itemSummary.dataset.full = review.fullText;
                itemSummary.innerHTML = `
                    <div class="review-quote-icon"><i class="fas fa-quote-right"></i></div>
                    <div class="review-header">
                        <span class="reviewer-name">${review.name}</span>
                        <div class="review-stars">${renderStars(review.stars)}</div>
                    </div>
                    <p class="review-jist">"${review.jist}"</p>
                    <button class="read-full-story-btn">Read Full Story <i class="fas fa-arrow-right"></i></button>`;
                reviewsGrid.appendChild(itemSummary);
            });
            cards = Array.prototype.slice.call(reviewsGrid.querySelectorAll('.review-item-summary'));
        }

        // One handler path for both cases: read the card that is actually in the DOM.
        cards.forEach(card => {
            const btn = card.querySelector('.read-full-story-btn');
            if (!btn) return;
            btn.addEventListener('click', () => {
                const nameEl = card.querySelector('.reviewer-name');
                const starCount = card.querySelectorAll('.review-stars .fa-star').length || 5;
                const full = card.dataset.full || (card.querySelector('.review-jist') || {}).textContent || '';
                modalReviewerName.textContent = nameEl ? nameEl.textContent.trim() : '';
                modalReviewStars.innerHTML = renderStars(starCount);
                modalReviewText.textContent = '';
                const p = document.createElement('p');
                p.textContent = full;
                modalReviewText.appendChild(p);
                document.body.classList.add('modal-open');
                modalOverlay.classList.add('visible');
            });
        });
    }

    function closeModal() {
        document.body.classList.remove('modal-open');
        if (modalOverlay) modalOverlay.classList.remove('visible');
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (event) => {
            if (event.target === modalOverlay) {
                closeModal();
            }
        });
    }
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('visible')) {
            closeModal();
        }
    });

    const currentYearSpan = document.getElementById('currentYear');
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }

    // ── STATS (home page) ──
    const statItems = document.querySelectorAll('.stat-item');
    if (statItems.length) {
        const statObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    const num = entry.target.querySelector('.stat-number');
                    if (num && !num.dataset.counted) {
                        num.dataset.counted = 'true';
                        animateCounter(num);
                    }
                }
            });
        }, { threshold: 0.3 });

        statItems.forEach((el, i) => {
            el.style.transitionDelay = (i * 0.07) + 's';
            statObserver.observe(el);
        });
    }

    // ── FAQ ACCORDION (services page) ──
    document.querySelectorAll('.faq-question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            const isOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item.open').forEach(openItem => {
                openItem.classList.remove('open');
                openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            });
            if (!isOpen) {
                item.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
            }
        });
    });

    // ── SCROLL PROGRESS BAR ──
    const bar = document.getElementById('scroll-progress-bar');
    if (bar) {
        window.addEventListener('scroll', function() {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            bar.style.width = pct + '%';
        }, { passive: true });
    }
});


/* ==========================================================================
   LUXURY MOTION LAYER (added 7 Nov 2026). Everything here is additive and
   switches itself off for visitors who prefer reduced motion.
   ========================================================================== */
(function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    function ready(fn) {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
        else fn();
    }

    ready(function () {
        // 1. Cursor-following glow on cards
        var glowSel = '.service-card, .tech-item, .pillar-card, .review-item-summary, .t-card, .glance, .contact-card';
        document.querySelectorAll(glowSel).forEach(function (el) { el.classList.add('fx-glow'); });
        if (fine && !reduce) {
            document.addEventListener('pointermove', function (e) {
                var el = e.target.closest && e.target.closest('.fx-glow');
                if (!el) return;
                var r = el.getBoundingClientRect();
                el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                el.style.setProperty('--my', (e.clientY - r.top) + 'px');
            }, { passive: true });

            // 2. Magnetic buttons
            document.addEventListener('pointermove', function (e) {
                var b = e.target.closest && e.target.closest('.btn');
                if (!b) return;
                var r = b.getBoundingClientRect();
                var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
                var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
                b.style.transform = 'translate(' + (dx * 10).toFixed(1) + 'px,' + (dy * 8).toFixed(1) + 'px)';
            }, { passive: true });
            document.addEventListener('pointerout', function (e) {
                var b = e.target.closest && e.target.closest('.btn');
                if (b && !b.contains(e.relatedTarget)) b.style.transform = '';
            });

            // 3. Gentle 3D tilt on illustrations
            document.querySelectorAll('[data-tilt]').forEach(function (wrap) {
                var fig = wrap.querySelector('figure');
                if (!fig) return;
                wrap.addEventListener('pointermove', function (e) {
                    var r = wrap.getBoundingClientRect();
                    var x = (e.clientX - r.left) / r.width - 0.5;
                    var y = (e.clientY - r.top) / r.height - 0.5;
                    fig.style.transform = 'rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 7).toFixed(2) + 'deg)';
                });
                wrap.addEventListener('pointerleave', function () { fig.style.transform = ''; });
            });
        }

        // 4. Word-by-word headline reveal
        function splitWords(node, counter) {
            Array.prototype.slice.call(node.childNodes).forEach(function (child) {
                if (child.nodeType === 3) {
                    var frag = document.createDocumentFragment();
                    child.textContent.split(/(\s+)/).forEach(function (part) {
                        if (!part) return;
                        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
                        var w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
                        var wi = document.createElement('span'); wi.className = 'wi';
                        wi.style.setProperty('--i', counter.n++); wi.textContent = part;
                        w.appendChild(wi); frag.appendChild(w);
                    });
                    node.replaceChild(frag, child);
                } else if (child.nodeType === 1) {
                    splitWords(child, counter);
                }
            });
        }
        var splits = document.querySelectorAll('.split-reveal');
        splits.forEach(function (el) {
            el.setAttribute('aria-label', el.textContent.trim());
            splitWords(el, { n: 0 });
        });

        // 5. Reveal triggers (headline words, illustration curtains, journey progress)
        var revealTargets = document.querySelectorAll('.split-reveal, .reveal-curtain');
        if ('IntersectionObserver' in window && !reduce) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
                });
            }, { threshold: 0 });
            revealTargets.forEach(function (el) { io.observe(el); });
        } else {
            revealTargets.forEach(function (el) { el.classList.add('in'); });
        }

        // 6. Journey: the gold line draws as you scroll and each step lights when reached
        var journeys = document.querySelectorAll('.journey');
        if (journeys.length) {
            var steps = [];
            journeys.forEach(function (j) { j.querySelectorAll('.journey-step').forEach(function (s) { steps.push(s); }); });
            var ticking = false;
            function updateJourneys() {
                ticking = false;
                var vh = window.innerHeight;
                journeys.forEach(function (j) {
                    var r = j.getBoundingClientRect();
                    var p = (vh * 0.62 - r.top) / r.height;
                    j.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
                    j.querySelectorAll('.journey-step').forEach(function (s) {
                        var sr = s.getBoundingClientRect();
                        s.classList.toggle('lit', reduce || sr.top < vh * 0.68);
                    });
                });
            }
            function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(updateJourneys); } }
            window.addEventListener('scroll', onScroll, { passive: true });
            window.addEventListener('resize', onScroll);
            updateJourneys();
        }
    });
})();

/* =====================================================================
   EARTH & GLASS LAYER (preview, Dec 2026)
   ===================================================================== */
(function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

    ready(function () {
        /* 1. Fluted glass over the hero orbs: each rib shows a shifted slice of what is behind it */
        var flutedPanels = document.querySelectorAll('[data-fluted]');
        function buildFluted() {
            flutedPanels.forEach(function (panel) {
                var host = panel.parentElement;
                var hr = host.getBoundingClientRect(), pr = panel.getBoundingClientRect();
                var ribW = window.innerWidth < 768 ? 16 : 22;
                var n = Math.max(6, Math.round(pr.width / ribW));
                var w = pr.width / n;
                panel.innerHTML = '';
                for (var i = 0; i < n; i++) {
                    var f = document.createElement('span');
                    f.className = 'flute';
                    var x = (pr.left - hr.left) + i * w;
                    var shift = w * 1.6; /* each rib bends in the scene from its right */
                    f.style.backgroundSize = hr.width + 'px ' + hr.height + 'px';
                    f.style.backgroundPosition = (-(x + shift)) + 'px ' + (-(pr.top - hr.top) - 6) + 'px';
                    panel.appendChild(f);
                }
            });
        }
        if (flutedPanels.length) { buildFluted(); window.addEventListener('resize', buildFluted); }

        /* 2. Portrait seen through fluted glass that settles and clears as it scrolls in */
        document.querySelectorAll('.fluted-reveal').forEach(function (fig) {
            var img = fig.querySelector('img'); if (!img) return;
            function build() {
                var W = fig.clientWidth, H = fig.clientHeight;
                var iw = img.naturalWidth || W, ih = img.naturalHeight || H;
                var sc = Math.max(W / iw, H / ih), bw = iw * sc, bh = ih * sc;
                var ox = (W - bw) / 2, oy = (H - bh) / 2;
                var n = 14, w = W / n;
                var layer = fig.querySelector('.flute-layer') || document.createElement('div');
                layer.className = 'flute-layer'; layer.innerHTML = '';
                for (var i = 0; i < n; i++) {
                    var f = document.createElement('span'); f.className = 'flute';
                    f.style.backgroundImage = 'url("' + img.currentSrc + '")';
                    f.style.backgroundSize = bw + 'px ' + bh + 'px';
                    var settled = (ox - i * w) + 'px ' + oy + 'px';
                    var bent = (ox - i * w - w * 2.2) + 'px ' + oy + 'px';
                    f.dataset.settled = settled;
                    f.style.backgroundPosition = fig.classList.contains('in') ? settled : bent;
                    layer.appendChild(f);
                }
                fig.appendChild(layer);
            }
            function settle() { fig.classList.add('in'); fig.querySelectorAll('.flute').forEach(function (f) { f.style.backgroundPosition = f.dataset.settled; }); }
            if (img.complete) build(); else img.addEventListener('load', build);
            if (reduce || !('IntersectionObserver' in window)) { settle(); return; }
            var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { setTimeout(settle, 150); io.disconnect(); } }); }, { threshold: 0.45 });
            io.observe(fig);
        });

        /* 5. Blur-in reveals for headings, copy and cards */
        var targets = document.querySelectorAll('main h4, main h2, main h3, .about-intro p, .tech-item, .service-card, .review-item-summary, .stat-item, .hero-content > *');
        if (!targets.length) targets = document.querySelectorAll('section h4, section h2, section h3, .about-intro p, .tech-item, .service-card, .review-item-summary, .hero-content > *');
        if (!reduce && 'IntersectionObserver' in window) {
            var groups = new Map();
            targets.forEach(function (el) {
                if (document.documentElement.classList.contains('gsap-on') && el.matches('.tech-item, .service-card, .stat-item')) return; /* motion.js builds these; two animations fought each other */
                if (el.closest('.tech-item, .service-card, .review-item-summary') && !el.matches('.tech-item, .service-card, .review-item-summary')) return;
                var p = el.parentElement, k = groups.get(p) || 0; groups.set(p, k + 1);
                el.style.setProperty('--d', (el.closest('#hero') ? k * 0.12 : Math.min(k, 3) * 0.08) + 's'); /* capped, so a long list never queues up */
                el.classList.add('blur-reveal');
            });
            var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }); }, { threshold: 0 });
            document.querySelectorAll('.blur-reveal').forEach(function (el) { rio.observe(el); });
        }
    });
})();

/* ---- Live layer v2: cursor glow, dot-wave mesh, moving light sweep ---- */
(function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
    ready(function () {
        /* Cursor-led glow: eases toward the pointer, drifts on its own on touch screens */
        function follow(el, setter) {
            var tx = 0.5, ty = 0.5, x = 0.5, y = 0.5, inside = false, t0 = performance.now();
            if (fine) {
                el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; inside = true; });
                el.addEventListener('pointerleave', function () { inside = false; });
            }
            /* only animate while this section is on screen, the tab is visible and (on touch) the page isn't mid-scroll */
            var visible = true, looping = false, last = 0;
            function tick(now) {
                if (!visible || document.hidden) { looping = false; return; }
                requestAnimationFrame(tick);
                if (!fine && (window.__fxScrolling || now - last < 33)) return; /* touch: ~30fps, frozen while scrolling */
                last = now;
                var k = (now - t0) / 1000;
                if (!inside) { tx = 0.5 + 0.28 * Math.sin(k * 0.23); ty = 0.5 + 0.22 * Math.cos(k * 0.31); }
                x += (tx - x) * 0.05; y += (ty - y) * 0.05;
                setter(x, y, k);
            }
            function start() { if (!looping && visible && !document.hidden) { looping = true; requestAnimationFrame(tick); } }
            if (reduce) { setter(0.5, 0.5, 0); return; }
            if ('IntersectionObserver' in window) {
                new IntersectionObserver(function (es) { es.forEach(function (e) { visible = e.isIntersecting; el.classList.toggle('fx-off', !visible); if (visible) start(); }); }, { rootMargin: '120px 0px' }).observe(el);
            }
            document.addEventListener('visibilitychange', start);
            start();
        }
        /* touch devices: note when the page is scrolling so the live layers can pause and let the browser paint */
        if (!fine) {
            var st;
            window.addEventListener('scroll', function () {
                window.__fxScrolling = true; document.documentElement.classList.add('is-scrolling');
                clearTimeout(st); st = setTimeout(function () { window.__fxScrolling = false; document.documentElement.classList.remove('is-scrolling'); }, 180);
            }, { passive: true });
        }

        var hero = document.getElementById('hero'), atmos = hero && hero.querySelector('.hero-atmos');
        if (hero && atmos) follow(hero, function (x, y) { atmos.style.setProperty('--cx', (x * 100).toFixed(2) + '%'); atmos.style.setProperty('--cy', (y * 100).toFixed(2) + '%'); });

        /* Technology: a dot mesh rolling like fabric in wind, swelling near the cursor */
        var tech = document.getElementById('technology');
        if (tech) {
            var cv = document.createElement('canvas'); cv.className = 'dot-wave'; cv.setAttribute('aria-hidden', 'true');
            tech.insertBefore(cv, tech.firstChild);
            var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0, mx = 0.75, my = 0.4, running = true;
            function size() { W = tech.clientWidth; H = tech.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
            function draw(k) {
                ctx.clearRect(0, 0, W, H);
                var gap = W < 768 ? 15 : 17;
                for (var y = 0; y < H + gap; y += gap) {
                    for (var x = 0; x < W + gap; x += gap) {
                        var nx = x / W, ny = y / H;
                        var z = Math.sin(nx * 4.0 + k * 0.9 + Math.sin(ny * 3.0 + k * 0.5) * 1.6) * 0.55
                              + Math.sin(ny * 5.5 - k * 0.7 + nx * 2.0) * 0.35;
                        var d = Math.hypot(nx - mx, (ny - my) * (H / W));
                        z += Math.exp(-d * d * 60) * 0.9 * Math.cos(d * 40 - k * 3);
                        var band = 0.18 + 0.82 * Math.exp(-Math.pow((nx - 0.68 - 0.12 * Math.sin(ny * 3 + k * 0.4)) * 2.4, 2));
                        var v = Math.max(0, (z + 1) / 2) * band;
                        if (v < 0.08) continue;
                        var px = x + z * 6, py = y + z * 4;
                        ctx.fillStyle = 'rgba(222, 176, 124,' + Math.min(0.95, 0.03 + Math.pow(v, 1.6) * 1.25).toFixed(3) + ')';
                        ctx.beginPath(); ctx.ellipse(px, py, 0.5 + v * 2.6, 0.35 + v * 1.5, 0.5, 0, 6.283); ctx.fill();
                    }
                }
            }
            size(); window.addEventListener('resize', size);
            follow(tech, function (x, y, k) { mx = x; my = y; if (running) draw(k); });
            if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { running = e.isIntersecting; }); }).observe(tech);
            if (reduce) draw(0);
        }

        /* Contact + footer: the S-curve of light. Drawn ONCE, then moved only with GPU transforms and opacity,
           so it stays perfectly smooth on phones, even mid-scroll (nothing is redrawn per frame). */
        var C = 'M1000 260 C 820 300 720 422 560 450 C 380 495 220 550 0 700';
        function sweepMarkup() {
            return '<div class="ls-wrap" aria-hidden="true">' +
                '<div class="ls-layer ls-soft"></div>' +
                '<svg class="ls-layer ls-sharp" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice">' +
                    '<path fill="none" stroke="#fff3e2" stroke-opacity="0.4" stroke-width="0.8" d="' + C + '"/>' +
                    '<path class="ls-spark" fill="none" stroke="#fff6ea" stroke-opacity="0.9" stroke-width="1.6" stroke-linecap="round" pathLength="1000" d="' + C + '"/>' +
                '</svg>' +
            '</div><div class="cursor-glow" aria-hidden="true"></div>';
        }
        function liveSection(sec) {
            sec.insertAdjacentHTML('afterbegin', sweepMarkup());
            var wrap = sec.querySelector('.ls-wrap'), glow = sec.querySelector('.cursor-glow');
            if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { sec.classList.toggle('fx-off', !e.isIntersecting); }); }, { rootMargin: '150px 0px' }).observe(sec);
            if (fine && !reduce) {
                /* desktop: lean toward the cursor, eased by CSS transitions (still transform-only) */
                sec.addEventListener('pointermove', function (e) {
                    var r = sec.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
                    wrap.style.transform = 'translate3d(' + (x * 40).toFixed(1) + 'px,' + (y * 30).toFixed(1) + 'px,0)';
                    glow.style.transform = 'translate3d(' + (e.clientX - r.left - 300).toFixed(0) + 'px,' + (e.clientY - r.top - 300).toFixed(0) + 'px,0)';
                    sec.classList.add('glow-follow');
                });
                sec.addEventListener('pointerleave', function () { wrap.style.transform = ''; sec.classList.remove('glow-follow'); glow.style.transform = ''; });
            }
        }
        var contact = document.getElementById('contact');
        if (contact) liveSection(contact);
        var foot = document.querySelector('footer');
        if (foot) {
            foot.insertAdjacentHTML('afterbegin', '<div class="cursor-glow" aria-hidden="true"></div>');
            var fg = foot.querySelector('.cursor-glow');
            if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { foot.classList.toggle('fx-off', !es[0].isIntersecting); }).observe(foot);
            if (fine && !reduce) {
                foot.addEventListener('pointermove', function (e) { var r = foot.getBoundingClientRect(); fg.style.transform = 'translate3d(' + (e.clientX - r.left - 300).toFixed(0) + 'px,' + (e.clientY - r.top - 300).toFixed(0) + 'px,0)'; foot.classList.add('glow-follow'); });
                foot.addEventListener('pointerleave', function () { foot.classList.remove('glow-follow'); fg.style.transform = ''; });
            }
        }
    });
})();

/* ---- Glass orbs v3: built as layers so light, rim and spill can each move ---- */
(function () {
    function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
    ready(function () {
        document.querySelectorAll('.tech-item').forEach(function (card, i) {
            if (card.querySelector('.glass-orbs')) return;
            card.insertAdjacentHTML('afterbegin',
                '<span class="edge-light" aria-hidden="true"></span>' +
                '<span class="glass-orbs" aria-hidden="true" style="--delay:' + (i * -1.3).toFixed(1) + 's">' +
                    '<span class="orb-spill"></span>' +
                    '<span class="orb-sphere s1"></span>' +
                    '<span class="orb-sphere s2"></span>' +
                    '<span class="orb-iris"></span>' +
                    '<span class="orb-core"></span>' +
                '</span>');
        });
    });
})();

/* ---- Hero silk: a slow, fluid flow of sand, caramel and bronze (WebGL, falls back to the CSS light) ---- */
(function () {
    function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
    ready(function () {
        var cv = document.querySelector('.hero-silk'); if (!cv) return;
        var hero = document.getElementById('hero');
        var gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
        if (!gl) return;
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var touch = !window.matchMedia('(pointer: fine)').matches;
        var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
        var fs = [
            'precision mediump float;',
            'uniform vec2 r;uniform float t;uniform vec2 m;',
            'vec3 sand=vec3(.965,.937,.902),cream=vec3(.941,.882,.808),caramel=vec3(.851,.659,.467),bronze=vec3(.659,.455,.247),ember=vec3(.576,.318,.114);',
            'float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}',
            'void main(){',
            '  vec2 uv=gl_FragCoord.xy/r; vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y)*1.6;',
            '  p+= (m-.5)*.25;',
            '  float s=t*.07;',
            '  for(int i=1;i<7;i++){float fi=float(i);',
            '    p.x+=.55/fi*sin(fi*p.y*.9+s*1.3+.4*fi)+.15*sin(s*.7);',
            '    p.y+=.45/fi*cos(fi*p.x*.8-s+.6*fi);}',
            '  float f=.5+.5*sin(p.x*1.15+p.y*.85);',
            '  float g=.5+.5*sin(p.x*.6-p.y*1.3+1.7);',
            '  vec3 c=mix(sand,cream,smoothstep(.15,.75,f));',
            '  c=mix(c,caramel,smoothstep(.55,1.,f*g)*.85);',
            '  c=mix(c,bronze,smoothstep(.78,1.,f*g)*.55);',
            '  float fold=pow(abs(sin(p.x*1.15+p.y*.85)),14.);',
            '  c+=vec3(1.,.96,.9)*fold*.22;',
            '  float shade=pow(1.-abs(cos(p.x*1.15+p.y*.85)),3.);',
            '  c=mix(c,ember,shade*.08*g);',
            '  c+= (h(gl_FragCoord.xy+fract(t))-.5)*.035;',
            '  gl_FragColor=vec4(c,1.);',
            '}'].join('\n');
        function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; }
        var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs); if (!v || !f) return;
        var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
        gl.useProgram(pr);
        var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
        var scale = touch ? 0.5 : 0.6; /* render soft and small, the silk has no hard edges so it upsamples cleanly */
        function size() { var w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.max(1, Math.round(w * scale)); cv.height = Math.max(1, Math.round(h * scale)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); }
        size(); window.addEventListener('resize', size);
        var mx = .5, my = .5, tx = .5, ty = .5;
        if (!touch) hero.addEventListener('pointermove', function (e) { var rc = hero.getBoundingClientRect(); tx = (e.clientX - rc.left) / rc.width; ty = 1 - (e.clientY - rc.top) / rc.height; });
        var visible = true, looping = false, last = 0, t0 = performance.now() - 20000;
        function draw(now) { mx += (tx - mx) * .03; my += (ty - my) * .03; gl.uniform1f(uT, (now - t0) / 1000); gl.uniform2f(uM, mx, my); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        function tick(now) {
            if (!visible || document.hidden) { looping = false; return; }
            requestAnimationFrame(tick);
            if (window.__fxScrolling || now - last < (touch ? 40 : 24)) return;
            last = now; draw(now);
        }
        function start() { if (!looping && visible && !document.hidden && !reduce) { looping = true; requestAnimationFrame(tick); } }
        draw(performance.now()); cv.classList.add('on');
        if (reduce) return;
        if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(hero);
        document.addEventListener('visibilitychange', start);
        start();
    });
})();

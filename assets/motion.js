/* ---- Motion layer (GSAP): hero headline reveal, staggered card builds, scroll-drawn lines ---- */
(function () {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    if (window.DrawSVGPlugin) gsap.registerPlugin(DrawSVGPlugin);
    var EASE = 'expo.out'; /* one motion curve for the whole site */
    gsap.defaults({ ease: EASE, duration: 1.1 });
    document.documentElement.classList.add('gsap-on');

    /* 1. Hero: headline sweeps in left to right, blurred then sharp; then the copy and buttons follow */
    var h1 = document.querySelector('#hero h1');
    if (h1) {
        var wrap = h1.closest('[data-aos]');
        if (wrap) { wrap.removeAttribute('data-aos'); wrap.removeAttribute('data-aos-duration'); }
        var follow = document.querySelectorAll('#hero .hero-content > p, #hero .hero-buttons > *, #hero .hero-caption');
        h1.classList.add('rv');
        gsap.set(h1, { '--rv': 0 });
        gsap.set(follow, { opacity: 0, y: 22 });
        gsap.timeline({ delay: 0.2 })
            .fromTo(h1, { opacity: 0, y: 26, filter: 'blur(14px)' },
                        { opacity: 1, y: 0, filter: 'blur(0px)', '--rv': 1, duration: 2, onComplete: function () { h1.classList.remove('rv'); gsap.set(h1, { clearProps: 'filter,transform' }); } })
            .to(follow, { opacity: 1, y: 0, stagger: 0.12, duration: 1.2, clearProps: 'transform' }, '-=1.3');
    }

    /* 2. Cards build one after another as they scroll into view */
    var cards = gsap.utils.toArray('.service-card, .tech-item, .t-card, .stat-item');
    cards.forEach(function (c) { c.removeAttribute('data-aos'); c.removeAttribute('data-aos-delay'); });
    if (cards.length) {
        gsap.set(cards, { opacity: 0, y: 36, transition: 'none' }); /* CSS transitions would drag behind GSAP */
        ScrollTrigger.batch(cards, {
            start: 'top 99%', once: true,
            onEnter: function (batch) { gsap.to(batch, { opacity: 1, y: 0, stagger: 0.07, duration: 0.8, overwrite: true, clearProps: 'transform,transition' }); }
        });
    }

    /* 3. The bronze arrows draw themselves in as they arrive */
    gsap.utils.toArray('.arrow-link svg').forEach(function (svg) {
        var strokes = svg.querySelectorAll('line, path');
        if (!strokes.length) return;
        var tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 99%', once: true } });
        if (window.DrawSVGPlugin) {
            tl.from(strokes[0], { drawSVG: '0%', duration: 0.95, ease: 'power2.inOut' })
              .from(Array.prototype.slice.call(strokes, 1), { drawSVG: '0%', duration: 0.55, ease: 'power2.out', stagger: 0.035 }, '-=0.23');
        }
        var label = svg.parentNode.querySelector('.arrow-link__label');
        if (label) tl.from(label, { opacity: 0, x: -14, duration: 0.67 }, '-=0.47');
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

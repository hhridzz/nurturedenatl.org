/* ---- Nurture Dental map: our own quiet, gold-on-cream map of Mumbai (MapLibre + OpenStreetMap data).
   Only the clinic is marked. Falls back to the Google map if anything can't load. ---- */
(function () {
    var CLINIC = [72.859776, 19.026898];
    var GMAPS = 'https://maps.google.com/?cid=13995619348535900375';
    var V = '20261209';
    var boxes = document.querySelectorAll('.nd-map');
    if (!boxes.length) return;

    function fallback(box) {
        if (box.dataset.fallen) return; box.dataset.fallen = '1';
        var f = box.querySelector('iframe[data-src]');
        if (f) { f.addEventListener('load', function () { box.classList.remove('skel'); }, { once: true }); f.src = f.dataset.src; f.hidden = false; }
        var c = box.querySelector('.nd-map__canvas'); if (c) c.remove();
        box.classList.remove('nd-map--live');
    }
    function webglOK() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
    function load(src, isCss) {
        return new Promise(function (res, rej) {
            var el = document.createElement(isCss ? 'link' : 'script');
            if (isCss) { el.rel = 'stylesheet'; el.href = src; } else { el.src = src; el.async = true; }
            el.onload = res; el.onerror = rej; document.head.appendChild(el);
        });
    }

    var GOLD = '#b98a4e', GOLD_SOFT = '#cfa874', CREAM = '#fbf6ee', OUTSIDE = '#e9dfd1', SEA = '#cdd6d1', INK = '#5b4a40';
    function style() {
        var road = function (id, classes, w, op, minz) {
            return { id: id, type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: minz || 0,
                filter: ['in', ['get', 'class'], ['literal', classes]],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: { 'line-color': GOLD, 'line-opacity': op, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 10, w * 0.35, 14, w, 18, w * 4] } };
        };
        return {
            version: 8,
            glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
            sources: {
                omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> &middot; <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>' },
                mumbai: { type: 'geojson', data: '/assets/map/mumbai.geojson?v=' + V }
            },
            layers: [
                { id: 'bg', type: 'background', paint: { 'background-color': OUTSIDE } },
                { id: 'mumbai-fill', type: 'fill', source: 'mumbai', paint: { 'fill-color': CREAM } },
                { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-color': '#efe6d6', 'fill-opacity': 0.7 } },
                { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': SEA } },
                { id: 'waterway', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': SEA, 'line-width': 1 } },
                { id: 'buildings', type: 'fill', source: 'omt', 'source-layer': 'building', minzoom: 15, paint: { 'fill-color': '#f1e7d8', 'fill-outline-color': 'rgba(185,138,78,0.25)' } },
                road('roads-minor', ['minor', 'service'], 0.5, 0.35, 13),
                road('roads-tertiary', ['tertiary', 'secondary'], 0.8, 0.55),
                road('roads-major', ['primary', 'trunk'], 1.2, 0.75),
                road('roads-motorway', ['motorway'], 1.6, 0.9),
                { id: 'rail', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 11, filter: ['==', ['get', 'class'], 'rail'],
                  paint: { 'line-color': INK, 'line-opacity': 0.25, 'line-width': 0.8, 'line-dasharray': [3, 3] } },
                { id: 'mumbai-glow', type: 'line', source: 'mumbai', paint: { 'line-color': GOLD_SOFT, 'line-width': 6, 'line-opacity': 0.25, 'line-blur': 4 } },
                { id: 'mumbai-line', type: 'line', source: 'mumbai', paint: { 'line-color': GOLD, 'line-width': 1.6 } },
                { id: 'places', type: 'symbol', source: 'omt', 'source-layer': 'place', minzoom: 11,
                  filter: ['in', ['get', 'class'], ['literal', ['suburb', 'neighbourhood', 'quarter']]],
                  layout: { 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']], 'text-font': ['Noto Sans Regular'], 'text-size': 10.5,
                            'text-transform': 'uppercase', 'text-letter-spacing': 0.18, 'text-max-width': 8 },
                  paint: { 'text-color': INK, 'text-opacity': 0.55, 'text-halo-color': CREAM, 'text-halo-width': 1.4 } }
            ]
        };
    }

    function pin() {
        var el = document.createElement('div');
        el.className = 'nd-pin';
        el.innerHTML =
            '<span class="nd-pin__halo"></span>' +
            '<svg class="nd-pin__drop" viewBox="0 0 40 52" aria-hidden="true"><defs><linearGradient id="ndGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8c38f"/><stop offset="0.5" stop-color="#c08a4e"/><stop offset="1" stop-color="#93511d"/></linearGradient></defs>' +
            '<path d="M20 51C20 51 3 31.5 3 19.5A17 17 0 0 1 37 19.5C37 31.5 20 51 20 51Z" fill="url(#ndGold)" stroke="#fff6ea" stroke-width="1.5"/>' +
            '<circle cx="20" cy="19.5" r="11" fill="#fbf6ee"/>' +
            '<path d="M20 26.2c-.3 0-.6-.1-.8-.3-2.9-2.6-5.9-5-5.9-8 0-1.9 1.4-3.3 3.2-3.3 1.4 0 2.6.8 3.5 2 .9-1.2 2.1-2 3.5-2 1.8 0 3.2 1.4 3.2 3.3 0 3-3 5.4-5.9 8-.2.2-.5.3-.8.3z" fill="#a8743f"/></svg>' +
            '<span class="nd-pin__label">Nurture Dental</span>';
        return el;
    }

    function build(box) {
        var canvas = document.createElement('div'); canvas.className = 'nd-map__canvas'; box.insertBefore(canvas, box.firstChild);
        var map = new maplibregl.Map({
            container: canvas, style: style(), center: [72.875, 19.07], zoom: 10.4, minZoom: 9.5, maxZoom: 18,
            attributionControl: false, cooperativeGestures: !window.matchMedia('(pointer: fine)').matches,
            fadeDuration: 0, pitchWithRotate: false, dragRotate: false, maxBounds: [[72.45, 18.7], [73.35, 19.45]]
        });
        map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
        new maplibregl.Marker({ element: pin(), anchor: 'bottom' }).setLngLat(CLINIC).addTo(map);
        var failed = setTimeout(function () { fallback(box); }, 10000);
        map.on('load', function () {
            clearTimeout(failed); box.classList.add('nd-map--ready'); box.classList.remove('skel');
            /* once it's on screen: drift from all of Mumbai down to the clinic */
            var flown = false;
            new IntersectionObserver(function (es) {
                if (es[0].isIntersecting && !flown) { flown = true; setTimeout(function () { map.flyTo({ center: CLINIC, zoom: 14.6, speed: 0.6, curve: 1.6, essential: false }); }, 500); }
            }, { threshold: 0.5 }).observe(box);
        });
        /* if the street data never arrives (tile server down, blocked network), quietly switch to the Google map */
        map.once('load', function () {
            setTimeout(function () {
                var any = false; try { any = map.querySourceFeatures('omt', { sourceLayer: 'transportation' }).length > 0; } catch (e) {}
                if (!any) fallback(box);
            }, 8000);
        });
    }

    boxes.forEach(function (box) {
        var open = box.querySelector('.nd-map__open'); if (open) open.href = GMAPS;
        if (!webglOK()) { fallback(box); return; }
        box.classList.add('nd-map--live', 'skel-host', 'skel-map');
        if (box.closest('#contact')) box.classList.add('skel--dark');
        var started = false;
        function go() {
            if (started) return; started = true;
            setTimeout(function () { if (!box.classList.contains('nd-map--ready')) box.classList.add('skel'); }, 200); /* only if it is genuinely slow */
            Promise.all([load('/assets/vendor/maplibre-gl.css?v=' + V, true), load('/assets/vendor/maplibre-gl.js?v=' + V)])
                .then(function () { build(box); }).catch(function () { fallback(box); });
        }
        if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) go(); }, { rootMargin: '700px 0px' }).observe(box);
        else go();
    });
})();

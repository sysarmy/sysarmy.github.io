// Timeline page — renders /timeline/data.json as a `git log --graph` list.
(function () {
    const list = document.getElementById('tl-list');
    if (!list) return;

    const LANG = (document.documentElement.lang || 'es').toLowerCase().split('-')[0];
    const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const norm = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const hash = window.sysarmyHash;

    const MONTHS = {
        es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
        en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    };
    const T = {
        es: {
            date: (d) => `${d.getUTCDate()} ${MONTHS.es[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
            stats: (n, a, b, p, v) => `${n} commits · ${a}–${b} · ${p} fotos · ${v} videos`,
            commits: (n) => `${n} commits`,
            yearHead: (y, n) => `── ${y} · ${n} commits ──`,
            all: 'todas',
            linkLabel: '[ ver link ↗ ]',
            playLabel: '[ ▶ play ]',
            fail: 'fatal: no se pudo leer el timeline',
            more: (n) => `+${n}`,
            catsAria: 'categorías',
            yearAria: (y, n) => `${y}: ${n} commits`,
            lbTitle: (t, i, n) => `┤ ${t} · ${i}/${n} ├`,
            imgAlt: (t) => `Foto de ${t}`,
            filters: (k) => k ? `[ filtros (${k}) ]` : '[ filtros ]',
            loading: '[ ··· ]'
        },
        en: {
            date: (d) => `${MONTHS.en[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`,
            stats: (n, a, b, p, v) => `${n} commits · ${a}–${b} · ${p} photos · ${v} videos`,
            commits: (n) => `${n} commits`,
            yearHead: (y, n) => `── ${y} · ${n} commits ──`,
            all: 'all',
            linkLabel: '[ open link ↗ ]',
            playLabel: '[ ▶ play ]',
            fail: 'fatal: could not read the timeline',
            more: (n) => `+${n}`,
            catsAria: 'categories',
            yearAria: (y, n) => `${y}: ${n} commits`,
            lbTitle: (t, i, n) => `┤ ${t} · ${i}/${n} ├`,
            imgAlt: (t) => `${t} photo`,
            filters: (k) => k ? `[ filters (${k}) ]` : '[ filters ]',
            loading: '[ ··· ]'
        }
    }[LANG] || {};

    const q = document.getElementById('tl-q');
    const q2 = document.getElementById('tl-q2');
    const miniCount = document.getElementById('tl-mini-count');
    const filtersBtn = document.getElementById('tl-filters-btn');
    const panel = document.getElementById('tl-panel');
    const catsEl = document.getElementById('tl-cats');
    const yearsEl = document.getElementById('tl-years');
    const countEl = document.getElementById('tl-count');
    const clearBtn = document.getElementById('tl-clear');
    const emptyEl = document.getElementById('tl-empty');
    const emptyClear = document.getElementById('tl-empty-clear');
    const statusEl = document.getElementById('tl-status');
    const statsEl = document.getElementById('tl-stats');
    const controlsEl = document.getElementById('tl-controls');
    const mediaFotos = document.getElementById('tl-media-fotos');
    const mediaVideo = document.getElementById('tl-media-video');

    const state = { q: '', cats: new Set(), year: null, photos: false, video: false };
    const items = [];       // { data, el, haystack, year }
    const galleries = {};   // slug -> [{src,w,h}]
    const yearHeads = {};   // year -> header el
    const yearBtns = {};    // year -> {btn, fill, cnt}

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
    }

    function validUrl(u) {
        try { const p = new URL(u); return p.protocol === 'http:' || p.protocol === 'https:' ? p.href : null; }
        catch { return null; }
    }

    // ---------- lightbox ----------

    const lb = document.getElementById('tl-lb');
    const lbImg = document.getElementById('tl-lb-img');
    const lbTitle = document.getElementById('tl-lb-title');
    const lbClose = document.getElementById('tl-lb-close');
    const lbPrev = document.getElementById('tl-lb-prev');
    const lbNext = document.getElementById('tl-lb-next');
    let lbGal = null, lbIdx = 0, lbLastFocus = null;

    function lbShow(i) {
        lbIdx = (i + lbGal.imgs.length) % lbGal.imgs.length;
        const im = lbGal.imgs[lbIdx];
        lbImg.src = im.src;
        lbImg.width = im.w;
        lbImg.height = im.h;
        lbImg.alt = T.imgAlt(lbGal.title);
        lbTitle.textContent = T.lbTitle(lbGal.title, lbIdx + 1, lbGal.imgs.length);
        for (const k of [lbIdx - 1, lbIdx + 1]) {
            const n = lbGal.imgs[(k + lbGal.imgs.length) % lbGal.imgs.length];
            if (n) { const pre = new Image(); pre.src = n.src; }
        }
    }

    function lbOpen(slug, idx, opener) {
        lbGal = galleries[slug];
        if (!lbGal) return;
        lbLastFocus = opener || document.activeElement;
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
        lbShow(idx);
        lbClose.focus();
    }

    function lbHide() {
        lb.hidden = true;
        lbImg.removeAttribute('src');
        document.body.style.overflow = '';
        if (lbLastFocus) lbLastFocus.focus();
    }

    lbClose.addEventListener('click', lbHide);
    lbPrev.addEventListener('click', () => lbShow(lbIdx - 1));
    lbNext.addEventListener('click', () => lbShow(lbIdx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lbHide(); });
    lb.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { e.preventDefault(); lbHide(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbIdx - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbIdx + 1); }
        else if (e.key === 'Tab') {
            const f = [lbPrev, lbImg, lbNext, lbClose].filter((x) => !x.hidden);
            const i = f.indexOf(document.activeElement);
            e.preventDefault();
            f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
        }
    });
    let touchX = null;
    lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) lbShow(lbIdx + (dx < 0 ? 1 : -1));
        touchX = null;
    }, { passive: true });

    // ---------- render ----------

    function renderItem(it, ov) {
        const title = (ov && ov.title) || it.title;
        const text = (ov && ov.text) || it.text;
        const art = el('article', 'tl-commit');
        art.id = 'c-' + it.slug;

        const meta = el('p', 'tl-meta');
        meta.append(
            el('span', 'tl-hash', 'commit ' + hash(it.slug)),
            document.createTextNode(' · '),
            el('span', 'tl-date', T.date(new Date(it.date + 'T00:00:00Z')))
        );
        if (it.categories.length) {
            meta.append(document.createTextNode(' '), el('span', 'tl-refs', '('));
            it.categories.forEach((c, i) => {
                if (i) meta.querySelector('.tl-refs').append(document.createTextNode(', '));
                const ref = el('span', 'tl-ref', (DATA.categories[c] && (DATA.categories[c][LANG] || DATA.categories[c].es)) || c);
                meta.querySelector('.tl-refs').append(ref);
            });
            meta.querySelector('.tl-refs').append(document.createTextNode(')'));
        }
        const perma = el('a', 'tl-perma', '#');
        perma.href = '#' + it.slug;
        perma.setAttribute('aria-label', 'permalink');
        meta.append(document.createTextNode(' '), perma);
        art.append(meta);

        art.append(el('h3', 'tl-title', title));
        for (const p of text) art.append(el('p', 'tl-text', p));

        if (it.images.length) {
            galleries[it.slug] = { title, imgs: it.images };
            const n = it.images.length;
            const grid = el('div', 'tl-imgs tl-imgs-' + (n === 1 ? 'one' : 'multi'));
            it.images.slice(0, 4).forEach((im, i) => {
                const b = el('button', 'tl-thumb');
                b.type = 'button';
                b.append(el('span', 'tl-ph', T.loading));
                const img = el('img');
                img.src = im.thumb;
                img.width = im.w; img.height = im.h;
                img.loading = 'lazy'; img.decoding = 'async';
                img.alt = T.imgAlt(title);
                b.append(img);
                if (n > 4 && i === 3) b.append(el('span', 'tl-more', T.more(n - 4)));
                b.addEventListener('click', () => lbOpen(it.slug, i, b));
                grid.append(b);
            });
            art.append(grid);
        }

        if (it.videos.length) {
            const vids = el('div', 'tl-vids');
            for (const vid of it.videos) {
                const b = el('button', 'tl-vid');
                b.type = 'button';
                b.append(el('span', 'tl-ph', T.loading));
                const img = el('img');
                const ytThumbs = ['hqdefault', 'mqdefault', 'default'];
                let ytTry = 0;
                img.onerror = () => {
                    ytTry++;
                    if (ytTry < ytThumbs.length) img.src = `https://i.ytimg.com/vi/${vid}/${ytThumbs[ytTry]}.jpg`;
                    else img.hidden = true;
                };
                img.src = `https://i.ytimg.com/vi/${vid}/${ytThumbs[0]}.jpg`;
                img.width = 480; img.height = 360;
                img.loading = 'lazy'; img.decoding = 'async';
                img.alt = title;
                b.append(img, el('span', 'tl-play', T.playLabel));
                b.addEventListener('click', () => {
                    const f = el('iframe', 'tl-frame');
                    f.src = `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1`;
                    f.allow = 'autoplay; encrypted-media; picture-in-picture';
                    f.allowFullscreen = true;
                    f.title = title;
                    b.replaceWith(f);
                });
                vids.append(b);
            }
            art.append(vids);
        }

        const href = it.link && validUrl(it.link);
        if (href) {
            const a = el('a', 'btn tl-link', T.linkLabel);
            a.href = href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            art.append(a);
        }

        const haystack = norm([
            it.title, ov && ov.title, it.text.join(' '), ov && ov.text && ov.text.join(' '),
            it.tags.join(' '),
            ...it.categories.map((c) => DATA.categories[c] ? DATA.categories[c].es + ' ' + DATA.categories[c].en : c)
        ].filter(Boolean).join(' '));

        return { el: art, haystack, year: it.year, hasPhotos: it.images.length > 0, hasVideo: it.videos.length > 0 };
    }

    // ---------- controls ----------

    function buildCats() {
        const counts = {};
        for (const r of items) for (const c of r.data.categories) counts[c] = (counts[c] || 0) + 1;
        const all = el('button', 'tl-chip tl-chip-all', T.all);
        all.type = 'button';
        all.addEventListener('click', () => { state.cats.clear(); apply(); });
        catsEl.append(all);
        for (const [slug, names] of Object.entries(DATA.categories)) {
            if (!counts[slug]) continue;
            const b = el('button', 'tl-chip', `${(names[LANG] || names.es).toLowerCase()} (${counts[slug]})`);
            b.type = 'button';
            b.setAttribute('aria-pressed', 'false');
            b.dataset.cat = slug;
            b.addEventListener('click', () => {
                if (state.cats.has(slug)) state.cats.delete(slug); else state.cats.add(slug);
                apply();
            });
            catsEl.append(b);
        }
    }

    function buildYears(minY, maxY) {
        for (let y = minY; y <= maxY; y++) {
            const b = el('button', 'tl-year');
            b.type = 'button';
            b.setAttribute('aria-pressed', 'false');
            const wrap = el('span', 'tl-bar');
            wrap.append(el('span', 'tl-fill', '█\n█\n█'));
            const cnt = el('span', 'tl-yc', '');
            const lbl = el('span', 'tl-yl', String(y));
            b.append(wrap, cnt, lbl);
            b.addEventListener('click', () => {
                state.year = state.year === y ? null : y;
                apply();
            });
            yearsEl.append(b);
            yearBtns[y] = { btn: b, fill: wrap.firstChild, cnt };
        }
    }

    function syncControls() {
        q.value = state.q;
        q2.value = state.q;
        for (const b of catsEl.querySelectorAll('.tl-chip[data-cat]')) {
            b.setAttribute('aria-pressed', String(state.cats.has(b.dataset.cat)));
        }
        catsEl.querySelector('.tl-chip-all').setAttribute('aria-pressed', String(state.cats.size === 0));
        for (const [y, o] of Object.entries(yearBtns)) {
            o.btn.setAttribute('aria-pressed', String(state.year === Number(y)));
        }
        mediaFotos.checked = state.photos;
        mediaVideo.checked = state.video;
        mediaFotos.nextElementSibling.textContent = state.photos ? '[x]' : '[ ]';
        mediaVideo.nextElementSibling.textContent = state.video ? '[x]' : '[ ]';
    }

    function anyFilter() {
        return state.q || state.cats.size || state.year !== null || state.photos || state.video;
    }

    function apply() {
        const nq = norm(state.q);
        const perYear = {};
        let visible = 0;
        for (const r of items) {
            const ok =
                (!nq || r.haystack.includes(nq)) &&
                (!state.cats.size || r.data.categories.some((c) => state.cats.has(c))) &&
                (state.year === null || r.year === state.year) &&
                (!state.photos || r.hasPhotos) &&
                (!state.video || r.hasVideo);
            r.el.hidden = !ok;
            if (ok) { visible++; perYear[r.year] = (perYear[r.year] || 0) + 1; }
        }
        for (const [y, h] of Object.entries(yearHeads)) {
            h.hidden = !perYear[y];
        }
        const max = Math.max(1, ...Object.values(perYear));
        for (const [y, o] of Object.entries(yearBtns)) {
            const c = perYear[y] || 0;
            o.fill.style.height = (c === 0 ? 0.12 : Math.max(0.25, (c / max) * 2.4)) + 'em';
            o.cnt.textContent = String(c);
            o.btn.title = T.yearAria(y, c);
            o.btn.setAttribute('aria-label', T.yearAria(y, c));
        }
        countEl.textContent = T.commits(visible);
        miniCount.textContent = T.commits(visible);
        const k = (state.q ? 1 : 0) + state.cats.size + (state.year !== null ? 1 : 0) +
            (state.photos ? 1 : 0) + (state.video ? 1 : 0);
        filtersBtn.textContent = T.filters(k);
        clearBtn.hidden = !anyFilter();
        emptyEl.hidden = visible !== 0;

        const p = new URLSearchParams();
        if (state.q) p.set('q', state.q);
        if (state.cats.size) p.set('cat', [...state.cats].join(','));
        if (state.year !== null) p.set('year', state.year);
        const media = [state.photos && 'fotos', state.video && 'video'].filter(Boolean).join(',');
        if (media) p.set('media', media);
        const qs = p.toString();
        history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
        syncControls();
    }

    function clearFilters() {
        state.q = ''; state.cats.clear(); state.year = null;
        state.photos = state.video = false;
        apply();
    }

    function restoreState() {
        const p = new URLSearchParams(location.search);
        state.q = p.get('q') || '';
        for (const c of (p.get('cat') || '').split(',')) if (c) state.cats.add(c);
        const y = Number(p.get('year'));
        state.year = yearBtns[y] ? y : null;
        const media = new Set((p.get('media') || '').split(','));
        state.photos = media.has('fotos');
        state.video = media.has('video');
    }

    let debounce = null;
    for (const inp of [q, q2]) {
        inp.addEventListener('input', () => {
            const other = inp === q ? q2 : q;
            other.value = inp.value;
            clearTimeout(debounce);
            debounce = setTimeout(() => { state.q = inp.value.trim(); apply(); }, 120);
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
            const t = document.activeElement && document.activeElement.tagName;
            if (t !== 'INPUT' && t !== 'TEXTAREA') { e.preventDefault(); q.focus(); }
        }
    });
    mediaFotos.addEventListener('change', () => { state.photos = mediaFotos.checked; apply(); });
    mediaVideo.addEventListener('change', () => { state.video = mediaVideo.checked; apply(); });
    clearBtn.addEventListener('click', clearFilters);
    emptyClear.addEventListener('click', clearFilters);

    const miniEl = document.getElementById('tl-mini');
    let panelOpen = false;
    function setPanel(open) {
        if (open === panelOpen) return;
        panelOpen = open;
        if (open) {
            panel.append(controlsEl);
            panel.hidden = false;
        } else {
            miniEl.before(controlsEl);
            panel.hidden = true;
        }
    }
    filtersBtn.addEventListener('click', () => {
        if (panelOpen) { setPanel(false); return; }
        if (window.innerWidth < 700) { setPanel(true); return; }
        const y = controlsEl.getBoundingClientRect().top + window.scrollY - 40;
        window.scrollTo({ top: y, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panelOpen) setPanel(false);
    });
    window.addEventListener('resize', () => { if (panelOpen && window.innerWidth >= 700) setPanel(false); });

    // sticky year headers / anchors: offset = statusbar + compact bar height
    function measureControls() {
        document.documentElement.style.setProperty('--tl-ctlh', miniEl.offsetHeight + 'px');
    }
    window.addEventListener('resize', measureControls);

    // ---------- load ----------

    let DATA = null;

    window.sysarmyTimeline().then(({ data, en }) => {
        DATA = data;
        const overrides = en || {};
        const frag = document.createDocumentFragment();
        let lastYear = null;
        const yearCounts = {};
        for (const it of data.items) yearCounts[it.year] = (yearCounts[it.year] || 0) + 1;
        for (const it of data.items) {
            if (it.year !== lastYear) {
                const h = el('div', 'tl-year-head', T.yearHead(it.year, yearCounts[it.year]));
                frag.append(h);
                yearHeads[it.year] = h;
                lastYear = it.year;
            }
            const r = renderItem(it, overrides[it.id]);
            r.data = it;
            items.push(r);
            frag.append(r.el);
        }
        list.append(frag);

        const years = data.items.map((i) => i.year);
        const minY = Math.min(...years), maxY = Math.max(...years);
        buildCats();
        buildYears(minY, maxY);
        measureControls();
        restoreState();
        apply();
        statusEl.hidden = true;

        const photos = data.items.reduce((n, i) => n + i.images.length, 0);
        const videos = data.items.reduce((n, i) => n + i.videos.length, 0);
        statsEl.textContent = T.stats(data.items.length, minY, maxY, photos, videos);
        statsEl.hidden = false;

        if (location.hash) {
            const slug = location.hash.slice(1);
            const r = items.find((x) => x.data.slug === slug);
            if (r) {
                if (r.el.hidden) clearFilters();
                r.el.scrollIntoView({ block: 'start' });
                r.el.classList.add('tl-flash');
                setTimeout(() => r.el.classList.remove('tl-flash'), 1200);
            }
        }
    }).catch(() => {
        statusEl.textContent = T.fail;
    });
})();

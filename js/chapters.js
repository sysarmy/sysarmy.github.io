// sysarmy chapters page — index window, grep filter, TUI cards. No deps.
(() => {
    const LANG = (document.documentElement.lang || 'es').toLowerCase().split('-')[0];
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const T = {
        es: {
            loading: 'cargando chapters…',
            error: 'no pudimos cargar los chapters. probá recargar la página.',
            empty: 'sin chapters todavía. el mundo es grande.',
            results: (n) => `${n} resultado${n === 1 ? '' : 's'}`,
            count: (n, m) => `${n} chapters en ${m} países`,
            noMatch: 'grep: sin coincidencias. ¿Armamos uno en tu ciudad? ',
            origin: '(origen)',
            labels: {
                website: 'web', community_url: 'comunidad', discord_url: 'discord',
                telegram_url: 'telegram', whatsapp_url: 'whatsapp', meetup_url: 'meetup',
                meetup_shortlink: 'evento', twitter_url: 'x', github_url: 'github',
                instagram_url: 'instagram'
            }
        },
        en: {
            loading: 'loading chapters…',
            error: 'could not load the chapters. try refreshing the page.',
            empty: 'no chapters yet. the world is big.',
            results: (n) => `${n} result${n === 1 ? '' : 's'}`,
            count: (n, m) => `${n} chapters in ${m} countries`,
            noMatch: 'grep: no matches. Shall we start one in your city? ',
            origin: '(origin)',
            labels: {
                website: 'web', community_url: 'community', discord_url: 'discord',
                telegram_url: 'telegram', whatsapp_url: 'whatsapp', meetup_url: 'meetup',
                meetup_shortlink: 'next meetup', twitter_url: 'x', github_url: 'github',
                instagram_url: 'instagram'
            }
        }
    };
    const S = T[LANG] || T.es;

    const FIELDS = [
        'website', 'community_url', 'discord_url', 'telegram_url', 'whatsapp_url',
        'meetup_url', 'meetup_shortlink', 'twitter_url', 'github_url', 'instagram_url'
    ];

    const status = document.getElementById('chapters-status');
    const index = document.getElementById('chapters-index');
    const grid = document.getElementById('chapters-grid');
    const countEl = document.getElementById('chapters-count');
    const filter = document.getElementById('chapters-filter');
    const filterCount = document.getElementById('filter-count');
    const filterEmpty = document.getElementById('filter-empty');
    if (!grid) return;

    function el(tag, cls, text) {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    }

    function validUrl(u) {
        try {
            const url = new URL(u);
            return (url.protocol === 'https:' || url.protocol === 'http:') ? url.href : null;
        } catch { return null; }
    }

    function chapterCard(c) {
        const main = c.slug === 'sysarmy';
        const card = el('article', 'card window' + (main ? ' card-main' : ''));
        card.id = 'ch-' + (c.slug || '');
        card.append(el('span', 'window-title', `┤ ${c.slug || ''} ├`));
        card.dataset.q = [c.name, c.city, c.country, countryDisplay(c), c.description, c.slug]
            .filter(Boolean).join(' ');
        const body = el('div', 'card-body');
        const name = el('p', 'card-name');
        name.append(el('strong', '', (c.emoji ? c.emoji + ' ' : '') + (c.name || c.slug || '')));
        if (main) name.append(el('span', 'card-tag', ' ' + S.origin));
        body.append(name);
        const loc = [c.city, countryDisplay(c)].filter(Boolean).join(', ');
        if (loc) body.append(el('p', 'card-loc', loc));
        if (c.description) body.append(el('p', 'card-desc', c.description));
        const links = el('p', 'card-links');
        for (const f of FIELDS) {
            const href = validUrl(c[f]);
            if (!href) continue;
            const a = el('a', 'card-link', `[${S.labels[f]} ↗]`);
            a.href = href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            links.append(a, document.createTextNode(' '));
        }
        if (links.childElementCount) body.append(links);
        card.append(body);
        return card;
    }

    // EN-only display names for countries; filter still matches the API names.
    const COUNTRY_EN = {
        'espana': 'Spain', 'mexico': 'Mexico', 'canada': 'Canada',
        'brasil': 'Brazil', 'peru': 'Peru', 'estados unidos': 'United States'
    };

    function norm(s) {
        return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    }

    function countryDisplay(c) {
        if (LANG === 'en') return COUNTRY_EN[norm(c.country)] || c.country || '';
        return c.country || '';
    }

    // order: Argentina first (origin), then alphabetical by displayed country;
    // inside a country the sysarmy main chapter first, then alphabetical by name.
    function sortChapters(chapters) {
        return chapters.slice().sort((a, b) => {
            const ca = countryDisplay(a), cb = countryDisplay(b);
            const aArg = norm(ca) === 'argentina' ? 0 : 1;
            const bArg = norm(cb) === 'argentina' ? 0 : 1;
            if (aArg !== bArg) return aArg - bArg;
            const cc = ca.localeCompare(cb, LANG === 'en' ? 'en' : 'es');
            if (cc) return cc;
            const aMain = a.slug === 'sysarmy' ? 0 : 1;
            const bMain = b.slug === 'sysarmy' ? 0 : 1;
            if (aMain !== bMain) return aMain - bMain;
            return String(a.name || a.slug || '').localeCompare(String(b.name || b.slug || ''), 'es');
        });
    }

    function indexRow(c) {
        const a = el('a', 'ch-row', '');
        a.href = '#ch-' + (c.slug || '');
        a.append(
            el('span', 'ch-perm', 'lrwxrwxrwx'),
            el('span', 'ch-slug', (c.slug || '') + '/'),
            el('span', 'ch-loc', '→ ' + [c.city, countryDisplay(c)].filter(Boolean).join(', '))
        );
        return a;
    }

    function render(chapters) {
        const sorted = sortChapters(chapters);
        // index window: grouped by country, dir header rows + link rows
        if (index) {
            index.textContent = '';
            const rows = [el('span', 'ls-total', 'total ' + chapters.length)];
            let lastCountry = null;
            for (const c of sorted) {
                const country = countryDisplay(c) || '?';
                if (country !== lastCountry) {
                    lastCountry = country;
                    rows.push(el('div', 'ch-country', 'drwxr-xr-x  ' + country + '/'));
                }
                rows.push(indexRow(c));
            }
            if (RM) for (const r of rows) index.append(r);
            else rows.forEach((r, i) => setTimeout(() => index.append(r), 30 * (i + 1)));
        }

        const cards = sorted.map(chapterCard);
        grid.replaceChildren(...cards);

        const countries = new Set(chapters.map((c) => countryDisplay(c)).filter(Boolean));
        if (countEl) {
            countEl.textContent = S.count(chapters.length, countries.size);
            countEl.hidden = false;
        }
        if (filterCount) filterCount.textContent = S.results(cards.length);
        applyFilter();
    }

    function applyFilter() {
        const q = norm(filter ? filter.value : '').trim();
        let shown = 0;
        for (const card of grid.children) {
            const hit = !q || norm(card.dataset.q).includes(q) ||
                card.id.slice(3).includes(q);
            card.hidden = !hit;
            if (hit) shown++;
        }
        if (filterCount && q) filterCount.textContent = S.results(shown);
        if (filterCount && !q) filterCount.textContent = S.results(grid.children.length);
        if (filterEmpty) filterEmpty.hidden = !(q && shown === 0);
    }

    function load() {
        if (status) { status.textContent = S.loading; status.hidden = false; }
        const fetcher = window.sysarmyChapters
            ? window.sysarmyChapters()
            : fetch('https://chapters.sysar.my/api/chapters/', { credentials: 'omit' })
                .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
        fetcher.then((data) => {
            const chapters = Array.isArray(data) ? data : [];
            if (!chapters.length) {
                if (status) status.textContent = S.empty;
                return;
            }
            if (status) status.hidden = true;
            render(chapters);
        }).catch(() => {
            if (status) status.textContent = S.error;
        });
    }

    if (filter) {
        filter.addEventListener('input', applyFilter);
        document.addEventListener('keydown', (e) => {
            if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
            const tag = document.activeElement && document.activeElement.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            e.preventDefault();
            filter.focus();
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
    else load();
})();

// Force https (skip local development)
if (location.protocol === 'http:' && !/^(localhost|127\.|0\.0\.0\.0|::1|\[::1\]|192\.168\.|10\.)/.test(location.hostname)) {
    location.href = 'https:' + window.location.href.substring(window.location.protocol.length);
}

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const LANG = (document.documentElement.lang || 'es').toLowerCase().split('-')[0];

// sysarmy was born on 2012-07-17: every uptime / "N años" on the site derives from this.
const SYSARMY_BIRTH = new Date(2012, 6, 17);
window.SYSARMY_BIRTH = SYSARMY_BIRTH;

function yearsSinceBirth(now = new Date()) {
    let years = now.getFullYear() - SYSARMY_BIRTH.getFullYear();
    const beforeAnniversary = now.getMonth() < SYSARMY_BIRTH.getMonth()
        || (now.getMonth() === SYSARMY_BIRTH.getMonth() && now.getDate() < SYSARMY_BIRTH.getDate());
    return beforeAnniversary ? years - 1 : years;
}

const YEARS_SINCE_BIRTH = yearsSinceBirth();

const STRINGS = {
    es: {
        motto: [
            `rompiendo producción hace ${YEARS_SINCE_BIRTH} años`,
            'nunca deployamos un viernes',
            'el que no tiene backup no tiene datos',
            'funciona en mi máquina',
            'postmortem sin culpa, con birras',
            'RTFM y después preguntá'
        ],
        yearsRe: /\d+ años/,
        yearsFmt: (n) => `${n} años`,
        heroPhotoAlt: 'Foto de una adminbirras: ',
        sheetPhotoAlt: 'Foto de adminbirras',
        nerdPhotoAlt: 'Foto de Nerdearla',
        chaptersTotal: (n) => `total ${n}`,
        chaptersMore: (n) => `… y ${n} más →`,
        chaptersCount: (n, m) => `${n} chapters en ${m} países`,
        chaptersFail: 'no pudimos listar ~/chapters — ',
        chaptersFailLink: 'ver /chapters',
        chaptersPage: '/chapters',
        afUptime: (n) => `+${n} años de uptime`,
        afToday: '¡Hoy es AdminFest!',
        afAfter: (v) => `Gracias por venir. Nos vemos en la v${v}.0`,
        afDays: 'días',
        afPhotoAlt: 'Foto de AdminFest',
        photosWarn: 'photos.json no disponible (¿falta el build de Jekyll?). Paneles de fotos ocultos.'
    },
    en: {
        motto: [
            `breaking production for ${YEARS_SINCE_BIRTH} years`,
            'we never deploy on Fridays',
            'no backup, no data',
            'works on my machine',
            'blameless postmortems, with beers',
            'RTFM, then ask'
        ],
        yearsRe: /\d+ years/,
        yearsFmt: (n) => `${n} years`,
        heroPhotoAlt: 'AdminBirras photo: ',
        sheetPhotoAlt: 'AdminBirras photo',
        nerdPhotoAlt: 'Nerdearla photo',
        chaptersTotal: (n) => `total ${n}`,
        chaptersMore: (n) => `… and ${n} more →`,
        chaptersCount: (n, m) => `${n} chapters in ${m} countries`,
        chaptersFail: 'could not list ~/chapters — ',
        chaptersFailLink: 'see /en/chapters',
        chaptersPage: '/en/chapters',
        afUptime: (n) => `+${n} years of uptime`,
        afToday: "It's AdminFest today!",
        afAfter: (v) => `Thanks for coming. See you at v${v}.0`,
        afDays: 'days',
        afPhotoAlt: 'AdminFest photo',
        photosWarn: 'photos.json unavailable (missing Jekyll build?). Photo panels hidden.'
    }
};

const S = STRINGS[LANG] || STRINGS.es;

// ---------- chapters API (shared with js/terminal.js) ----------

const CHAPTERS_API = 'https://chapters.sysar.my/api/chapters/';
let chaptersFetch = null;

window.sysarmyChapters = function () {
    if (!chaptersFetch) {
        chaptersFetch = fetch(CHAPTERS_API, { credentials: 'omit' })
            .then((res) => {
                if (!res.ok) throw new Error(res.status);
                return res.json();
            })
            .then((data) => Array.isArray(data) ? data : [])
            .catch((err) => {
                chaptersFetch = null;
                throw err;
            });
    }
    return chaptersFetch;
};

// ---------- timeline data (shared with js/timeline.js and js/terminal.js) ----------

let timelineFetch = null;

window.sysarmyTimeline = function () {
    if (!timelineFetch) {
        timelineFetch = fetch('/timeline/data.json')
            .then((res) => {
                if (!res.ok) throw new Error(res.status);
                return res.json();
            })
            .then((data) => {
                if (LANG !== 'en') return { data, en: {} };
                return fetch('/timeline/en.json')
                    .then((res) => res.ok ? res.json() : {})
                    .then((en) => ({ data, en }));
            })
            .catch((err) => {
                timelineFetch = null;
                throw err;
            });
    }
    return timelineFetch;
};

// Deterministic 7-char pseudo commit hash (shared page/terminal)
window.sysarmyHash = function (s) {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h.toString(16).padStart(8, '0').slice(0, 7);
};

// Last Friday of a given month (month is 0-indexed)
function lastFridayOfMonth(year, month) {
    const date = new Date(year, month + 1, 0);
    const offset = (date.getDay() - 5 + 7) % 7;
    date.setDate(date.getDate() - offset);
    return date;
}

// AdminFest band: always visible while this flag is on. The date conditional
// (e.g. only near SysAdmin Day) plugs in here later.
// AdminFest = SysAdmin Day = last Friday of July. The band is shown from
// ADMINFEST_DAYS_BEFORE days before until ADMINFEST_DAYS_AFTER days after it,
// recomputed every year. Add ?adminfest=1 to the URL to preview it any day.
const ADMINFEST_DAYS_BEFORE = 30;
const ADMINFEST_DAYS_AFTER = 7;
const DAY_MS = 86400000;

function adminfestEdition(now = new Date()) {
    const year = now.getFullYear();
    const date = lastFridayOfMonth(year, 6);
    // During the week after, keep showing this year's edition; afterwards, next year's.
    if (now.getTime() >= date.getTime() + (ADMINFEST_DAYS_AFTER + 1) * DAY_MS) {
        return { year: year + 1, date: lastFridayOfMonth(year + 1, 6) };
    }
    return { year, date };
}

function shouldShowAdminfest(now = new Date()) {
    if (new URLSearchParams(location.search).get('adminfest') === '1') return true;
    const date = lastFridayOfMonth(now.getFullYear(), 6);
    const start = date.getTime() - ADMINFEST_DAYS_BEFORE * DAY_MS;
    const end = date.getTime() + (ADMINFEST_DAYS_AFTER + 1) * DAY_MS;
    return now.getTime() >= start && now.getTime() < end;
}

function setupAdminfest() {
    const sec = document.getElementById('adminfest');
    if (!sec) return;

    if (!shouldShowAdminfest()) {
        sec.hidden = true;
        const link = document.querySelector('.sb-windows a[href="#adminfest"]');
        if (link && link.parentElement) link.parentElement.remove();
        return;
    }

    const now = new Date();
    const { year, date } = adminfestEdition(now);
    const version = year - 2009;
    const locale = LANG === 'en' ? 'en-US' : 'es-AR';
    const formatted = date.toLocaleDateString(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });
    // es-AR renders "viernes, 30 de julio" — the band drops the comma.
    const dateLine = LANG === 'en'
        ? formatted + ' · 7:00 PM'
        : formatted.replace(',', '') + ' · 19:00';

    const el = (id) => sec.querySelector('#' + id);
    const vEl = el('af-version');
    if (vEl) vEl.textContent = 'v' + version + '.0';
    const dEl = el('af-date');
    if (dEl) dEl.textContent = dateLine;
    const uEl = el('af-uptime');
    if (uEl) uEl.textContent = S.afUptime(version);

    // Type the alert strip once when it scrolls into view (instant under reduce).
    const strip = el('af-alert-text');
    if (strip) {
        const text = strip.textContent;
        if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
            strip.textContent = text;
        } else {
            strip.textContent = '';
            new IntersectionObserver((entries, obs) => {
                if (!entries[0].isIntersecting) return;
                obs.disconnect();
                let i = 0;
                const tick = () => {
                    i++;
                    strip.textContent = text.slice(0, i);
                    if (i < text.length) setTimeout(tick, 45);
                };
                tick();
            }, { threshold: 0.5 }).observe(strip.parentElement);
        }
    }

    // Live countdown, paused offscreen/hidden; on the day itself → "today" line.
    const count = el('af-count');
    if (count) {
        const party = new Date(date); party.setHours(19, 0, 0, 0);
        const dayEnd = date.getTime() + DAY_MS;
        const two = (n) => String(n).padStart(2, '0');
        const pad3 = (n) => String(n).padStart(3, '0');
        let running = true;
        const render = () => {
            const t = Date.now();
            if (t >= date.getTime() && t < dayEnd) {
                count.innerHTML = '<span class="af-today">' + S.afToday + '</span>';
                return;
            }
            if (t >= dayEnd) {
                count.innerHTML = '<span class="af-today">' + S.afAfter(version + 1) + '</span>';
                return;
            }
            const diff = Math.max(0, party.getTime() - t);
            const days = Math.floor(diff / 86400000);
            const h = Math.floor(diff / 3600000) % 24;
            const m = Math.floor(diff / 60000) % 60;
            const s = Math.floor(diff / 1000) % 60;
            count.textContent = 'T-minus ' + pad3(days) + ' ' + S.afDays + ' ' +
                two(h) + ':' + two(m) + ':' + two(s);
        };
        render();
        setInterval(() => { if (running) render(); }, 1000);
        watchVisible(sec, (v) => { running = v; if (v) render(); });
    }
}

function setupAdminfestPhotos(paths) {
    const grid = document.getElementById('af-photos');
    if (!grid || !paths.length) return;
    const frag = document.createDocumentFragment();
    for (const p of paths) {
        const img = document.createElement('img');
        img.src = p;
        img.alt = S.afPhotoAlt;
        img.loading = 'lazy';
        img.decoding = 'async';
        frag.append(img);
    }
    grid.append(frag);
    grid.classList.remove('hidden');
}

function setupClock() {
    const clock = document.getElementById('sb-clock');
    if (!clock) return;
    const tick = () => {
        const now = new Date();
        clock.textContent = String(now.getHours()).padStart(2, '0') + ':' +
            String(now.getMinutes()).padStart(2, '0');
    };
    tick();
    setInterval(tick, 15000);
}

// Run cb(isVisible) when el enters/leaves the viewport or the tab hides.
function watchVisible(el, cb) {
    let inView = true;
    const update = () => cb(inView && !document.hidden);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            inView = entries[0].isIntersecting;
            update();
        }, { threshold: 0.15 }).observe(el);
    }
    document.addEventListener('visibilitychange', update);
}

// ---------- rotating motto ----------

const MOTTO_PHRASES = S.motto;

function setupMotto() {
    const el = document.getElementById('motto-text');
    if (!el) return;
    let phrase = 0, pos = 0, deleting = false, paused = false;
    const tick = () => {
        if (paused) { setTimeout(tick, 400); return; }
        const text = MOTTO_PHRASES[phrase];
        if (!deleting) {
            pos++;
            el.textContent = text.slice(0, pos);
            if (pos >= text.length) { deleting = true; setTimeout(tick, 2500); return; }
            setTimeout(tick, 45);
        } else {
            pos--;
            el.textContent = text.slice(0, pos);
            if (pos <= 0) { deleting = false; phrase = (phrase + 1) % MOTTO_PHRASES.length; setTimeout(tick, 400); return; }
            setTimeout(tick, 25);
        }
    };
    watchVisible(el.closest('.hero') || el, (v) => { paused = !v; });
    tick();
}

// ---------- scramble/decode reveal ----------

const SCRAMBLE_GLYPHS = '+=*#%@&ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function scramble(el, duration = 800) {
    if (!el || REDUCED_MOTION) return;
    const text = el.textContent;
    const chars = [...text];
    const start = performance.now();
    const step = (now) => {
        const done = Math.floor(((now - start) / duration) * chars.length);
        let out = '';
        let settled = true;
        for (let i = 0; i < chars.length; i++) {
            if (chars[i] === ' ' || i < done) { out += chars[i]; continue; }
            settled = false;
            out += SCRAMBLE_GLYPHS[(Math.random() * SCRAMBLE_GLYPHS.length) | 0];
        }
        el.textContent = settled ? text : out;
        if (!settled) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

function setupHeroScramble() {
    const h1 = document.getElementById('hero-title-text');
    scramble(h1);
    const stats = document.getElementById('stats-text');
    if (stats) {
        stats.textContent = stats.textContent.replace(S.yearsRe, S.yearsFmt(YEARS_SINCE_BIRTH));
        const hero = document.querySelector('.hero');
        let done = false;
        if ('IntersectionObserver' in window && hero) {
            new IntersectionObserver((entries, obs) => {
                if (!entries[0].isIntersecting || done) return;
                done = true;
                obs.disconnect();
                setTimeout(() => scramble(stats), 500);
            }, { threshold: 0.2 }).observe(hero);
        } else {
            scramble(stats);
        }
    }
}

// ---------- hero photo cycler ----------

function setupPhotoCycle(paths) {
    const wrap = document.getElementById('hero-window');
    const view = document.getElementById('hc-view');
    if (!wrap || !view || !paths.length) return;
    const imgs = view.querySelectorAll('.hc-img');

    let current = null;
    let index = 0;
    const show = (i) => {
        const next = current === imgs[0] ? imgs[1] : imgs[0];
        const apply = () => {
            next.alt = S.heroPhotoAlt + basename(paths[i]);
            next.classList.add('on');
            if (current) current.classList.remove('on');
            current = next;
        };
        if (next.getAttribute('src') !== paths[i]) next.src = paths[i];
        // cached images may already be complete when load fires never arrives
        if (next.complete && next.naturalWidth) apply();
        else next.addEventListener('load', apply, { once: true });
    };

    wrap.classList.add('on');
    view.hidden = false;
    show(0);
    if (paths.length < 2) return;

    let paused = false;
    watchVisible(wrap, (v) => { paused = !v; });
    setInterval(() => {
        if (paused) return;
        index = (index + 1) % paths.length;
        show(index);
    }, 5000);
}

async function loadPhotos() {
    try {
        const res = await fetch('/photos.json', { credentials: 'omit' });
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        return {
            birras: Array.isArray(data.birras) ? data.birras : [],
            nerdearla: Array.isArray(data.nerdearla) ? data.nerdearla : [],
            adminfest: Array.isArray(data.adminfest) ? data.adminfest : []
        };
    } catch {
        console.info(S.photosWarn);
        return { birras: [], nerdearla: [], adminfest: [] };
    }
}

function basename(path) {
    return path.split('/').pop();
}

function setupDiscordExplorer() {
    const win = document.getElementById('discord-win');
    const list = document.getElementById('dc-list');
    if (!win || !list) return;
    const items = Array.from(list.querySelectorAll('.dc-ch'));
    if (!items.length) return;
    const dName = document.getElementById('dc-name');
    const dTopic = document.getElementById('dc-topic');
    const dNote = document.getElementById('dc-note');
    let sel = 0;
    let typeTimer = null;

    const printTopic = (text) => {
        if (typeTimer) { clearTimeout(typeTimer); typeTimer = null; }
        if (REDUCED_MOTION) { dTopic.textContent = text; return; }
        let i = 0;
        const tick = () => {
            i++;
            dTopic.textContent = text.slice(0, i);
            if (i < text.length) typeTimer = setTimeout(tick, 8);
            else typeTimer = null;
        };
        tick();
    };

    const select = (i, focus = false) => {
        sel = (i + items.length) % items.length;
        const ch = items[sel];
        for (const it of items) {
            it.classList.toggle('dc-sel', it === ch);
            it.setAttribute('aria-selected', it === ch ? 'true' : 'false');
            it.tabIndex = it === ch ? 0 : -1;
        }
        const name = ch.dataset.name;
        dName.textContent = '# ' + (ch.dataset.slug === 'yelling' ? name.toUpperCase() : name);
        printTopic(ch.dataset.topic || '');
        if (ch.dataset.note) {
            dNote.textContent = '⚠ ' + ch.dataset.note;
            dNote.hidden = false;
        } else {
            dNote.hidden = true;
        }
        if (focus) ch.focus();
    };

    list.addEventListener('keydown', (e) => {
        const k = e.key;
        if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); select(sel + 1, true); }
        else if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); select(sel - 1, true); }
        else if (k === 'Home') { e.preventDefault(); select(0, true); }
        else if (k === 'End') { e.preventDefault(); select(items.length - 1, true); }
    });
    for (const it of items) {
        it.addEventListener('click', () => select(items.indexOf(it)));
    }

    let interacted = false;
    const stop = () => { interacted = true; };
    for (const ev of ['mouseenter', 'focusin', 'pointerdown', 'touchstart', 'click']) {
        win.addEventListener(ev, stop, { once: true, passive: true });
    }
    let visible = true;
    watchVisible(win, (v) => { visible = v; });
    setInterval(() => {
        if (!interacted && visible) select(sel + 1);
    }, 3500);
}

function setupBirrasSheet(paths) {
    const sheet = document.getElementById('birras-sheet');
    if (!sheet || !paths.length) return;
    const frag = document.createDocumentFragment();
    paths.forEach((p, i) => {
        const fig = document.createElement('figure');
        fig.className = 'cs-frame';
        fig.tabIndex = 0;
        const no = document.createElement('span');
        no.className = 'frame-no';
        no.textContent = String(i + 1).padStart(2, '0') + 'A';
        const img = document.createElement('img');
        img.src = p;
        img.alt = S.sheetPhotoAlt;
        img.loading = 'lazy';
        img.decoding = 'async';
        fig.append(no, img);
        frag.append(fig);
    });
    sheet.append(frag);
    sheet.classList.remove('hidden');
}

const NERD_COLORS = ['#FF323C', '#00ACA8', '#FFBA00', '#000000'];

function setupNerdearlaPhotos(paths) {
    const grid = document.getElementById('nerd-photos');
    if (!grid || !paths.length) return;
    const TILES = 4;
    const tiles = [];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < TILES; i++) {
        const tile = document.createElement('div');
        tile.className = 'nerd-tile';
        const img = document.createElement('img');
        img.src = paths[i % paths.length];
        img.alt = S.nerdPhotoAlt;
        img.loading = 'lazy';
        img.decoding = 'async';
        const wipe = document.createElement('span');
        wipe.className = 'tile-wipe';
        wipe.setAttribute('aria-hidden', 'true');
        tile.append(img, wipe);
        frag.append(tile);
        tiles.push({ img, wipe, used: i % paths.length });
    }
    grid.append(frag);
    grid.classList.remove('hidden');
    if (paths.length <= TILES) return;

    let running = false;
    let lastTile = -1;
    let timer = null;

    const swap = (t, next) => {
        t.img.src = paths[next];
        t.used = next;
    };

    const cycle = () => {
        let ti;
        do { ti = Math.floor(Math.random() * tiles.length); } while (ti === lastTile);
        lastTile = ti;
        const t = tiles[ti];
        let next = Math.floor(Math.random() * paths.length);
        const inUse = new Set(tiles.map(x => x.used));
        if (inUse.has(next)) {
            next = (t.used + 1 + Math.floor(Math.random() * (paths.length - 1))) % paths.length;
        }
        if (REDUCED_MOTION || !t.wipe.animate) {
            t.img.style.transition = 'opacity .3s linear';
            t.img.style.opacity = '0';
            setTimeout(() => {
                t.img.onload = () => { t.img.style.opacity = '1'; };
                swap(t, next);
            }, 300);
            return;
        }
        t.wipe.style.setProperty('--wipe', NERD_COLORS[Math.floor(Math.random() * NERD_COLORS.length)]);
        const inn = t.wipe.animate(
            [{ transform: 'translateX(-101%)' }, { transform: 'translateX(0)' }],
            { duration: 210, easing: 'ease-in', fill: 'forwards' });
        inn.finished.then(() => {
            swap(t, next);
            return t.wipe.animate(
                [{ transform: 'translateX(0)' }, { transform: 'translateX(101%)' }],
                { duration: 210, easing: 'ease-out', fill: 'forwards' }).finished;
        }).catch(() => {});
    };

    const tick = () => { if (running) cycle(); };
    timer = setInterval(tick, 2500);

    let onscreen = !('IntersectionObserver' in window);
    const updateRunning = () => { running = onscreen && !document.hidden; };
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            onscreen = entries[0].isIntersecting;
            updateRunning();
        }, { threshold: 0.1 }).observe(grid);
    }
    document.addEventListener('visibilitychange', updateRunning);
}

function setupScrollSpy() {
    const links = Array.from(document.querySelectorAll('.sb-windows a[data-name]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    const byId = {};
    const sections = [];
    for (const a of links) {
        const id = a.getAttribute('href').slice(1);
        const sec = document.getElementById(id);
        if (sec) { byId[id] = a; sections.push(sec); }
    }
    const activate = (id) => {
        for (const a of links) {
            const isCurrent = a.getAttribute('href') === '#' + id;
            a.classList.toggle('current', isCurrent);
            if (isCurrent) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
        }
        const sec = document.getElementById(id);
        const idx = sec && sec.querySelector('.sec-idx');
        if (idx) {
            clearTimeout(idx._flashT);
            idx.classList.remove('flash');
            void idx.offsetWidth;
            idx.classList.add('flash');
            idx._flashT = setTimeout(() => idx.classList.remove('flash'), 300);
        }
    };
    const io = new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) activate(e.target.id);
    }, { rootMargin: '-40% 0px -55% 0px' });
    for (const sec of sections) io.observe(sec);
}

// ---------- chapters band ----------

const CHAPTER_BAND_LINK_FIELDS = [
    'meetup_shortlink', 'meetup_url', 'website', 'community_url', 'discord_url'
];

function chapterHref(c) {
    for (const field of CHAPTER_BAND_LINK_FIELDS) {
        if (!c[field]) continue;
        try {
            const url = new URL(c[field]);
            if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
        } catch { /* next field */ }
    }
    return S.chaptersPage;
}

function setupChaptersBand() {
    const list = document.getElementById('chapters-ls');
    const count = document.getElementById('chapters-count');
    const win = document.getElementById('chapters-window');
    if (!list || !win) return;

    const render = (chapters) => {
        list.textContent = '';
        const total = document.createElement('span');
        total.className = 'ls-total';
        total.textContent = S.chaptersTotal(chapters.length);
        list.append(total);

        const rows = chapters.slice(0, 8).map((c) => {
            const a = document.createElement('a');
            a.className = 'ls-row';
            a.href = chapterHref(c);
            if (a.href.startsWith('http')) {
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
            }
            const perm = document.createElement('span');
            perm.className = 'ls-perm';
            perm.textContent = 'drwxr-xr-x';
            const name = document.createElement('span');
            name.className = 'ls-name';
            name.textContent = (c.emoji ? c.emoji + ' ' : '') + (c.name || c.slug || '');
            const loc = document.createElement('span');
            loc.className = 'ls-loc';
            loc.textContent = [c.city, c.country].filter(Boolean).join(', ');
            a.append(perm, name, loc);
            return a;
        });

        if (chapters.length > 8) {
            const more = document.createElement('a');
            more.className = 'ls-row';
            more.href = S.chaptersPage;
            const name = document.createElement('span');
            name.className = 'ls-name';
            name.textContent = S.chaptersMore(chapters.length - 8);
            more.append(name);
            rows.push(more);
        }

        const countries = new Set(chapters.map((c) => c.country).filter(Boolean));
        if (count) {
            count.textContent = S.chaptersCount(chapters.length, countries.size);
            count.hidden = false;
        }

        if (REDUCED_MOTION) {
            for (const r of rows) list.append(r);
        } else {
            rows.forEach((r, i) => setTimeout(() => list.append(r), 40 * (i + 1)));
        }
    };

    const fail = () => {
        list.textContent = '';
        const p = document.createElement('span');
        p.className = 'ls-total';
        p.append(document.createTextNode(S.chaptersFail));
        const a = document.createElement('a');
        a.href = S.chaptersPage;
        a.textContent = S.chaptersFailLink;
        p.append(a);
        list.append(p);
    };

    let started = false;
    const start = () => {
        if (started) return;
        started = true;
        window.sysarmyChapters().then(render).catch(fail);
    };

    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries, obs) => {
            if (!entries[0].isIntersecting) return;
            obs.disconnect();
            start();
        }, { threshold: 0.2 }).observe(win);
    } else {
        start();
    }
}

function setupNerdearlaBoot() {
    const sec = document.getElementById('nerdearla');
    if (!sec) return;
    sec.classList.add('armed');
    const boot = () => {
        if (REDUCED_MOTION) {
            sec.classList.add('flat', 'booted');
            setTimeout(() => sec.classList.add('on'), 30);
        } else {
            sec.classList.add('booted');
            setTimeout(() => sec.classList.add('on'), 560);
        }
    };
    if (!('IntersectionObserver' in window)) { boot(); return; }
    new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        obs.disconnect();
        boot();
    }, { threshold: 0.15 }).observe(sec);
}

document.addEventListener('DOMContentLoaded', () => {
    setupAdminfest();
    setupClock();
    setupHeroScramble();
    setupMotto();
    setupNerdearlaBoot();
    setupScrollSpy();
    setupChaptersBand();
    setupDiscordExplorer();

    const year = document.getElementById('current-year');
    if (year) year.textContent = new Date().getFullYear();

    loadPhotos().then((photos) => {
        setupPhotoCycle(photos.birras);
        setupBirrasSheet(photos.birras);
        setupNerdearlaPhotos(photos.nerdearla);
        setupAdminfestPhotos(photos.adminfest);
    });
});

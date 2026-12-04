const chaptersUrl = 'https://chapters.sysar.my/api/chapters/';
const isSpanish = document.documentElement.lang === 'es';
const copy = isSpanish ? {
    loading: 'Cargando chapters…',
    empty: 'Todavía no hay chapters para mostrar.',
    error: 'No pudimos cargar los chapters. Probá recargar la página.',
    community: 'Comunidad',
    event: 'Próximo meetup'
} : {
    loading: 'Loading chapters…',
    empty: 'There are no chapters to display yet.',
    error: 'Could not load the chapters. Try refreshing the page.',
    community: 'Community',
    event: 'Upcoming meetup'
};

const linkTypes = [
    ['website', 'Web', 'fa-solid fa-earth-americas'],
    ['community_url', copy.community, 'fa-solid fa-link'],
    ['discord_url', 'Discord', 'fa-brands fa-discord'],
    ['telegram_url', 'Telegram', 'fa-brands fa-telegram'],
    ['whatsapp_url', 'WhatsApp', 'fa-brands fa-whatsapp'],
    ['meetup_url', 'Meetup', 'fa-brands fa-meetup'],
    ['meetup_shortlink', copy.event, 'fa-solid fa-calendar-days'],
    ['twitter_url', 'Twitter', 'fa-brands fa-twitter'],
    ['github_url', 'GitHub', 'fa-brands fa-github'],
    ['instagram_url', 'Instagram', 'fa-brands fa-instagram']
];

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function chapterCard(chapter) {
    const card = element('article', chapter.slug === 'sysarmy' ? 'chapter-card main-chapter' : 'chapter-card');
    const header = element('div', 'chapter-header');
    if (chapter.emoji) {
        const emoji = element('span', 'chapter-flag', chapter.emoji);
        emoji.setAttribute('aria-hidden', 'true');
        header.append(emoji);
    }
    const info = element('div', 'chapter-info');
    info.append(element('h3', '', chapter.name));
    const location = [chapter.city, chapter.country].filter(Boolean).join(', ');
    if (location) info.append(element('p', 'chapter-location', location));
    header.append(info);
    card.append(header);
    if (chapter.description) card.append(element('p', '', chapter.description));

    const links = element('div', 'chapter-social');
    for (const [field, label, iconClass] of linkTypes) {
        if (!chapter[field]) continue;
        let url;
        try {
            url = new URL(chapter[field]);
        } catch {
            continue;
        }
        if (url.protocol !== 'https:' && url.protocol !== 'http:') continue;

        const link = element('a', 'social-link');
        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.title = label;
        link.setAttribute('aria-label', label);
        const icon = element('i', iconClass);
        icon.setAttribute('aria-hidden', 'true');
        link.append(icon);
        links.append(link);
    }
    if (links.childElementCount) card.append(links);
    return card;
}

async function loadChapters() {
    const grid = document.getElementById('chapters-grid');
    const status = document.getElementById('chapters-status');
    status.hidden = false;
    status.textContent = copy.loading;

    try {
        const response = await fetch(chaptersUrl, { credentials: 'omit' });
        if (!response.ok) throw new Error(`Chapters API returned ${response.status}`);
        const chapters = await response.json();
        const cards = chapters.map(chapterCard);
        grid.replaceChildren(...cards);
        status.textContent = cards.length ? '' : copy.empty;
        status.hidden = cards.length > 0;
    } catch {
        status.textContent = copy.error;
    }
}

loadChapters();

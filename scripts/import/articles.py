#!/usr/bin/env python3
"""Import blog articles / legal pages from saved HTML of the original
WordPress site into clean JSON (content/articles/<slug>.json).

Text is kept verbatim; only markup is cleaned (WP blocks, inline styles,
forms, global booking blocks, breadcrumbs, "Оновлено…" lines are removed).

Usage: python3 scripts/import/articles.py <dir-with-saved-html> <slug> [<slug> ...]
       (slug = URL path with '/' replaced by '__', file = <slug>.html)
"""
import json, re, sys, os
from bs4 import BeautifulSoup, NavigableString, Comment

SRC = sys.argv[1]
SLUGS = sys.argv[2:]
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'articles')
os.makedirs(OUT, exist_ok=True)

ALLOWED = {'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'em', 'b', 'i', 'a', 'img', 'figure',
           'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'blockquote', 'br', 'sup', 'sub'}
STOP_HEADINGS = ('Отримати консультацію або записатися на прийом',)
DROP_TEXT = re.compile(r'^(Оновлено|Головна\s*>|Читати\s+\d|Час читання)', re.I)


def abs_internal(u):
    if not u:
        return u
    u = u.strip()
    u = re.sub(r'^https?://(www\.)?dentalknysh\.com\.ua', '', u)
    return u or '/'


def pick_src(img):
    for k in ('data-src', 'data-lazy-src', 'src'):
        v = img.get(k)
        if v and not v.startswith('data:'):
            if v.startswith('/wp-content/'):
                v = 'https://dentalknysh.com.ua' + v
            # prefer the original (non-resized) upload
            return re.sub(r'-\d{2,4}x\d{2,4}(\.\w+)$', r'\1', v)
    return None


def meta(b, prop=None, name=None):
    t = b.find('meta', attrs={'property': prop}) if prop else b.find('meta', attrs={'name': name})
    return t['content'].strip() if t and t.get('content') else ''


def date_of(b, html):
    for key in ('article:modified_time', 'article:published_time'):
        v = meta(b, prop=key)
        if v:
            pub = meta(b, prop='article:published_time') or v
            return pub[:10], v[:10]
    m = re.search(r'"datePublished"\s*:\s*"([0-9-]{10})', html)
    m2 = re.search(r'"dateModified"\s*:\s*"([0-9-]{10})', html)
    return (m.group(1) if m else ''), (m2.group(1) if m2 else (m.group(1) if m else ''))


def clean(node):
    """Return cleaned HTML string for node's children."""
    out = []
    for c in list(node.children):
        if isinstance(c, Comment):
            continue
        if isinstance(c, NavigableString):
            out.append(str(c).replace('<', '&lt;').replace('>', '&gt;'))
            continue
        name = c.name
        if name in ('script', 'style', 'noscript', 'form', 'svg', 'button', 'iframe', 'input', 'select', 'textarea', 'nav'):
            if name == 'iframe':
                src = c.get('src') or c.get('data-src') or ''
                if 'youtube' in src:
                    out.append(f'<p><a href="{src}">Дивитися відео на YouTube</a></p>')
            continue
        if name == 'img':
            src = pick_src(c)
            if src:
                alt = (c.get('alt') or '').replace('"', '&quot;')
                out.append(f'<img src="{src}" alt="{alt}">')
            continue
        inner = clean(c)
        if name == 'h1':
            continue
        if name in ('h5', 'h6'):
            name = 'h4'
        if name not in ALLOWED:
            out.append(inner)
            continue
        if name == 'a':
            h = abs_internal(c.get('href') or '')
            if not h or h.startswith('#form') or 'wp-content/uploads' in h and re.search(r'\.(jpe?g|png|webp)$', h):
                out.append(inner)
                continue
            out.append(f'<a href="{h}">{inner}</a>')
            continue
        attrs = ''
        if name in ('h2', 'h3') and c.get('id'):
            attrs = f' id="{c["id"]}"'
        if name in ('td', 'th'):
            for k in ('colspan', 'rowspan'):
                if c.get(k):
                    attrs += f' {k}="{c[k]}"'
        out.append(f'<{name}{attrs}>{inner}</{name}>' if name not in ('br',) else '<br>')
    return ''.join(out)


def process(slug):
    path = os.path.join(SRC, slug + '.html')
    html = open(path, encoding='utf-8', errors='ignore').read()
    b = BeautifulSoup(html, 'lxml')
    main = b.find('main') or b.body
    h1 = main.find('h1')
    title = h1.get_text(' ', strip=True) if h1 else (b.title.get_text() if b.title else slug)
    # cut global booking block and everything after it
    for h in main.find_all(['h2', 'h3', 'h4']):
        if any(h.get_text(' ', strip=True).startswith(s) for s in STOP_HEADINGS):
            for sib in list(h.find_all_next()):
                if sib in main.descendants:
                    try: sib.decompose()
                    except Exception: pass
            h.decompose()
            break
    for el in main.select('.page-header, .breadcrumbs, .rank-math-breadcrumb, .wp-block-spacer, .wpcf7, .wp-block-buttons, .ivory-search, .toc, .ez-toc-container, #ez-toc-container'):
        el.decompose()
    for p in main.find_all(['p', 'div', 'span']):
        t = p.get_text(' ', strip=True)
        if t and DROP_TEXT.match(t) and len(t) < 120:
            p.decompose()
    body = clean(main)
    # tidy: drop empty paragraphs / list items, collapse whitespace
    body = re.sub(r'\s+', ' ', body)
    for _ in range(3):
        body = re.sub(r'<(p|li|strong|em|h2|h3|h4|figure|figcaption|blockquote)>\s*(&nbsp;| )?\s*</\1>', '', body)
    body = re.sub(r'<p>\s*(<br>\s*)+', '<p>', body)
    body = body.replace('▫️', '').replace('✔️', '').strip()
    published, modified = date_of(b, html)
    cover = meta(b, prop='og:image')
    if cover:
        cover = re.sub(r'-\d{2,4}x\d{2,4}(\.\w+)$', r'\1', cover)
    first_img = re.search(r'<img src="([^"]+)"', body)
    data = {
        'path': '/' + slug.replace('__', '/') + '/',
        'title': title,
        'metaTitle': (b.title.get_text(strip=True) if b.title else title).replace(' - Cтоматологія Dentalknysh', '').replace(' - Стоматологія Dentalknysh', ''),
        'metaDescription': meta(b, name='description') or meta(b, prop='og:description'),
        'published': published,
        'modified': modified,
        'cover': cover or (first_img.group(1) if first_img else ''),
        'html': body,
        'words': len(re.sub(r'<[^>]+>', ' ', body).split()),
    }
    with open(os.path.join(OUT, slug + '.json'), 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    return data


for s in SLUGS:
    try:
        d = process(s)
        print(f"{s}: {d['words']} words, {d['published']}")
    except Exception as e:
        print('ERR', s, e)

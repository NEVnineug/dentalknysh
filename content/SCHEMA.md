# Content schema (DentalKnysh redesign)

Source of truth: the current site dentalknysh.com.ua. Every fact, number, price,
name, date, guarantee, brand, duration and claim in these files MUST come from the
source page text. Never invent facts, reviews, statistics, prices or features.
Rewording for clarity is allowed (shorter sentences, better headings, splitting
walls of text into lists) — changing meaning is not.

All files are UTF-8 JSON, Ukrainian language. Internal links are root-relative
paths with trailing slash, exactly as the original URL path, e.g. `/viniry/`,
`/cini/#implant-zuba-cina`, `/implantaciya-zybiv/all-on-6-vartist-povnogo-komplektu-implantacii-zubiv/`.
Images: keep the ORIGINAL absolute image URL (https://dentalknysh.com.ua/wp-content/uploads/...)
— a build step downloads and optimises them. Prefer the largest variant (strip `-300x200`
style size suffixes only if you are sure; otherwise keep the URL as found).

Inline text formatting allowed inside any string: `**bold**` and `[link text](/path/)`.
No HTML in strings.

## Page file: `content/pages/<slug>.json`

`<slug>` = URL path without slashes, nested paths joined with `__`
(e.g. `implantaciya-zybiv__all-on-6-vartist-povnogo-komplektu-implantacii-zubiv`).

```jsonc
{
  "path": "/viniry/",                 // original URL path
  "kind": "service",                  // service | price | gallery | doctor | info | landing | promo
  "category": "aesthetic",            // one of: implant, aesthetic, ortho, therapy, surgery, prosthetics, hygiene, gnathology, kids, diagnostics, clinic, prices
  "metaTitle": "…",                   // <= 60 chars, keep main keyword of the original <title>
  "metaDescription": "…",             // 140–160 chars, factual, no emoji spam
  "breadcrumb": [{"label": "Послуги", "href": "/vsi-poslugi/"}],  // parents only (Home is added automatically)
  "eyebrow": "Естетична стоматологія",// short label above H1
  "h1": "Керамічні вініри",
  "lead": "1–2 sentences: what it is / for whom, from the source.",
  "heroImage": {"src": "https://dentalknysh.com.ua/wp-content/uploads/…", "alt": "…"},  // optional
  "facts": [ {"value": "3–6 міс", "label": "від консультації до коронки"} ],          // 0–4 key numbers, ONLY if present in source
  "toc": true,                          // show sticky table of contents for long pages
  "sections": [ /* see section types */ ],
  "faq": [ {"q": "…", "a": "…"} ],    // only Q&A present (or clearly answerable verbatim) in the source
  "priceRefs": ["implant-zuba-cina"], // ids of sections in content/prices.json relevant to this page (see list below)
  "doctors": ["knysh-ii"],            // ids from content/doctors.json relevant to this page (see list below)
  "related": ["/synuslifting/", "/naroshuvannya-kistky-cina/"],  // 2–6 related internal pages
  "cta": {"title": "…", "text": "…"} // optional override for the final booking CTA, from source wording
}
```

### Section types (array `sections`, keep source order unless a better logical order is obvious)

Every section has `"id"` (latin slug, used for anchors/TOC — reuse original anchor ids when present, e.g. `vydy`, `etapy`, `faq`) and `"title"`.

- `{"type":"text", "id","title", "paragraphs":["…"], "image":{src,alt}?, "aside":"short highlighted note"?}`
- `{"type":"list", "id","title", "intro":"…"?, "style":"check|bullet|numbered|cards", "items":[{"title":"…"?, "text":"…"}]}`
   - `cards` = 2–8 items each with short title + 1–2 sentence text (benefits, indications, types)
- `{"type":"steps", "id","title", "intro"?, "items":[{"title":"…","text":"…","meta":"30–60 хв"?}]}`  — processes / stages
- `{"type":"split", "id","title", "columns":[{"title":"Тимчасові","items":["…"]},{"title":"Абсолютні","items":["…"]}]}` — e.g. contraindications, pros/cons
- `{"type":"table", "id","title", "intro"?, "head":["…"], "rows":[["…"]], "note"?}` — comparisons
- `{"type":"brands", "id","title", "intro"?, "items":[{"name":"Straumann","origin":"Швейцарія","image":{src,alt}?,"text"?}]}`
- `{"type":"gallery", "id","title", "intro"?, "items":[{"src","alt","caption"?}]}` — before/after photos, clinic photos
- `{"type":"videos", "id","title", "items":[{"url":"https://youtu.be/…","title":"…","thumb":{src,alt}?}]}`
- `{"type":"quote", "id","title"?, "text":"…", "author":"…"?}` — a key statement worth highlighting (from source)
- `{"type":"reviews", "id","title", "items":[{"author":"…","text":"…","date"?, "source"?, "rating"?}]}` — ONLY real reviews quoted on the source page
- `{"type":"prices", "id","title", "intro"?, "rows":[{"name":"…","price":"…","note"?}], "note"?}` — page-specific price rows copied EXACTLY from the source page
- `{"type":"links", "id","title", "items":[{"title":"…","text"?, "href":"/…/"}]}` — e.g. "read more" cards to sub-pages / articles
- `{"type":"callout", "id","title", "text":"…", "tone":"info|promo|warning"}` — promotions, guarantees, important notes

Drop from the source: repeated global blocks (the site-wide booking form, footer, contacts block, global
FAQ that is identical on many pages), "Оновлено … • Читати N хв" lines, table-of-contents link lists
(the template builds its own), and duplicated paragraphs. Keep: everything page-specific.

## priceRefs ids (content/prices.json)
panoramnyy-znimok-lviv-cina (КТ, рентген) · profesiyna-chystka-zubiv-lviv-ciny (гігієна) ·
vidbiluvannya-zubiv-lviv-ciny (відбілювання) · stomatologiya-lviv-ciny (терапія: карієс, композитні вініри) ·
price-parodontologiya (ясна) · likuvannya-zubiv-pid-microskopom-lviv-ciny (канали під мікроскопом) ·
vudalyty-zub-cina (хірургія, видалення, кісткова пластика) · price-implants-ua (імплантація, синус-ліфтинг) ·
koronky-viniry-protezy-na-zuby-lviv-ciny (вініри, коронки, протези) · brekety-elaynery-lviv-ciny (брекети, елайнери) ·
dytyacha-stomatologiya-lviv (дитяча) · gnatolog-lviv-ciny (гнатологія) · konsultaciia-nutriciologa (нутріціолог)

## doctor ids (content/doctors.json)
knysh-ii (Книш Ігор Ігорович, головний лікар, хірург-імплантолог, ортопед) · knysh-iv (Книш Ігор Віталійович, ортопед) ·
krutnyk (Крутник Юлія, терапевт, дитячий) · bonar (Бонар (Шелухіна) Валерія, ортодонт) · kushynskyi (Кушинський Дмитро, ендодонтист) ·
borusevych (Борусевич Любомир, хірург, ортопед) · dorosh (Дорош Богдана, гнатолог) · kerestesh (Керестеш Артур, ендодонтист) ·
fedkiv (Федьків Марія, ортодонт) · horbaniuk (Горбанюк Роман, терапевт) · zhuk (Жук Василина, гігієніст) ·
zakharkiv (Захарків Марія, гігієніст) · komarnytska (Комарницька Ірина, пародонтолог — only if source confirms)

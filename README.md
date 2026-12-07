# DentalKnysh — новий сайт стоматології

Редизайн і повна перебудова сайту [dentalknysh.com.ua](https://dentalknysh.com.ua) (стоматологія DentalKnysh, Львів, вул. Стуса, 24).
Сайт статичний: контент у JSON → генератор на Node.js → готові HTML-сторінки в `dist/`. Адреси сторінок збережено як на старому сайті (SEO).

## Швидкий старт

```bash
npm install
npm run build     # збирає сайт у dist/
npm run check     # перевірка посилань, якорів, alt, h1, meta
npm run serve     # локальний сервер http://127.0.0.1:8080 (потрібен PHP для форми)
```

`npm run images` повторно завантажує й оптимізує зображення зі старого сайту (WebP 480/800/1200/1800 px) — потрібно лише якщо в контенті з’явилися нові картинки.

## Розгортання

Скопіюйте вміст `dist/` у корінь сайту на хостингу з Apache + PHP:

- `.htaccess` — 301-редиректи дублікатів, HTTPS, кешування, сторінка 404;
- `send.php` — обробник форм запису: надсилає заявку на `dentalknysh@gmail.com` (через `mail()` хостингу) і зберігає копію в `../form-log/` (поза веб-коренем). Адресу можна змінити в `scripts/build.mjs` (константа `MAIL_TO`);
- `sitemap.xml`, `robots.txt`.

Якщо на хостингу немає функції `mail()`, заявки все одно зберігаються в `form-log/`; для надійної доставки варто підключити SMTP.

## Структура

| Шлях | Що це |
|---|---|
| `content/site.json` | Глобальні дані: телефони, адреса, графік, ліцензія, соцмережі, рейтинг |
| `content/pages/*.json` | Сторінки послуг, лікарів, акцій, цін, інформаційні (схема — `content/SCHEMA.md`) |
| `content/prices.json` | Повний прайс (перенесено з сайту 1:1) |
| `content/doctors.json` | Лікарі |
| `content/articles/*.json` | Статті блогу та юридичні сторінки |
| `content/calculator.json`, `content/quiz.json` | Калькулятор імплантації та тест (логіка як в оригіналі) |
| `scripts/lib/*.mjs` | Шаблони: макет, секції, сторінки, головна |
| `src/static/` | CSS, JS, шрифти, логотипи, оптимізовані зображення |

Щоб змінити текст — редагуйте відповідний JSON і запустіть `npm run build`.

## Демо-версія на GitHub Pages

Workflow `.github/workflows/pages.yml` при кожному push збирає сайт і публікує його на GitHub Pages: **https://nevnineug.github.io/dentalknysh/**.
Одноразове налаштування: *Settings → Pages → Build and deployment → Source: GitHub Actions*, потім *Actions → Deploy preview to GitHub Pages → Run workflow*.

Демо-версія відрізняється від робочої лише технічно (`scripts/preview.mjs`): посилання мають префікс `/dentalknysh/`, сторінки закриті від індексації (`noindex`), а форма запису не надсилає заявки (на GitHub Pages немає PHP) — замість цього показує пояснення з телефоном. Локально: `npm run build:pages`.
Для бойового хостингу використовуйте звичайний `npm run build`.

# Сайт GTI

Next.js, шість мов, готові сторінки без сервера.

Збірка йде в три кроки:

1. `scripts/fetch-content.mjs` забирає весь опублікований контент із CMS у `.content/content.json`. Якщо CMS недоступна, збірка зупиняється і на сайті лишається попередня версія.
2. `next build` робить з нього сторінки.
3. `scripts/finish-export.mjs` переносить українські сторінки в корінь і перевіряє результат у папці `out`.

```bash
pnpm --filter gti-web build
```

```bash
pnpm --filter gti-web preview
```

Реквізити фірми для підвалу: `src/config/site.ts`. Контакти: `src/config/site-contact.ts`. Тексти сторінок: `messages/`.

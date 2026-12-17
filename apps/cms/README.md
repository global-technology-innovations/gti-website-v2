# CMS сайту GTI

Strapi 5. Клієнт редагує тут контент, а сайт (`apps/web`) забирає його під час збірки.

| Що | Де |
|---|---|
| Запуск, DigitalOcean, змінні середовища | `docs/deploy.md`, `.env.example` |
| Інструкція для клієнта | `docs/cms-guide.md` |
| Форми, листи, видалення старих заявок | `src/utils/submissions.js` |
| Ключ, яким сайт читає контент | `src/utils/site-token.js` |
| Перезбірка сайту після публікації | `src/utils/site-rebuild.js` |
| Перше наповнення | `scripts/import-content.js` |

Публічного доступу до контенту немає: без ключа API відповідає 401. Анонімно можна лише надіслати форму.

```bash
pnpm --filter cms-gti dev
```

```bash
pnpm --filter cms-gti test
```

# Запуск на DigitalOcean

Два окремі застосунки App Platform з одного репозиторію:

- **gti-cms** — Strapi 5, база Postgres, файли у Spaces;
- **gti-site** — готові сторінки. Збирається сам після публікації в CMS.

Орієнтовно $30 на місяць без податків: CMS $10, база $15, Spaces $5, сайт безкоштовно.

## 1. Підготовка

1. Акаунт DigitalOcean на пошту й картку клієнта. Вас додати в команду.
2. GitHub: користувач, який підключає DigitalOcean, повинен мати роль Maintainer або Owner.
3. Код має бути в гілці `main`.
4. Акаунт Resend на пошту клієнта.

## 2. База, файли, пошта

1. **Databases → Create**: PostgreSQL, регіон Frankfurt, найменший розмір, назва `gti-db`.
2. **Spaces → Create**: Frankfurt, назва `gti-media`, CDN увімкнути, список файлів закрити (Restrict File Listing).
   Якщо назва зайнята, візьміть іншу і змініть `SPACES_BUCKET` та `SPACES_CDN_URL` у `.do/cms.app.yaml`.
3. **Spaces → Access Keys**: ключ лише для цього сховища, права Read/Write/Delete.
4. **Resend → Domains**: додати `global-technology-innovations.com`. Записи, які покаже Resend, внести в Namecheap
   (Domain List → Manage → Advanced DNS). Наявні записи MX і SPF для `privateemail.com` не видаляти.
   Дочекатися статусу Verified і створити API-ключ із правом Sending access.

## 3. CMS

1. Згенерувати секрети. Для `APP_KEYS` потрібні два значення через кому, для решти по одному:
   ```bash
   openssl rand -hex 32
   ```
2. **Apps → Create App → Upload App Spec**, файл `.do/cms.app.yaml`. Заповнити всі поля SECRET.
   `DO_API_TOKEN` і `DO_SITE_APP_ID` поки порожні, заповнимо в кроці 5.
3. Поки домен не підключено, тимчасово вказати в `PUBLIC_URL` адресу `https://….ondigitalocean.app` і зробити Deploy:
   адреса вшивається в адмінку під час збірки.
4. **Одразу** відкрити `/admin` і створити адміністратора. Доти це може зробити будь-хто.

## 4. Контент

Виконується один раз із комп'ютера, де є папки `content` і `backups/videos-web`.

1. База → Settings → Trusted Sources: тимчасово додати свою IP-адресу.
2. Задати в терміналі через `export` змінні бази з публічним хостом: `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`,
   `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `DATABASE_CA` (вміст файлу CA certificate з панелі бази), а також
   `SPACES_KEY`, `SPACES_SECRET`, `SPACES_ENDPOINT`, `SPACES_REGION`, `SPACES_BUCKET`, `SPACES_CDN_URL`. Потім:
   ```bash
   pnpm --filter cms-gti import-content
   ```
   Якщо імпорт перервався, запустіть його ще раз: він продовжить із того самого місця.
3. Прибрати свою IP-адресу, лишити доступ тільки для застосунку `gti-cms`.

Послуги з'являться опублікованими, об'єкти портфоліо — чернетками: у них бракує фактів від клієнта.

## 5. Сайт

1. **Create App → Upload App Spec**, файл `.do/site.app.yaml`. `CMS_API_TOKEN` — те саме значення, що `SITE_API_TOKEN` у CMS.
   `NEXT_PUBLIC_CMS_URL` поки вказує на тимчасову адресу CMS.
2. Додати тимчасову адресу сайту в `SITE_URL` у CMS через кому, інакше форми не працюватимуть.
3. **API → Tokens**: токен лише з правами `app:read` і `app:update`, строк дії **No expiry**. Прострочений токен означає,
   що сайт перестане оновлюватися; тоді CMS надішле лист на `FORMS_TO_EMAIL`. Записати в CMS як `DO_API_TOKEN`,
   а ID застосунку сайту (з адреси сторінки в панелі) як `DO_SITE_APP_ID`.
4. Опублікувати щось у CMS і переконатися, що за хвилину в `gti-site` почалася нова збірка.

## 6. Перевірка до зміни домену

- [ ] Сторінки відкриваються всіма мовами, зокрема адреси без риски в кінці (`/about`).
- [ ] Лист із форми дійшов на `info@` і не потрапив у спам.
- [ ] CV у PDF прийшло вкладенням.
- [ ] Фото, завантажене в CMS, лишається після повторного деплою CMS.
- [ ] CMS вимкнено (Settings → Maintenance): сайт працює, форма показує помилку й телефон.
- [ ] `https://<cms>/api/services` без ключа відповідає 401.
- [ ] Обмеження частоти не обходиться підробленою адресою: 11 запитів поспіль
      `curl -X POST -H "do-connecting-ip: 1.2.3.N" https://<cms>/api/contact-form` з різними N мають закінчитися відповіддю 429.
- [ ] Базу відновлено з копії в окремий кластер, тестовий кластер видалено.

## 7. Домен

У Namecheap → Advanced DNS замінити записи Vercel на ті, які покаже App Platform у Settings → Domains:
`www` і `cms` через CNAME, корінь через A-записи. DNSSEC має бути вимкнений. MX і TXT не чіпати.

Потім повернути в `PUBLIC_URL`, `SITE_URL` і `NEXT_PUBLIC_CMS_URL` постійні адреси і перезібрати обидва застосунки.

Якщо щось пішло не так, поверніть старі записи: сайт на Vercel лишається запасним щонайменше 2 тижні.

## 8. Після запуску

- **Uptime**: перевірки головної сторінки та `https://cms…/_health`, сповіщення на пошту.
- **GitHub → Settings → Code security**: увімкнути Dependabot alerts.
- Раз на місяць: тестова заявка з форми й оновлення Strapi, якщо є критична вразливість.
- Пошта й картка акаунта DigitalOcean мають бути чинні: за несплату ресурси видаляють.

## Локальний запуск

```bash
pnpm install
```

```bash
pnpm --filter cms-gti dev
```

Сайт: скопіювати `apps/web/.env.example` у `apps/web/.env.local`, вписати `CMS_API_TOKEN` (те саме значення, що `SITE_API_TOKEN` у CMS), потім:

```bash
pnpm --filter gti-web dev
```

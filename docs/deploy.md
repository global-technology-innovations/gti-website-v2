# Запуск на DigitalOcean

Два окремі застосунки App Platform з одного репозиторію:

- **gti-cms** — Strapi 5, база Postgres, файли у Spaces;
- **gti-site** — готові сторінки. Збирається сам після публікації в CMS.

Орієнтовно $30 на місяць без податків: CMS $10, база $15, Spaces $5, сайт безкоштовно
(понад 1 ГіБ трафіку на місяць — $0.02 за ГіБ).

## 1. Підготовка

1. Акаунт DigitalOcean на пошту й картку клієнта. Вас додати в команду.
2. GitHub: підключати DigitalOcean через акаунт власника репозиторію (`global-technology-innovations`).
   Його основна пошта має бути робочою, інакше можна втратити доступ і до коду, і до хостингу.
3. Vercel → Settings → Git: **від'єднати репозиторій**, щоб новий код не потрапив на старий хостинг.
   Сам сайт там далі працює.
4. Злити код у гілку `main`.
5. Акаунт Resend на пошту клієнта.
6. Скринька `info@` має працювати: на неї приходять усі заявки, і вона вказана на сайті. Перевірити, що підписка
   Private Email чинна, увімкнути автопродовження, надіслати й отримати тестовий лист.
7. Перенести DNS у Cloudflare (нижче). Робити заздалегідь: зміна серверів імен може тривати до двох діб.

### DNS у Cloudflare

Домен лишається в Namecheap, у Cloudflare переїжджають лише записи. Тариф Free.

1. Зберегти всі наявні записи. Вони знадобляться і для перенесення, і якщо треба буде повернутися.
2. Cloudflare → додати домен, тариф Free. Сервери імен поки **не міняти**.
3. Звірити записи. Автоматичний пошук Cloudflare знаходить не все, найчастіше губляться TXT і SRV. Мають бути:

   | Тип | Name | Значення |
   |---|---|---|
   | A, CNAME | `@`, `www` | поточні адреси Vercel |
   | TXT | `_vercel`, `_vercel.www` | перевірка домену Vercel, потрібні до зміни домену |
   | MX | `@` | `mx1.privateemail.com` і `mx2.privateemail.com`, priority 10 |
   | TXT | `@` | `v=spf1 include:spf.privateemail.com ~all` |
   | TXT | `privateemail._domainkey` | DKIM із панелі Private Email (для підписок до 02.06.2026 — `default._domainkey`) |
   | CNAME | `mail`, `autoconfig`, `autodiscover` | `privateemail.com` |
   | SRV | `_autodiscover._tcp` | `0 0 443 privateemail.com` |

4. Усі записи перемкнути на **DNS only** (сіра хмарка). Помаранчева тут шкодить: App Platform уже має свою CDN,
   через чужий проксі не перевіряється домен, ламається пошта, а обмеження частоти заявок бачить адресу
   Cloudflare замість адреси відвідувача.
5. Namecheap → Domain → Nameservers → **Custom DNS**: вписати два сервери, які дав Cloudflare. DNSSEC має бути вимкнений.
6. Дочекатися статусу Active, перевірити сайт і пошту. Далі записи міняються лише в Cloudflare, Advanced DNS у Namecheap не діє.

### Ключі

Ключі не пишуть у чат, листи чи репозиторій. На Mac їх зберігає Keychain; команда сама попросить вставити значення:

```bash
security add-generic-password -U -a gti -s gti-cloudflare -w
```

| Назва | Що це |
|---|---|
| `gti-cloudflare` | Cloudflare API token, шаблон Edit zone DNS, лише цей домен |
| `gti-digitalocean` | DigitalOcean token, Full Access, строк 30 днів |
| `gti-resend` | Resend API key, Full access: щоб додати домен і створити окремий ключ лише для надсилання |

Після запуску всі три видалити і в сервісах, і в Keychain.

## 2. База, файли, пошта

1. **Databases → Create**: PostgreSQL, **Standard Edition, 1 GiB RAM, один вузол, $15**, регіон Frankfurt, назва `gti-db`.
   Не Advanced Edition: вона від $130 і не дає потрібного сертифіката.
2. **Spaces → Create**: Frankfurt, назва `gti-media`, CDN увімкнути, список файлів закрити (Restrict File Listing).
   Якщо назва зайнята, візьміть іншу і змініть `SPACES_BUCKET` та `SPACES_CDN_URL`.
3. **Spaces → Access Keys**: ключ лише для цього сховища, права Read/Write/Delete.
4. **Resend → Domains**: додати `global-technology-innovations.com`, регіон Ireland (`eu-west-1`), і внести показані записи
   в Cloudflare як **DNS only**. Вони стосуються `send`, `rsend` і `resend._domainkey`, тож записи скриньки `info@` не міняти.
   Додати TXT `_dmarc` зі значенням `v=DMARC1; p=none;`, якщо його ще немає.
   Дочекатися статусу Verified і створити API-ключ із правом Sending access.

## 3. CMS

1. Встановити `doctl` і дати йому токен на час роботи в цьому терміналі:
   ```bash
   brew install doctl
   ```
   ```bash
   export DIGITALOCEAN_ACCESS_TOKEN="$(security find-generic-password -a gti -s gti-digitalocean -w)"
   ```
2. У панелі DigitalOcean почати Create App → GitHub, дати доступ лише до цього репозиторію і закрити створення.
3. Згенерувати секрети. Для `APP_KEYS` потрібні два значення через кому, для решти по одному:
   ```bash
   openssl rand -hex 32
   ```
4. Скопіювати `.do/cms.app.yaml` **за межі репозиторію**, вписати в копії секрети як `value: "…"`.
   Блок `domains` поки прибрати. `SITE_URL` лишити, `DO_API_TOKEN` і `DO_SITE_APP_ID` поки без значень.
5. Створити застосунок:
   ```bash
   doctl apps create --spec ~/cms.app.yaml
   ```
6. **Одразу** після запуску відкрити `https://….ondigitalocean.app/admin` і створити адміністратора.
   Доти це може зробити будь-хто.
7. У Settings → Environment Variables записати в `PUBLIC_URL` тимчасову адресу CMS.

Далі змінюйте значення лише в панелі. Файл із репозиторію на робочий застосунок не накладайте: секрети в ньому порожні.

## 4. Контент

Виконується один раз із комп'ютера, де є папки `content` і `backups/videos-web`.

1. База → **Network Access** → Add Trusted Sources: **спершу застосунок `gti-cms`**, потім своя IP-адреса.
   Якщо додати лише свою адресу, CMS втратить доступ до бази.
2. Задати в терміналі через `export` змінні бази з публічним хостом: `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`,
   `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `DATABASE_CA` (вміст файлу CA certificate з панелі бази), а також
   `SPACES_KEY`, `SPACES_SECRET`, `SPACES_ENDPOINT`, `SPACES_REGION`, `SPACES_BUCKET`, `SPACES_CDN_URL`. Потім:
   ```bash
   pnpm --filter cms-gti import-content
   ```
   Якщо імпорт перервався, запустіть його ще раз: він продовжить із того самого місця.
3. Прибрати свою IP-адресу. Застосунок `gti-cms` у списку лишити.

Послуги з'являться опублікованими, об'єкти портфоліо — чернетками: у них бракує фактів від клієнта.

## 5. Сайт

1. Скопіювати `.do/site.app.yaml` за межі репозиторію. `CMS_API_TOKEN` — те саме значення, що `SITE_API_TOKEN` у CMS,
   `NEXT_PUBLIC_CMS_URL` — тимчасова адреса CMS. Блок `domains`, перше правило в `ingress` і рядок `disable_email_obfuscation` поки прибрати:
   останній платформа приймає лише разом із власним доменом. Створити:
   ```bash
   doctl apps create --spec ~/site.app.yaml
   ```
2. Додати тимчасову адресу сайту в `SITE_URL` у CMS через кому, інакше форми не працюватимуть.
3. **API → Tokens**: Custom Scopes, право `app:update` (панель сама додасть потрібні права на читання), строк дії **No expiry**.
   Прострочений токен означає, що сайт перестане оновлюватися; тоді CMS надішле лист на `FORMS_TO_EMAIL`.
   Записати токен у CMS як `DO_API_TOKEN`, а ID застосунку сайту як `DO_SITE_APP_ID`. ID показує:
   ```bash
   doctl apps list
   ```
4. Змінити текст будь-якої послуги, натиснути Publish і дочекатися, поки **новий текст з'явиться на сайті**.
   Самого запуску збірки недостатньо.
5. Видалити копії файлів із секретами. Тимчасові ключі видалити після зміни домену.

## 6. Перевірка до зміни домену

- [ ] Сторінки відкриваються всіма мовами, зокрема адреси без риски в кінці (`/about`), меню працює.
- [ ] Лист із форми дійшов на `info@` і не потрапив у спам.
- [ ] CV у PDF прийшло вкладенням.
- [ ] Фото, завантажене в CMS, лишається після повторного деплою CMS.
- [ ] CMS вимкнено (Settings → Maintenance): сайт працює, форма показує помилку й телефон.
- [ ] `https://<cms>/api/services` без ключа відповідає 401.
- [ ] Обмеження частоти не обходиться підробленою адресою: 11 запитів поспіль
      `curl -X POST -H "do-connecting-ip: 1.2.3.N" https://<cms>/api/contact-form` з різними N мають закінчитися відповіддю 429.
- [ ] Базу відновлено з копії в окремий кластер, тестовий кластер видалено.

## 7. Домен

1. Заздалегідь поставити в Cloudflare TTL записів `@` і `www` 5 хвилин.
2. У кожному застосунку **Networking → Domains**: для CMS `cms.…`, для сайту `www.…` (основний) і адреса без `www`.
   Адреса без `www` має перенаправляти на `www`: це перше правило `ingress` у `.do/site.app.yaml`.
   Разом із доменом повернути `disable_email_obfuscation: true`.
3. У Cloudflare замінити записи Vercel для `@` і `www` на адресу, яку покаже App Platform, і додати `cms`.
   Усі три — CNAME і **DNS only**; корінь Cloudflare сам перетворить на A-запис. Записи MX, TXT і SRV не чіпати.
   Якщо є записи CAA, вони мають дозволяти `letsencrypt.org` і `pki.goog` (17.12.2026 їх не було).
4. Кілька хвилин, доки видаються сертифікати, сайт може не відкриватися. Робіть це ввечері.
5. Повернути в `PUBLIC_URL`, `SITE_URL` і `NEXT_PUBLIC_CMS_URL` постійні адреси і перезібрати обидва застосунки.

Якщо щось пішло не так, поверніть записи зі знімка: старий сайт на Vercel ще працює.
Коли новий сайт перевірено на домені, видалити проєкт у Vercel і записи `_vercel` та `_vercel.www` у Cloudflare.

## 8. Після запуску

- **Uptime**: перевірки головної сторінки та `https://cms…/admin/init`, сповіщення на пошту.
  Адреса `/_health` не помічає, що впала база.
- **GitHub → Settings → Code security**: увімкнути Dependabot alerts.
- Раз на місяць: тестова заявка з форми й оновлення Strapi, якщо є критична вразливість.
- Пошта й картка акаунта DigitalOcean мають бути чинні: за несплату ресурси видаляють.

## Локальний запуск

1. ```bash
   pnpm install
   ```
2. Скопіювати `apps/cms/.env.example` у `apps/cms/.env`. Заповнити п'ять секретів Strapi і `SITE_API_TOKEN` випадковими значеннями.
3. ```bash
   pnpm --filter cms-gti import-content
   ```
4. ```bash
   pnpm --filter cms-gti dev
   ```
5. Скопіювати `apps/web/.env.example` у `apps/web/.env.local`, вписати `CMS_API_TOKEN` (те саме, що `SITE_API_TOKEN`), потім:
   ```bash
   pnpm --filter gti-web dev
   ```

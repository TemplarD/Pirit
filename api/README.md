# GrinderMaster API

Next.js API Routes + Prisma + PostgreSQL. Все ответы — JSON, ошибки — `{ "error": "текст" }`.

## Доступ

| Тип | Требования |
|---|---|
| Публичные | без авторизации |
| Админские | заголовок `Authorization: Bearer <token>` **или** cookie `admin_token` (httpOnly), роль `ADMIN` |
| IP-фильтр | дополнительно к авторизации для `/api/admin/*` и `/api/logs`, если задан `ADMIN_IP_ALLOWLIST` |

Токен выдаёт `POST /api/auth/login`, живёт 24 часа. Второй фактор — TOTP (Google Authenticator).

## Эндпоинты

### Публичные

- `GET /api/health` — состояние сервиса (200 / 503), реальная проверка БД
- `GET /api/products?category=&featured=&page=&limit=` — только опубликованные товары
- `GET /api/products/[id]` — карточка (скрытые товары отдают 404)
- `GET /api/services?category=&featured=&page=&limit=` — опубликованные услуги
- `GET /api/services/[id]` — услуга
- `GET /api/categories` — категории с числом опубликованных товаров
- `GET /api/categories/[id]` — категория с товарами
- `GET /api/components?category=&active=` — компоненты конструктора
- `GET /api/assembly-nodes` — узлы сборки
- `GET /api/configs?preset=&public=` — публичные пресеты и конфигурации
- `POST /api/configs` — сохранить конфигурацию из конструктора (лимит 20 / 10 мин)
- `POST /api/requests` — заявка с сайта (лимит 5 / 10 мин, поле-ловушка `website`, уведомление в Telegram)
- `GET /api/seo`, `GET /api/navigation` — контент для SEO и меню
- `GET /uploads/<file>` — загруженные изображения (или nginx в docker-профиле)

### Админские

- `POST /api/auth/login` — `{ email, password, code? }` → `{ token, user }` + httpOnly cookie
- `POST /api/auth/verify` — проверка сессии
- `GET/POST/DELETE /api/auth/2fa` — настройка, включение и отключение TOTP (отключение требует пароль)
- `POST/DELETE /api/auth/telegram/bind` — привязка Telegram
- `GET /api/requests` — список заявок (персональные данные)
- `GET /api/admin/requests`, `PUT /api/admin/requests?id=` — заявки и смена статуса
- `POST/PUT/DELETE /api/products[...]`, `.../services[...]`, `.../categories[...]` — CRUD каталога
- `POST /api/components`, `POST /api/assembly-nodes` — конструктор
- `POST /api/upload` — изображение товара (`multipart/form-data`, поле `file`, до 8 МБ, JPEG/PNG/WebP/GIF)
- `GET/POST/DELETE /api/logs` — журнал действий админки
- `GET /api/analytics` — сводка по каталогу и заявкам
- `POST /api/seo`, `POST /api/navigation` — правка контента

## Валидация

Все входные данные проверяются zod-схемами (`lib/validation.ts`). Ошибка — 400 с массивом `issues`.
Ошибки Prisma (`P2002`, `P2025`, `P2003`) переводятся в 409 / 404 / 400 (`lib/http-errors.ts`).

## Ограничения частоты (`lib/rate-limit.ts` + `middleware.ts`)

| Маршрут | Лимит |
|---|---|
| `POST /api/auth/login` | 10 / 10 мин на IP, плюс 8 / 10 мин на пару email+IP |
| `POST /api/auth/2fa` | 20 / 10 мин |
| `POST /api/requests` | 5 / 10 мин |
| `POST /api/configs` | 20 / 10 мин |
| остальные `/api/*` | 600 / мин |

Превышение — 429 с заголовком `Retry-After`. Счётчики в памяти процесса: при нескольких инстансах
их нужно перенести в Redis.

## Запуск

```bash
cd api
npm install
cp .env.example .env     # DATABASE_URL, JWT_SECRET, NEXTAUTH_SECRET
npm run dev              # http://localhost:3004
```

Миграции и данные:

```bash
npx prisma migrate deploy      # применить миграции
npx prisma migrate dev         # новая миграция при изменении схемы
npm run db:create-admin -- --email admin@example.com
```

## Структура

```
api/
├── app/api/            # маршруты
├── app/uploads/        # отдача файлов (локально без nginx)
├── lib/
│   ├── auth-guard.ts   # сессии, роли, cookie
│   ├── validation.ts   # zod-схемы
│   ├── rate-limit.ts   # лимиты
│   ├── ip.ts           # IP + CIDR
│   ├── cache.ts        # кэш ответов в памяти
│   ├── http-errors.ts  # ошибки Prisma
│   ├── auth.ts         # bcrypt, TOTP
│   ├── telegram.ts     # уведомления
│   └── db.ts           # Prisma-клиент
├── prisma/             # схема, миграции, сиды
└── scripts/            # create-admin.mjs
```

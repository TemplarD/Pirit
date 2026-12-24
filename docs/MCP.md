# MCP-сервер: управление сайтом через ИИ-агента

Сайт «ГриндерМастер» умеет работать как **MCP-сервер** (Model Context Protocol): удалённый
агент (Hermes Agent, Claude Desktop, любой MCP-клиент) подключается к API и управляет
контентом — настройками, товарами, услугами, заказами, заявками, SEO.

- **Адрес:** `POST {API}/api/mcp` (например `http://localhost:3004/api/mcp`, в проде —
  `https://api.гриндермастер.рф/api/mcp`)
- **Протокол:** JSON-RPC 2.0, MCP Streamable HTTP (stateless, без SSE-потока)
- **Авторизация:** `Authorization: Bearer <ключ pmcp_...>`
- **Выключатель:** админка → **🤖 MCP-агент** → «Сервер включён/выключен»
  (поле `mcpEnabled` в настройках сайта; выключенный сервер отвечает 403)

## Как включить и получить ключ

1. Откройте админку: `http://localhost:3001` → раздел **🤖 MCP-агент**.
2. Убедитесь, что переключатель «Сервер включён».
3. В блоке «Ключи доступа» введите название (например, «Hermes на ноутбуке») и нажмите
   **Создать ключ**. Ключ вида `pmcp_<48 hex>` показывается **один раз** — скопируйте его.
4. Там же видны: адрес MCP-сервера, список инструментов, журнал вызовов (кто, что, когда,
   сколько заняло, ошибки).
5. Отозвать ключ — кнопка 🗑 в строке ключа (ключ помечается неактивным, запросы → 401).

Ключи хранятся в таблице `api_keys`; дополнительно у ключа есть `expiresAt` (срок) и
`allowedIps` (список IP/CIDR, если задан — запросы с других адресов получают 403).

## Подключение Hermes Agent

В `~/.hermes/config.yaml` (профиль — свой `config.yaml`):

```yaml
mcp_servers:
  perit:
    url: "http://localhost:3004/api/mcp"
    headers:
      Authorization: "Bearer pmcp_ВАШ_КЛЮЧ"
    timeout: 60
    connect_timeout: 30
```

Перезапустите Hermes (или `/reload-mcp` в сессии). Инструменты появятся с префиксом
`mcp_perit_*` — например `mcp_perit_site_overview`, `mcp_perit_products_list`.

## Проверка вручную (curl)

```bash
KEY=pmcp_...
URL=http://localhost:3004/api/mcp

# 1) initialize
curl -s $URL -H "Authorization: Bearer $KEY" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1"}}}'

# 2) список инструментов
curl -s $URL -H "Authorization: Bearer $KEY" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'

# 3) вызов инструмента
curl -s $URL -H "Authorization: Bearer $KEY" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"settings_get","arguments":{}}}'
```

Ответ `tools/call`: `{"result":{"content":[{"type":"text","text":"...JSON..."}],"isError":false}}`.
Ошибки валидации возвращаются с `isError: true` и текстом на русском.

## Инструменты (19)

| Инструмент | Что делает |
|---|---|
| `site_overview` | Сводка: товары, услуги, категории, заявки и заказы по статусам, новые за 7 дней |
| `settings_get` | Текущие настройки сайта (контакты, соцсети, объявление, плашки, `mcpEnabled`) |
| `settings_update` | Частично обновить настройки (любые поля из `settings_get`) |
| `products_list` | Список товаров (поиск, лимит, только опубликованные) |
| `products_get` | Товар целиком по `id` (описание, характеристики, категория) |
| `products_create` | Создать товар (`name`, `slug`, `price` обязательны) |
| `products_update` | Изменить товар по `id` |
| `products_delete` | Удалить товар (позиции заказов сохраняют снимок) |
| `categories_list` | Категории с числом товаров |
| `services_list` | Услуги ремонта |
| `services_update` | Изменить услугу (цена, описание, категория, активность…) |
| `orders_list` | Заказы из корзины (фильтр по статусу, лимит) |
| `orders_get` | Заказ по `id` или `number` |
| `orders_update_status` | Сменить статус заказа (`NEW/PROCESSING/SHIPPED/COMPLETED/CANCELLED`) |
| `requests_list` | Заявки с форм (фильтр по статусу/типу) |
| `requests_update_status` | Сменить статус заявки (`NEW/PROCESSING/COMPLETED/CANCELLED`) |
| `navigation_list` | Пункты навигации |
| `seo_list` | SEO-настройки страниц |
| `system_health` | Доступность БД, аптайм, версия |

Все изменения проходят через те же zod-схемы, что и REST API (`lib/validation.ts`).

## Аудит и безопасность

- Каждый вызов пишется в таблицу `mcp_calls` (инструмент, ключ, ok/ошибка, длительность,
  аргументы, время) — последние 20 вызовов видны в админке, полные — в БД.
- Ключ передаётся только в заголовке `Authorization`; в API и в админке ключ показывается
  замаскированным (`pmcp_xxxxxxxx…abcd`), кроме момента создания.
- Выключатель `mcpEnabled` мгновенно блокирует все вызовы (403), не удаляя ключи.
- Лимит частоты общий для `/api/*` (600 запросов/мин на IP, см. `api/middleware.ts`).

## Код

- `api/app/api/mcp/route.ts` — JSON-RPC endpoint (initialize / tools/list / tools/call)
- `api/lib/mcp-tools.ts` — определения инструментов и валидация аргументов
- `api/lib/api-key.ts` — проверка ключа (активен, срок, IP)
- `api/app/api/mcp/keys/route.ts`, `keys/[id]/route.ts` — управление ключами (админ)
- `api/app/api/mcp/status/route.ts` — состояние и журнал для админки
- `admin/src/McpPage.tsx` — раздел «🤖 MCP-агент» в админке
- Миграция: `api/prisma/migrations/0007_mcp/`

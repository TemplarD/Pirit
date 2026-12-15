-- SEO-настройки страниц и пункты навигации: перенос из памяти процесса в БД

CREATE TABLE "seo_settings" (
    "id" TEXT NOT NULL,
    "page" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "keywords" TEXT,
    "canonical" TEXT,
    "ogTitle" TEXT,
    "ogDescription" TEXT,
    "ogImage" TEXT,
    "twitterCard" TEXT,
    "twitterTitle" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "seo_settings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "seo_settings_page_key" ON "seo_settings"("page");

CREATE TABLE "navigation_items" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'header',
    "label" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "position" TEXT NOT NULL DEFAULT 'left',
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isMain" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "navigation_items_pkey" PRIMARY KEY ("id")
);

-- Начальные данные: те же значения, что раньше были захардкожены в API
INSERT INTO "seo_settings" ("id", "page", "title", "description", "keywords", "canonical", "active", "updatedAt") VALUES
  ('seo-home', 'home', 'ГриндерМастер — профессиональные гриндеры и ремонт',
   'Продажа и профессиональный ремонт гриндеров и ленточно-шлифовальных станков. Гарантия качества, сервисный центр, доставка по России.',
   'гриндер, ленточно-шлифовальный станок, ремонт гриндера, купить гриндер', '/', true, CURRENT_TIMESTAMP),
  ('seo-sales', 'sales', 'Продажа гриндеров — ГриндерМастер',
   'Гриндеры и ленточно-шлифовальные станки в наличии. Подбор под задачу, доставка.',
   'купить гриндер, гриндер цена, ленточный шлифовальный станок', '/sales', true, CURRENT_TIMESTAMP),
  ('seo-repair', 'repair', 'Ремонт гриндеров — ГриндерМастер',
   'Ремонт и обслуживание гриндеров: диагностика, замена узлов, гарантия на работы.',
   'ремонт гриндера, сервис гриндеров', '/repair', true, CURRENT_TIMESTAMP),
  ('seo-constructor', 'constructor', 'Конструктор гриндеров — ГриндерМастер',
   'Соберите свой гриндер онлайн: узлы, компоненты и итоговая стоимость.',
   'конструктор гриндера, собрать гриндер', '/constructor', true, CURRENT_TIMESTAMP)
ON CONFLICT ("page") DO NOTHING;

INSERT INTO "navigation_items" ("id", "type", "label", "url", "position", "order", "active", "isMain", "updatedAt") VALUES
  ('nav-sales', 'header', 'Продажа', '/sales', 'left', 1, true, true, CURRENT_TIMESTAMP),
  ('nav-repair', 'header', 'Ремонт', '/repair', 'left', 2, true, true, CURRENT_TIMESTAMP),
  ('nav-constructor', 'header', 'Конструктор', '/constructor', 'left', 3, true, true, CURRENT_TIMESTAMP),
  ('nav-contacts', 'header', 'Контакты', '/contacts', 'left', 4, true, true, CURRENT_TIMESTAMP),
  ('nav-privacy', 'footer', 'Политика конфиденциальности', '/privacy', 'left', 1, true, false, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

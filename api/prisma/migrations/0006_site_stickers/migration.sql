-- Плашки-преимущества под главным экраном (редактируются в админке)

ALTER TABLE "site_settings"
  ADD COLUMN "stickerWarranty" TEXT,
  ADD COLUMN "stickerDelivery" TEXT,
  ADD COLUMN "stickerSupport" TEXT,
  ADD COLUMN "stickerPickup" TEXT;

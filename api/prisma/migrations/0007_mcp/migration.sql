-- MCP-сервер: журнал вызовов, время последнего использования ключа, выключатель MCP

ALTER TABLE "api_keys" ADD COLUMN "lastUsedAt" TIMESTAMP(3);
ALTER TABLE "site_settings" ADD COLUMN "mcpEnabled" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "mcp_calls" (
    "id" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "keyId" TEXT,
    "keyName" TEXT,
    "ok" BOOLEAN NOT NULL DEFAULT true,
    "error" TEXT,
    "durationMs" INTEGER NOT NULL DEFAULT 0,
    "args" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mcp_calls_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "mcp_calls_createdAt_idx" ON "mcp_calls"("createdAt");

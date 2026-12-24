import { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  ContentCopy as CopyIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
} from '@mui/icons-material'
import { API_ROOT, getToken } from './config'

type McpTool = { name: string; description: string }

type McpKey = {
  id: string
  name: string
  key: string
  isActive: boolean
  expiresAt: string | null
  lastUsedAt: string | null
  createdAt: string
}

type McpCall = {
  id: string
  tool: string
  keyName: string | null
  ok: boolean
  error: string | null
  durationMs: number
  createdAt: string
}

type McpStatus = {
  enabled: boolean
  endpoint: string
  keys: { total: number; active: number }
  calls: { total: number; last24h: number; failed24h: number }
  tools: McpTool[]
  recentCalls: McpCall[]
}

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = getToken()
  return { ...extra, ...(token ? { Authorization: `Bearer ${token}` } : {}) }
}

function formatDate(value: string | null): string {
  if (!value) return '—'
  try {
    return new Date(value).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
  } catch {
    return value
  }
}

/**
 * MCP-сервер: управление сайтом удалённым агентом.
 * Здесь включается сам сервер, создаются и отзываются ключи, виден журнал вызовов.
 */
export default function McpPage() {
  const [status, setStatus] = useState<McpStatus | null>(null)
  const [keys, setKeys] = useState<McpKey[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  const [createdKey, setCreatedKey] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [statusRes, keysRes] = await Promise.all([
        fetch(`${API_ROOT}/mcp/status`, { headers: authHeaders() }),
        fetch(`${API_ROOT}/mcp/keys`, { headers: authHeaders() }),
      ])
      if (!statusRes.ok) throw new Error(`Статус MCP: HTTP ${statusRes.status}`)
      if (!keysRes.ok) throw new Error(`Ключи MCP: HTTP ${keysRes.status}`)
      const statusJson = await statusRes.json()
      const keysJson = await keysRes.json()
      setStatus(statusJson.data)
      setKeys(keysJson.data || [])
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось загрузить состояние MCP')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const toggleEnabled = async (next: boolean) => {
    setBusy(true)
    try {
      const response = await fetch(`${API_ROOT}/settings`, {
        method: 'PUT',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ mcpEnabled: next }),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      setToast(next ? 'MCP-сервер включён' : 'MCP-сервер выключен')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось переключить MCP')
    } finally {
      setBusy(false)
    }
  }

  const createKey = async () => {
    if (newKeyName.trim().length < 2) {
      setError('Укажите название ключа (минимум 2 символа)')
      return
    }
    setBusy(true)
    try {
      const response = await fetch(`${API_ROOT}/mcp/keys`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ name: newKeyName.trim() }),
      })
      const json = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(json.error || `HTTP ${response.status}`)
      setCreatedKey(json.data.key)
      setNewKeyName('')
      setToast('Ключ создан — скопируйте его сейчас, второй раз он не покажется')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось создать ключ')
    } finally {
      setBusy(false)
    }
  }

  const revokeKey = async (key: McpKey) => {
    setBusy(true)
    try {
      const response = await fetch(`${API_ROOT}/mcp/keys/${key.id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      setToast(`Ключ «${key.name}» отозван`)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось отозвать ключ')
    } finally {
      setBusy(false)
    }
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setToast('Скопировано в буфер обмена')
    } catch {
      setToast('Не удалось скопировать — выделите текст вручную')
    }
  }

  if (loading && !status) {
    return (
      <Box sx={{ p: 3, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1200 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Box>
          <Typography variant="h5">🤖 MCP-сервер для агента</Typography>
          <Typography variant="body2" color="text.secondary">
            Удалённое управление сайтом через ИИ-агента по протоколу MCP (JSON-RPC 2.0 поверх HTTP).
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => void load()} disabled={loading}>
          Обновить
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {createdKey && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setCreatedKey(null)}
          action={
            <Tooltip title="Скопировать ключ">
              <IconButton color="inherit" size="small" onClick={() => void copy(createdKey)}>
                <CopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          }
        >
          <Typography variant="body2" gutterBottom>
            Новый ключ (показывается один раз, сохраните его):
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
            {createdKey}
          </Typography>
        </Alert>
      )}

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }} justifyContent="space-between">
            <Box>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(status?.enabled)}
                    onChange={(event) => void toggleEnabled(event.target.checked)}
                    disabled={busy}
                  />
                }
                label={status?.enabled ? 'Сервер включён' : 'Сервер выключен'}
              />
              <Typography variant="caption" color="text.secondary" display="block">
                Когда выключен, любые вызовы агента получают 403 — ключи при этом сохраняются.
              </Typography>
            </Box>
            <Chip
              color={status?.enabled ? 'success' : 'default'}
              label={status?.enabled ? 'MCP активен' : 'MCP недоступен'}
            />
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle2" gutterBottom>
            Адрес MCP-сервера
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField
              size="small"
              fullWidth
              value={status?.endpoint || ''}
              InputProps={{ readOnly: true, sx: { fontFamily: 'monospace' } }}
            />
            <Tooltip title="Скопировать адрес">
              <IconButton onClick={() => status && void copy(status.endpoint)}>
                <CopyIcon />
              </IconButton>
            </Tooltip>
          </Stack>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
            Заголовок авторизации: <code>Authorization: Bearer &lt;ключ&gt;</code>. Пример настройки агента:
            транспорт <code>streamable-http</code>, URL — указанный выше, заголовок — с ключом.
          </Typography>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            Ключи доступа
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 2 }}>
            <TextField
              size="small"
              label="Название ключа (например, «Hermes на ноутбуке»)"
              value={newKeyName}
              onChange={(event) => setNewKeyName(event.target.value)}
              sx={{ flex: 1 }}
            />
            <Button
              variant="contained"
              startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
              onClick={() => void createKey()}
              disabled={busy}
            >
              Создать ключ
            </Button>
          </Stack>

          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Название</TableCell>
                <TableCell>Ключ</TableCell>
                <TableCell>Создан</TableCell>
                <TableCell>Последнее использование</TableCell>
                <TableCell>Статус</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {keys.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography variant="body2" color="text.secondary">
                      Ключей пока нет — создайте первый, чтобы агент мог подключаться.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {keys.map((key) => (
                <TableRow key={key.id}>
                  <TableCell>{key.name}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{key.key}</TableCell>
                  <TableCell>{formatDate(key.createdAt)}</TableCell>
                  <TableCell>{formatDate(key.lastUsedAt)}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={key.isActive ? 'активен' : 'отозван'}
                      color={key.isActive ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    {key.isActive && (
                      <Tooltip title="Отозвать ключ">
                        <span>
                          <IconButton size="small" color="error" onClick={() => void revokeKey(key)} disabled={busy}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Что умеет агент ({status?.tools.length ?? 0} инструментов)
              </Typography>
              <Box sx={{ maxHeight: 420, overflowY: 'auto' }}>
                {(status?.tools || []).map((tool) => (
                  <Box key={tool.name} sx={{ mb: 1.2 }}>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                      {tool.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {tool.description}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Журнал вызовов
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
                <Chip size="small" label={`всего: ${status?.calls.total ?? 0}`} />
                <Chip size="small" label={`за 24 ч: ${status?.calls.last24h ?? 0}`} />
                <Chip
                  size="small"
                  color={status?.calls.failed24h ? 'error' : 'default'}
                  variant={status?.calls.failed24h ? 'filled' : 'outlined'}
                  label={`ошибок за 24 ч: ${status?.calls.failed24h ?? 0}`}
                />
              </Stack>

              {(status?.recentCalls.length ?? 0) === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Агент ещё не обращался к серверу.
                </Typography>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Время</TableCell>
                      <TableCell>Инструмент</TableCell>
                      <TableCell>Ключ</TableCell>
                      <TableCell>Результат</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {status?.recentCalls.map((call) => (
                      <TableRow key={call.id}>
                        <TableCell>{formatDate(call.createdAt)}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{call.tool}</TableCell>
                        <TableCell>{call.keyName || '—'}</TableCell>
                        <TableCell>
                          {call.ok ? (
                            <Chip size="small" label={`ok · ${call.durationMs} мс`} color="success" variant="outlined" />
                          ) : (
                            <Tooltip title={call.error || ''}>
                              <Chip size="small" label="ошибка" color="error" variant="outlined" />
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3500}
        onClose={() => setToast(null)}
        message={toast || ''}
      />
    </Box>
  )
}

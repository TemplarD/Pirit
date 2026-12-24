import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material'
import { Save as SaveIcon } from '@mui/icons-material'
import { API_ROOT, getToken } from './config'

type Settings = {
  siteName: string
  tagline: string
  phone: string
  email: string
  address: string
  hours: string
  telegram: string
  whatsapp: string
  vk: string
  deliveryText: string
  announcement: string
  stickerWarranty: string
  stickerDelivery: string
  stickerSupport: string
  stickerPickup: string
}

const EMPTY: Settings = {
  siteName: '',
  tagline: '',
  phone: '',
  email: '',
  address: '',
  hours: '',
  telegram: '',
  whatsapp: '',
  vk: '',
  deliveryText: '',
  announcement: '',
  stickerWarranty: '',
  stickerDelivery: '',
  stickerSupport: '',
  stickerPickup: '',
}

/**
 * Настройки сайта: название, контакты, соцсети и текст о доставке.
 * Сохраняются одной записью (PUT /api/settings) и используются на фронте.
 */
export default function SettingsPage() {
  const [values, setValues] = useState<Settings>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const response = await fetch(`${API_ROOT}/settings`)
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const json = await response.json()
        if (alive) setValues({ ...EMPTY, ...(json.data || {}) })
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : 'Не удалось загрузить настройки')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const setField = (field: keyof Settings) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      const token = getToken()
      const response = await fetch(`${API_ROOT}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(values),
      })
      const json = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(json.error || `HTTP ${response.status}`)
      setValues({ ...EMPTY, ...(json.data || {}) })
      setToast('Настройки сохранены')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось сохранить настройки')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ p: 3, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1000 }}>
      <Typography variant="h5" gutterBottom>
        ⚙️ Настройки сайта
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Контакты и тексты отсюда подставляются в шапку, подвал и страницу контактов сайта.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            Основное
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Название сайта"
                fullWidth
                value={values.siteName}
                onChange={setField('siteName')}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Подзаголовок / слоган"
                fullWidth
                value={values.tagline}
                onChange={setField('tagline')}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Объявление на сайте (показывается всплывающей плашкой; пусто — не показывать)"
                fullWidth
                value={values.announcement}
                onChange={setField('announcement')}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Текст о доставке и оплате"
                fullWidth
                multiline
                minRows={3}
                value={values.deliveryText}
                onChange={setField('deliveryText')}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            Плашки под главным экраном
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Короткие подписи на белой плашке под баннером. Оставьте поле пустым, чтобы скрыть плашку.
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField label="Плашка 1 (гарантия)" fullWidth value={values.stickerWarranty} onChange={setField('stickerWarranty')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Плашка 2 (доставка)" fullWidth value={values.stickerDelivery} onChange={setField('stickerDelivery')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Плашка 3 (поддержка)" fullWidth value={values.stickerSupport} onChange={setField('stickerSupport')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Плашка 4 (самовывоз)" fullWidth value={values.stickerPickup} onChange={setField('stickerPickup')} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            Контакты
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField label="Телефон" fullWidth value={values.phone} onChange={setField('phone')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Email" fullWidth value={values.email} onChange={setField('email')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Адрес" fullWidth value={values.address} onChange={setField('address')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Часы работы"
                fullWidth
                value={values.hours}
                onChange={setField('hours')}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            Соцсети и мессенджеры
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Telegram (ссылка или @ник)"
                fullWidth
                value={values.telegram}
                onChange={setField('telegram')}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="WhatsApp (ссылка)"
                fullWidth
                value={values.whatsapp}
                onChange={setField('whatsapp')}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="ВКонтакте (ссылка)" fullWidth value={values.vk} onChange={setField('vk')} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Divider sx={{ my: 2 }} />

      <Button
        variant="contained"
        startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
        disabled={saving}
        onClick={save}
      >
        {saving ? 'Сохранение…' : 'Сохранить'}
      </Button>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        message={toast || ''}
      />
    </Box>
  )
}

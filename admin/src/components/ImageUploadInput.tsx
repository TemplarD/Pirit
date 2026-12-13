import { useState } from 'react'
import { Labeled, useInput, useRecordContext } from 'react-admin'
import { Box, Button, Stack, TextField, Typography } from '@mui/material'
import { API_BASE, API_ROOT, getToken } from '../config'

type UploadInputProps = {
  source: string
  label?: string
  helperText?: string
}

/**
 * Поле загрузки изображения: файл уходит на POST /api/upload,
 * в запись сохраняется относительный путь вида /uploads/<файл>.
 */
export const ImageUploadInput = ({
  source,
  label = 'Изображение',
  helperText = 'JPEG, PNG, WebP или GIF до 8 МБ',
}: UploadInputProps) => {
  const { field, isRequired } = useInput({ source })
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const value: string = field.value || ''

  const handleFile = async (file: File) => {
    setUploading(true)
    setError(null)
    try {
      const form = new FormData()
      form.append('file', file)
      const response = await fetch(`${API_ROOT}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken() ?? ''}` },
        body: form,
      })
      const json = await response.json()
      if (!response.ok) throw new Error(json.error || 'Ошибка загрузки')
      field.onChange(json.data.url)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Ошибка загрузки')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Labeled label={label} isRequired={isRequired}>
      <Stack spacing={1}>
        {value ? (
          <Box
            component="img"
            src={value.startsWith('http') ? value : `${API_BASE}${value}`}
            alt="Предпросмотр"
            sx={{ width: 180, height: 135, objectFit: 'cover', borderRadius: 1, border: '1px solid #e0e0e0' }}
          />
        ) : null}

        <Stack direction="row" spacing={1} alignItems="center">
          <Button variant="outlined" component="label" disabled={uploading}>
            {uploading ? 'Загрузка…' : value ? 'Заменить' : 'Загрузить'}
            <input
              hidden
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) void handleFile(file)
                event.target.value = ''
              }}
            />
          </Button>
          {value ? (
            <Button color="inherit" size="small" onClick={() => field.onChange('')}>
              Удалить
            </Button>
          ) : null}
        </Stack>

        <TextField
          size="small"
          label="или URL вручную"
          value={value}
          onChange={(event) => field.onChange(event.target.value)}
          helperText={error || helperText}
          error={Boolean(error)}
        />
      </Stack>
    </Labeled>
  )
}

/** Миниатюра товара в списке (значение хранится как /uploads/...). */
export const ThumbField = ({ source = 'imageUrl', label = 'Фото' }: { source?: string; label?: string }) => {
  const record = useRecordContext()
  const value = record?.[source]
  if (!value) return <Typography variant="caption" color="text.secondary">—</Typography>
  const src = String(value).startsWith('http') ? String(value) : `${API_BASE}${value}`
  return (
    <Box
      component="img"
      src={src}
      alt={label}
      sx={{ width: 56, height: 42, objectFit: 'cover', borderRadius: 1 }}
    />
  )
}

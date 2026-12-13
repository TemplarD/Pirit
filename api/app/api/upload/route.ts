import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { promises as fs } from 'fs'
import path from 'path'
import { requireAuth } from '@/lib/auth-guard'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BYTES = 8 * 1024 * 1024

/** Разрешённые форматы: проверяем сигнатуру, а не только MIME из заголовка. */
const SIGNATURES: Array<{ ext: string; mime: string; test: (b: Buffer) => boolean }> = [
  {
    ext: 'jpg',
    mime: 'image/jpeg',
    test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    ext: 'png',
    mime: 'image/png',
    test: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  {
    ext: 'webp',
    mime: 'image/webp',
    test: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP',
  },
  {
    ext: 'gif',
    mime: 'image/gif',
    test: (b) => b.subarray(0, 3).toString('ascii') === 'GIF',
  },
]

function uploadDir(): string {
  return path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'))
}

// POST /api/upload — загрузка изображения (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Ожидался multipart/form-data' }, { status: 400 })
  }

  const file = form.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Файл не передан (поле file)' }, { status: 400 })
  }

  if (file.size === 0) {
    return NextResponse.json({ error: 'Файл пустой' }, { status: 400 })
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Файл больше 8 МБ' }, { status: 413 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const signature = SIGNATURES.find((item) => item.test(buffer))
  if (!signature) {
    return NextResponse.json(
      { error: 'Поддерживаются только JPEG, PNG, WebP и GIF' },
      { status: 415 }
    )
  }

  try {
    const dir = uploadDir()
    await fs.mkdir(dir, { recursive: true })

    const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${signature.ext}`
    await fs.writeFile(path.join(dir, name), buffer)

    const publicPath = `/uploads/${name}`
    const base =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, '') ||
      `http://localhost:${process.env.PORT || 3004}`

    return NextResponse.json(
      {
        data: {
          url: publicPath,
          absoluteUrl: `${base}${publicPath}`,
          mime: signature.mime,
          size: file.size,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Upload error:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Не удалось сохранить файл' }, { status: 500 })
  }
}

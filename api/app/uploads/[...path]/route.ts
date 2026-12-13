import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
}

// GET /uploads/<file> — отдача загруженных изображений (для локального запуска без nginx)
export async function GET(_request: NextRequest, { params }: { params: { path: string[] } }) {
  const dir = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'))
  const relative = (params.path || []).join('/')
  const target = path.resolve(dir, relative)

  // Защита от выхода за пределы каталога загрузок
  if (!target.startsWith(dir + path.sep)) {
    return NextResponse.json({ error: 'Недопустимый путь' }, { status: 400 })
  }

  const ext = path.extname(target).toLowerCase()
  const mime = MIME[ext]
  if (!mime) {
    return NextResponse.json({ error: 'Недопустимый тип файла' }, { status: 415 })
  }

  try {
    const file = await fs.readFile(target)
    return new NextResponse(new Uint8Array(file), {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Cache-Control': 'public, max-age=2592000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Файл не найден' }, { status: 404 })
  }
}

#!/usr/bin/env node
/**
 * Создание администратора.
 *
 * Использование:
 *   npm run db:create-admin -- --email admin@example.com --name "Админ"
 *
 * Пароль берётся из переменной окружения ADMIN_PASSWORD или запрашивается интерактивно.
 * В коде и в истории shell пароль не сохраняется.
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import 'dotenv/config'
import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'

const prisma = new PrismaClient()

function arg(name) {
  const index = process.argv.indexOf(`--${name}`)
  return index >= 0 ? process.argv[index + 1] : undefined
}

async function askPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD

  const rl = readline.createInterface({ input, output })
  const password = await rl.question('Пароль администратора (мин. 10 символов): ')
  rl.close()
  return password
}

async function main() {
  const email = (arg('email') || process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const name = arg('name') || 'Администратор'

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error('Укажите корректный email: --email admin@example.com')
  }

  const password = await askPassword()
  if (!password || password.length < 10) {
    throw new Error('Пароль должен быть не короче 10 символов')
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const user = await prisma.user.upsert({
    where: { email },
    update: { name, role: 'ADMIN', passwordHash },
    create: { email, name, role: 'ADMIN', passwordHash },
  })

  console.log(`✅ Администратор готов: ${user.email} (id: ${user.id})`)
  console.log('   2FA включается в админке: GET /api/auth/2fa → POST /api/auth/2fa')
}

main()
  .catch((error) => {
    console.error('❌ Ошибка:', error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

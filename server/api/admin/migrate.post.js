import { PrismaClient } from '@prisma/client'
import { execSync } from 'child_process'

export default defineEventHandler(async (event) => {
  // Simple auth check - only allow in production
  const secret = getQuery(event).secret
  if (secret !== process.env.MIGRATION_SECRET) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }

  try {
    // Run migrations
    const migrationOutput = execSync('npx prisma migrate deploy', {
      cwd: process.cwd(),
      encoding: 'utf-8',
      env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL, DIRECT_URL: process.env.DIRECT_URL }
    })

    // Run seed
    const seedOutput = execSync('node scripts/seed.js', {
      cwd: process.cwd(),
      encoding: 'utf-8',
      env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL, DIRECT_URL: process.env.DIRECT_URL }
    })

    return {
      success: true,
      migration: migrationOutput,
      seed: seedOutput
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
      stdout: error.stdout,
      stderr: error.stderr
    }
  }
})
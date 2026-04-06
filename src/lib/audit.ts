import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * Global audit log helper to record sensitive system actions.
 */
export async function logActivity(action: string, details: string) {
  try {
    await (prisma as any).auditLog.create({
      data: {
        action,
        details,
        timestamp: new Date()
      }
    })
  } catch (error) {
    console.error('Failed to record audit log:', error)
  }
}

import { PrismaClient } from '@prisma/client'
import { getSession } from './auth'

const prisma = new PrismaClient()

/**
 * Global audit log helper to record sensitive system actions.
 */
export async function logActivity(action: string, details: string | object) {
  try {
    const session = await getSession()
    
    const detailsString = typeof details === 'object' 
      ? JSON.stringify(details) 
      : details;

    await (prisma as any).auditLog.create({
      data: {
        action,
        details: detailsString,
        userId: session?.user?.id || null,
        username: session?.user?.username || 'SYSTEM',
        timestamp: new Date()
      }
    })
  } catch (error) {
    console.error('Failed to record audit log:', error)
  }
}

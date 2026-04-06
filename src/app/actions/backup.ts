'use server'

import prisma from '../../lib/prisma'

/**
 * Generates a full system backup as a JSON object.
 */
export async function generateSystemBackup() {
  const workers = await (prisma as any).worker.findMany({
    include: {
      attendance: true,
      advances: true,
      adjustments: true
    }
  })

  const clients = await prisma.client.findMany({
    include: {
      projects: {
        include: {
          workLogs: true
        }
      }
    }
  })

  const auditLogs = await (prisma as any).auditLog.findMany()

  return {
    version: "1.0",
    exportDate: new Date().toISOString(),
    data: {
      workers,
      clients,
      auditLogs
    }
  }
}

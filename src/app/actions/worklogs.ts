'use server'
import prisma from '../../lib/prisma'
import { revalidatePath } from 'next/cache'
import { logActivity } from '../../lib/audit'

export async function addWorkLog(projectId: string, mtData: number, remarks: string, targetDateStr?: string) {
  const targetDate = targetDateStr ? new Date(targetDateStr) : new Date()
  
  const log = await prisma.projectWorkLog.create({
    include: { project: true },
    data: {
      projectId,
      quantityCompleted: mtData,
      remarks,
      date: targetDate
    }
  })

  await logActivity('WORKLOG_CREATED', `Log of ${mtData} MT added to project: ${log.project.name}`)
  revalidatePath(`/projects/${projectId}`)
}

export async function deleteWorkLog(projectId: string, logId: string) {
  const log = await prisma.projectWorkLog.delete({
    where: { id: logId },
    include: { project: true }
  })

  await logActivity('WORKLOG_DELETED', `Work Log of ${log.quantityCompleted} MT for project: ${log.project.name} was deleted.`)
  revalidatePath(`/projects/${projectId}`)
  revalidatePath('/')
}

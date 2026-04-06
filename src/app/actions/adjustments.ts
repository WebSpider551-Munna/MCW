'use server'
import prisma from '../../lib/prisma'
import { revalidatePath } from 'next/cache'
import { logActivity } from '../../lib/audit'

export async function addAdjustment(workerId: string, amount: number, reason: string) {
  const adj = await (prisma as any).manualAdjustment.create({
    include: { worker: true },
    data: {
      workerId,
      amount,
      reason,
      date: new Date()
    }
  })

  await logActivity('ADJUSTMENT_CREATED', `Manual adjustment of INR ${amount} for ${adj.worker.name} (${reason})`)
  revalidatePath(`/workers/${workerId}`)
  revalidatePath('/payroll')
}

export async function deleteAdjustment(workerId: string, adjustmentId: string) {
  const adj = await (prisma as any).manualAdjustment.delete({
    where: { id: adjustmentId },
    include: { worker: true }
  })

  await logActivity('ADJUSTMENT_DELETED', `Manual adjustment of INR ${adj.amount} for ${adj.worker.name} was removed.`)
  revalidatePath(`/workers/${workerId}`)
  revalidatePath('/payroll')
}

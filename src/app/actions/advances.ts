'use server'
import prisma from '../../lib/prisma'
import { revalidatePath } from 'next/cache'
import { logActivity } from '../../lib/audit'

export async function addWorkerAdvance(workerId: string, amount: number, description: string, date: string = new Date().toISOString()) {
  const advance = await prisma.workerAdvance.create({
    include: { worker: true },
    data: {
      workerId,
      amount,
      description,
      date: new Date(date)
    }
  })

  await logActivity('ADVANCE_CREATED', `Advance of INR ${amount} issued to ${advance.worker.name} (${description})`)
  revalidatePath(`/workers/${workerId}`)
}

export async function updateWorkerAdvance(workerId: string, advanceId: string, amount: number, description: string, date: string) {
  const advance = await prisma.workerAdvance.update({
    where: { id: advanceId },
    include: { worker: true },
    data: {
      amount,
      description,
      date: new Date(date)
    }
  })

  await logActivity('ADVANCE_UPDATED', `Advance ID ${advanceId} for ${advance.worker.name} modified to INR ${amount}`)
  revalidatePath(`/workers/${workerId}`)
}

export async function deleteWorkerAdvance(workerId: string, advanceId: string) {
  const advance = await prisma.workerAdvance.delete({
    where: { id: advanceId },
    include: { worker: true }
  })

  await logActivity('ADVANCE_DELETED', `Advance of INR ${advance.amount} for ${advance.worker.name} was removed from the ledger.`)
  revalidatePath(`/workers/${workerId}`)
}

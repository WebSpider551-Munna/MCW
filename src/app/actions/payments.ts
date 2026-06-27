'use server'

import prisma from '../../lib/prisma'
import { revalidatePath } from 'next/cache'
import { logActivity } from '../../lib/audit'

/**
 * Calculates the current outstanding balance for a worker based on:
 * (+) Attendance earnings (based on daily wage)
 * (+) Manual adjustments (positive for reimbursement, negative for fine)
 * (-) Worker advances (deductions)
 * (-) Historical worker salary payments
 */
export async function calculateWorkerOutstanding(workerId: string) {
  const worker = await prisma.worker.findUnique({
    where: { id: workerId },
    include: {
      attendance: true,
      advances: true,
      adjustments: true,
      payments: true,
    }
  })

  if (!worker) return 0

  // 1. Calculate Gross Earnings from Attendance
  let totalGrossEarnings = 0
  worker.attendance.forEach((record) => {
    let effectiveDay = 0
    if (record.status === 'PRESENT') effectiveDay = 1
    else if (record.status === 'HALF_DAY') effectiveDay = 0.5
    
    totalGrossEarnings += effectiveDay * worker.dailyWage
  })

  // 2. Add/Subtract Manual Adjustments
  const totalAdjustments = worker.adjustments.reduce((sum, adj) => sum + adj.amount, 0)

  // 3. Subtract Advances Issued
  const totalAdvances = worker.advances.reduce((sum, adv) => sum + adv.amount, 0)

  // 4. Subtract Salary Payments Already Made
  const totalPriorPayments = worker.payments.reduce((sum, p) => sum + p.amountPaid, 0)

  // Net Disbursable = Earnings + Adjustments - Advances - Prior Payments
  return totalGrossEarnings + totalAdjustments - totalAdvances - totalPriorPayments
}

export async function addWorkerPayment(
  workerId: string, 
  amountPaid: number, 
  paymentMode: string, 
  remarks: string, 
  date: string = new Date().toISOString(),
  forMonth?: number,
  forYear?: number
) {
  // 1. Calculate the current outstanding (which will be our "Net Pay" snapshot)
  const netPayDue = await calculateWorkerOutstanding(workerId)
  
  // 2. Automated balance calculation
  const balanceAmount = netPayDue - amountPaid

  const payment = await prisma.workerPayment.create({
    include: { worker: true },
    data: {
      workerId,
      forMonth,
      forYear,
      netPayDue,
      amountPaid,
      balanceAmount,
      paymentMode,
      remarks,
      date: new Date(date)
    }
  })

  await logActivity('PAYMENT_RECORDED', `Payment of ₹${amountPaid} recorded for ${payment.worker.name}. Net Pay Due was: ₹${netPayDue}. Resulting Balance: ₹${balanceAmount}`)
  
  revalidatePath('/worker-payments')
  revalidatePath(`/workers/${workerId}`)
}

export async function deleteWorkerPayment(paymentId: string) {
  const payment = await prisma.workerPayment.delete({
    where: { id: paymentId },
    include: { worker: true }
  })

  await logActivity('PAYMENT_DELETED', `Deleted payment record of ₹${payment.amountPaid} for ${payment.worker.name}`)
  
  revalidatePath('/worker-payments')
  revalidatePath(`/workers/${payment.workerId}`)
}

export async function getWorkerPayments(filters?: { workerId?: string; startDate?: Date; endDate?: Date }) {
  const payments = await prisma.workerPayment.findMany({
    where: {
      workerId: filters?.workerId,
      date: {
        gte: filters?.startDate,
        lte: filters?.endDate
      }
    },
    include: {
      worker: true
    },
    orderBy: {
      date: 'desc'
    }
  })
  return payments
}

'use server'
import { PrismaClient } from '@prisma/client'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const prisma = new PrismaClient()

export async function archiveWorker(workerId: string) {
  await prisma.worker.update({
    where: { id: workerId },
    data: { 
      status: 'INACTIVE',
      inactivatedAt: new Date()
    } as any
  })
  revalidatePath('/workers')
  redirect('/workers')
}

export async function updateWorkerPaymentDetails(workerId: string, formData: FormData) {
  const paymentMode = formData.get('paymentMode') as string
  const upiId = formData.get('upiId') as string
  const bankName = formData.get('bankName') as string
  const accountNumber = formData.get('accountNumber') as string
  const ifscCode = formData.get('ifscCode') as string
  const aadhaarNumber = formData.get('aadhaarNumber') as string

  await prisma.worker.update({
    where: { id: workerId },
    data: {
      paymentMode,
      upiId,
      bankName,
      accountNumber,
      ifscCode,
      aadhaarNumber
    } as any
  })
  
  revalidatePath(`/workers/${workerId}`)
}

export async function createWorker(formData: FormData) {
  const name = formData.get('name') as string
  const role = formData.get('role') as string
  const phone = formData.get('phone') as string
  const dailyWage = parseFloat(formData.get('dailyWage') as string)

  await prisma.worker.create({
    data: {
      name,
      role,
      phone,
      dailyWage
    }
  })
  revalidatePath('/workers')
}

export async function updateWorkerBasicInfo(workerId: string, formData: FormData) {
  const name = formData.get('name') as string
  const role = formData.get('role') as string
  const phone = formData.get('phone') as string
  const dailyWage = parseFloat(formData.get('dailyWage') as string)

  await prisma.worker.update({
    where: { id: workerId },
    data: {
      name,
      role,
      phone,
      dailyWage
    } as any
  })
  
  revalidatePath(`/workers/${workerId}`)
  revalidatePath('/workers')
}

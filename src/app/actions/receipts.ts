'use server'

import prisma from '../../lib/prisma'
import { revalidatePath } from 'next/cache'
import { logActivity } from '../../lib/audit'

export async function addClientReceipt(
  clientId: string,
  amount: number,
  creditedBank: string,
  paymentMode: string,
  accountNumber: string,
  remarks: string,
  dateStr: string
) {
  const receiptDoc = await prisma.clientReceipt.create({
    data: {
      clientId,
      amount,
      creditedBank,
      paymentMode,
      accountNumber,
      remarks,
      date: new Date(dateStr)
    },
    include: { client: true }
  })

  // Audit Logging
  await logActivity(
    'CLIENT_RECEIPT_CREATED',
    `Logged payment receipt of ₹${amount.toLocaleString()} from ${receiptDoc.client.name}. Mode: ${paymentMode || 'N/A'}. A/c: ${accountNumber || 'N/A'}`
  )

  revalidatePath('/billing/receipts')
  revalidatePath('/billing') // In case we show receipts sum here later
}

export async function deleteClientReceipt(receiptId: string) {
  const receiptDoc = await prisma.clientReceipt.delete({
    where: { id: receiptId },
    include: { client: true }
  })

  // Audit Logging
  await logActivity(
    'CLIENT_RECEIPT_DELETED',
    `Deleted payment receipt of ₹${receiptDoc.amount.toLocaleString()} originally from ${receiptDoc.client.name}.`
  )

  revalidatePath('/billing/receipts')
  revalidatePath('/billing')
}

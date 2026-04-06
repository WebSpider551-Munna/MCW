'use server'

import prisma from '../../lib/prisma'
import { revalidatePath } from 'next/cache'

export async function submitAttendance(workerId: string, status: string, date: string) {
  // Check if attendance already exists for today to avoid duplicates
  const startOfDay = new Date(date)
  startOfDay.setHours(0, 0, 0, 0)
  
  const endOfDay = new Date(date)
  endOfDay.setHours(23, 59, 59, 999)

  const existing = await prisma.attendance.findFirst({
    where: {
      workerId,
      date: {
        gte: startOfDay,
        lte: endOfDay
      }
    }
  })

  const payload = { 
    status
  }

  if (existing) {
    await prisma.attendance.update({
      where: { id: existing.id },
      data: payload as any
    })
  } else {
    await prisma.attendance.create({
      data: {
        workerId,
        date: startOfDay,
        ...payload
      } as any
    })
  }

  revalidatePath('/attendance')
}

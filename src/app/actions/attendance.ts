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

export async function bulkSubmitAttendance(records: { workerId: string, date: string, status: string }[]) {
  // To avoid hitting transaction limits or complex query logic, we will use a loop with individual upserts
  // wrapped in a transaction, or a loop of atomic operations since SQLite does not support robust bulk upsert syntax easily.
  // We'll perform the updates sequentially or in a Promise.all if it's safe. 
  // Given Prisma's handling safely, we can do a simple loop and await.
  
  // First, map local dates to start & end of day to find existing records to update.
  for (const record of records) {
    if (!record.status || record.status === 'NOT MARKED') {
      // If unmarked, we might choose to delete existing or ignore. Let's delete if exists.
      const startOfDay = new Date(record.date)
      startOfDay.setHours(0, 0, 0, 0)
      
      const endOfDay = new Date(record.date)
      endOfDay.setHours(23, 59, 59, 999)

      await prisma.attendance.deleteMany({
        where: {
          workerId: record.workerId,
          date: { gte: startOfDay, lte: endOfDay }
        }
      })
      continue;
    }

    const startOfDay = new Date(record.date)
    startOfDay.setHours(0, 0, 0, 0)
    
    const endOfDay = new Date(record.date)
    endOfDay.setHours(23, 59, 59, 999)

    const existing = await prisma.attendance.findFirst({
      where: {
        workerId: record.workerId,
        date: { gte: startOfDay, lte: endOfDay }
      }
    })

    if (existing) {
      if (existing.status !== record.status) {
        await prisma.attendance.update({
          where: { id: existing.id },
          data: { status: record.status } as any
        })
      }
    } else {
      await prisma.attendance.create({
        data: {
          workerId: record.workerId,
          date: startOfDay,
          status: record.status
        } as any
      })
    }
  }

  revalidatePath('/attendance')
  revalidatePath('/attendance/monthly')
}

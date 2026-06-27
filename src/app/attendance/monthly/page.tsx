import { PrismaClient } from '@prisma/client'
import MonthlyGridManager from './MonthlyGridManager'
import Link from 'next/link'

const prisma = new PrismaClient()

export default async function MonthlyAttendancePage({ searchParams }: { searchParams: { month?: string, year?: string } }) {
  const awaitedParams = await searchParams
  const now = new Date()
  const month = awaitedParams.month ? parseInt(awaitedParams.month) : now.getMonth() + 1
  const year = awaitedParams.year ? parseInt(awaitedParams.year) : now.getFullYear()

  // Calculate start and end dates for the month
  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 1) // 1st of next month

  const workers = await prisma.worker.findMany({
    where: { status: 'ACTIVE' } as any,
    orderBy: { name: 'asc' },
    select: { id: true, name: true, role: true }
  })

  // Fetch all attendance records for this month
  const monthRecords = await prisma.attendance.findMany({
    where: {
      date: {
        gte: startDate,
        lt: endDate
      }
    }
  })

  const monthName = startDate.toLocaleString('default', { month: 'long', year: 'numeric' })

  // Serialize dates to ISO strings (adjusted for local timezone) to pass to client component securely
  const serializedRecords = monthRecords.map((r: any) => {
    const offsetDate = new Date(r.date.getTime() - (r.date.getTimezoneOffset() * 60000))
    return {
      ...r,
      date: offsetDate.toISOString().split('T')[0]
    }
  })

  return (
    <>
      <div className="welcome-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1>Monthly Bulk Attendance</h1>
            <p>Rapidly backfill or update records for <strong>{monthName}</strong>.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link href="/attendance" className="btn btn-secondary">
              ← Back to Daily View
            </Link>
          </div>
        </div>
      </div>

      <MonthlyGridManager 
        workers={workers} 
        monthRecords={serializedRecords} 
        month={month} 
        year={year} 
        daysInMonth={new Date(year, month, 0).getDate()} 
      />
    </>
  )
}

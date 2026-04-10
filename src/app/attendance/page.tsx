import { PrismaClient } from '@prisma/client'
import AttendanceManager from './AttendanceManager'

const prisma = new PrismaClient()

export default async function AttendancePage({ searchParams }: { searchParams: { date?: string } }) {
  // Await searchParams before destructuring per Next.js App Router async params rules
  const awaitedParams = await searchParams
  const currentDateStr = new Date().toISOString().split('T')[0]
  const activeDateStr = awaitedParams.date || currentDateStr
  
  const workers = await prisma.worker.findMany({
    where: { status: 'ACTIVE' } as any,
    orderBy: { name: 'asc' },
    select: { id: true, name: true, role: true }
  })

  // Get selected day bounds
  const activeDate = new Date(activeDateStr)
  activeDate.setHours(0,0,0,0)
  const nextDay = new Date(activeDate)
  nextDay.setDate(nextDay.getDate() + 1)

  // Fetch that day's attendance records to hydrate the client component
  const dayRecords = await prisma.attendance.findMany({
    where: {
      date: {
        gte: activeDate,
        lt: nextDay
      }
    }
  })

  return (
    <>
      <div className="welcome-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Daily Attendance</h1>
            <p>Log presence for payroll calculations.</p>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="stat-card accent-emerald">
          <div className="stat-label">Present on {activeDateStr}</div>
          <div className="stat-value">{dayRecords.filter((r: any) => r.status === 'PRESENT' || r.status === 'HALF_DAY').length}</div>
        </div>
        <div className="stat-card accent-amber">
          <div className="stat-label">Absent</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{dayRecords.filter((r: any) => r.status === 'ABSENT').length}</div>
        </div>
      </div>

      <AttendanceManager workers={workers} dayRecords={dayRecords} activeDateStr={activeDateStr} />
    </>
  )
}

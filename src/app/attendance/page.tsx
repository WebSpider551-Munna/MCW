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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1>Daily Attendance</h1>
            <p>Log presence for payroll calculations.</p>
          </div>
          <div>
            <a href="/attendance/monthly" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              Switch to Monthly Bulk View
            </a>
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

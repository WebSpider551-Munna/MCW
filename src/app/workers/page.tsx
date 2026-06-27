import { PrismaClient } from '@prisma/client'
import AddWorkerButton from '../../components/AddWorkerButton'
import WorkerTable from '../../components/WorkerTable'
import AdvancesFilter from './AdvancesFilter'

const prisma = new PrismaClient()

export default async function WorkersPage({ searchParams }: { searchParams: Promise<{ month?: string, year?: string }> }) {
  const sParams = await searchParams
  const now = new Date()
  const month = sParams.month ? parseInt(sParams.month) : now.getMonth() + 1
  const year = sParams.year ? parseInt(sParams.year) : now.getFullYear()

  const currentMonthStart = new Date(year, month - 1, 1)
  const nextMonthStart = new Date(year, month, 1)
  const monthName = currentMonthStart.toLocaleString('default', { month: 'short', year: 'numeric' })
  // monthName is something like "Apr 2026", so it already includes the year.

  const workers = await prisma.worker.findMany({
    orderBy: { name: 'asc' },
    include: {
      advances: {
        where: {
          date: { gte: currentMonthStart, lt: nextMonthStart }
        }
      }
    }
  })

  // Calculate total active workers and current month advances for ALL workers
  const activeWorkers = workers.filter((w: any) => w.status === 'ACTIVE')
  const totalWorkers = activeWorkers.length
  
  // Since we filtered advances in prisma, we just sum them directly
  const monthlyAdvances = workers.reduce((sum: number, w: any) => {
    return sum + w.advances.reduce((a: number, acc: any) => a + acc.amount, 0)
  }, 0)

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]
  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i)

  return (
    <>
      <div className="welcome-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Labor & Staff Management</h1>
            <p>Manage your workforce, view roles, and track daily wages.</p>
          </div>
          <AddWorkerButton />
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="stat-card accent-indigo">
          <div className="stat-label">Active Workforce</div>
          <div className="stat-value">{totalWorkers}</div>
        </div>
        <div className="stat-card accent-amber" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
              <div className="stat-label">Advances — {monthName}</div>
              <AdvancesFilter month={month} year={year} months={months} years={years} />
            </div>
            <div className="stat-value" style={{ fontSize: '1.8rem', marginTop: '12px' }}>₹{monthlyAdvances.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <WorkerTable initialWorkers={workers} />
    </>
  )
}

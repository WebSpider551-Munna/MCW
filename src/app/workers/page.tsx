import { PrismaClient } from '@prisma/client'
import AddWorkerButton from '../../components/AddWorkerButton'
import WorkerTable from '../../components/WorkerTable'

const prisma = new PrismaClient()

export default async function WorkersPage() {
  const now = new Date()
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const monthName = currentMonthStart.toLocaleString('default', { month: 'short', year: 'numeric' })

  const workers = await prisma.worker.findMany({
    orderBy: { name: 'asc' },
    include: {
      advances: true
    }
  })

  // Calculate total active workers and current month advances for ALL workers
  const activeWorkers = workers.filter((w: any) => w.status === 'ACTIVE')
  const totalWorkers = activeWorkers.length
  const monthlyAdvances = workers.reduce((sum: number, w: any) => {
    const thisMonthAdvances = w.advances.filter((a: any) => {
      const advDate = new Date(a.date)
      return advDate >= currentMonthStart && advDate < nextMonthStart
    })
    return sum + thisMonthAdvances.reduce((a: number, acc: any) => a + acc.amount, 0)
  }, 0)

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
        <div className="stat-card accent-amber">
          <div className="stat-label">Advances — {monthName}</div>
          <div className="stat-value" style={{ fontSize: '1.8rem' }}>₹{monthlyAdvances.toLocaleString()}</div>
        </div>
      </div>

      <WorkerTable initialWorkers={workers} />
    </>
  )
}

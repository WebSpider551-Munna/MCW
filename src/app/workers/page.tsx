import { PrismaClient } from '@prisma/client'
import AddWorkerButton from '../../components/AddWorkerButton'
import WorkerTable from '../../components/WorkerTable'

const prisma = new PrismaClient()

export default async function WorkersPage() {
  const workers = await prisma.worker.findMany({
    orderBy: { name: 'asc' },
    include: {
      advances: true
    }
  })

  // Calculate total active workers and total advances
  const activeWorkers = workers.filter((w: any) => w.status === 'ACTIVE')
  const totalWorkers = activeWorkers.length
  const totalAdvances = activeWorkers.reduce((sum: number, w: any) => {
    return sum + w.advances.reduce((a: number, acc: any) => a + acc.amount, 0)
  }, 0)

  return (
    <>
      <div className="panel-header">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Labor & Staff Management</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your workforce, view roles, and track daily wages.</p>
        </div>
        <AddWorkerButton />
      </div>

      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-title">Active Workforce</div>
          <div className="stat-value">{totalWorkers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Current Advances (Active)</div>
          <div className="stat-value">INR {totalAdvances.toLocaleString()}</div>
        </div>
      </div>

      <WorkerTable initialWorkers={workers} />
    </>
  )
}

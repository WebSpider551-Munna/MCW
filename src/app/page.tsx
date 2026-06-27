import { getSession } from '../lib/auth'
import prisma from '../lib/prisma'
import Link from 'next/link'

export default async function Dashboard() {
  const session = await getSession()
  const username = session?.user?.username || 'Guest'

  const activeProjectsCount = await prisma.project.count({ where: { status: 'ACTIVE' } })
  const totalWorkersCount = await prisma.worker.count()

  const now = new Date()
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)

  const activeWorkLogs = await prisma.projectWorkLog.aggregate({
    _sum: { quantityCompleted: true },
    where: {
      date: { gte: currentMonthStart, lt: nextMonthStart },
      project: { status: 'ACTIVE' },
    },
  })

  const mtDemolishedThisMonth = activeWorkLogs._sum.quantityCompleted || 0

  const activeProjectsQuery = await prisma.project.findMany({
    where: { status: 'ACTIVE' },
    include: {
      workLogs: {
        where: { date: { gte: currentMonthStart, lt: nextMonthStart } }
      }
    }
  })

  const totalBilling = activeProjectsQuery.reduce((sum, p) => {
    const totalMT = p.workLogs.reduce((acc, log) => acc + log.quantityCompleted, 0)
    return sum + (totalMT * p.ratePerUnit)
  }, 0)

  const globalProjectsQuery = await prisma.project.findMany({
    include: { workLogs: true }
  })

  const globalTotalBilling = globalProjectsQuery.reduce((sum, p) => {
    const totalMT = p.workLogs.reduce((acc, log) => acc + log.quantityCompleted, 0)
    return sum + (totalMT * p.ratePerUnit)
  }, 0)

  const totalReceiptsResult = await prisma.clientReceipt.aggregate({
    _sum: { amount: true }
  })
  const totalReceived = totalReceiptsResult._sum.amount || 0

  const totalOutstanding = globalTotalBilling - totalReceived

  const formatCurrency = (amount: number) => {
    return amount >= 100000 
      ? `₹${(amount / 100000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Lakhs` 
      : `₹${amount.toLocaleString('en-IN')}`
  }

  const billingDisplay = formatCurrency(totalBilling)
  const receivedDisplay = formatCurrency(totalReceived)
  const outstandingDisplay = formatCurrency(totalOutstanding)

  const recentProjects = await prisma.project.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { client: true },
  })

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const monthName = months[now.getMonth()]

  return (
    <>
      {/* ── Welcome Hero ── */}
      <div className="welcome-hero">
        <h1>Welcome back, {username.charAt(0).toUpperCase() + username.slice(1)}! 👋</h1>
        <p>
          Here&apos;s your live overview. Everything is running smoothly.
        </p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="dashboard-grid">
        {/* Active Contracts */}
        <div className="stat-card accent-indigo anim-fade-up" style={{ animationDelay: '0ms' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Active Contracts</div>
              <div className="stat-value">{activeProjectsCount}</div>
            </div>
            <div className="stat-icon indigo">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
          <div className="stat-trend">
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            Generating live billing data
          </div>
        </div>

        {/* Monthly Output */}
        <div className="stat-card accent-amber anim-fade-up" style={{ animationDelay: '80ms' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Total Work Done (MT)</div>
              <div className="stat-value">{mtDemolishedThisMonth.toLocaleString()}</div>
            </div>
            <div className="stat-icon amber">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
          <div className="stat-trend">
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
            </svg>
            Across all active project sites
          </div>
        </div>

        {/* Staff Strength */}
        <div className="stat-card accent-emerald anim-fade-up" style={{ animationDelay: '160ms' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Staff Strength</div>
              <div className="stat-value">{totalWorkersCount}</div>
            </div>
            <div className="stat-icon emerald">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <div className="stat-trend">
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Monitoring attendance &amp; payout live
          </div>
        </div>
        
        {/* Total Bill Amount */}
        <div className="stat-card anim-fade-up" style={{ animationDelay: '240ms', borderTop: '3px solid #8b5cf6' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Total Bill Amount</div>
              <div className="stat-value" style={{ color: '#8b5cf6' }}>{billingDisplay}</div>
            </div>
            <div className="stat-icon" style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6' }}>
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="stat-trend">
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            Projected revenue for {monthName} {now.getFullYear()}
          </div>
        </div>

        {/* Total Received */}
        <div className="stat-card accent-emerald anim-fade-up" style={{ animationDelay: '320ms' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Total Received</div>
              <div className="stat-value">{receivedDisplay}</div>
            </div>
            <div className="stat-icon emerald">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="stat-trend">
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            Client receipts
          </div>
        </div>

        {/* Total Outstanding */}
        <div className="stat-card accent-amber anim-fade-up" style={{ animationDelay: '400ms' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div className="stat-label">Total Outstanding</div>
              <div className="stat-value">{outstandingDisplay}</div>
            </div>
            <div className="stat-icon amber">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="stat-trend">
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            Global Billings - Receipts
          </div>
        </div>
      </div>

      {/* ── Recent Contracts Table ── */}
      <div className="panel anim-fade-up" style={{ animationDelay: '320ms' }}>
        <div className="panel-header">
          <h2 className="panel-title">Recent Contracts</h2>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client Name</th>
                <th>Project Contract</th>
                <th>Status</th>
                <th>Rate / Unit</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentProjects.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)' }}>
                    No projects found. Add your first contract above.
                  </td>
                </tr>
              ) : (
                recentProjects.map((project: any) => (
                  <tr key={project.id}>
                    <td style={{ color: 'var(--text-2)', fontSize: '0.85rem' }}>{project.client.name}</td>
                    <td style={{ fontWeight: 600 }}>{project.name}</td>
                    <td>
                      <span
                        className={`badge ${project.status === 'ACTIVE' ? 'badge-active' : 'badge-warning'}`}
                      >
                        {project.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-2)', fontFeatureSettings: '"tnum"' }}>
                      ₹{project.ratePerUnit.toLocaleString()} / {project.unit}
                    </td>
                    <td>
                      <Link
                        href={`/projects/${project.id}`}
                        style={{
                          color: 'var(--accent)',
                          fontWeight: 600,
                          fontSize: '0.85rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          transition: 'gap 0.15s ease',
                        }}
                      >
                        Manage
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

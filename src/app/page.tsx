import prisma from '../lib/prisma'
import AddProjectButton from '../components/AddProjectButton'

export default async function Dashboard() {
  // Fetch real data from the newly seeded database!
  const activeProjectsCount = await prisma.project.count({ where: { status: 'ACTIVE' } })
  const totalWorkersCount = await prisma.worker.count()

  const now = new Date()
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)

  const activeWorkLogs = await prisma.projectWorkLog.aggregate({
    _sum: { quantityCompleted: true },
    where: {
      date: { gte: currentMonthStart, lt: nextMonthStart },
      project: { status: 'ACTIVE' }
    }
  })

  const mtDemolishedThisMonth = activeWorkLogs._sum.quantityCompleted || 0
  
  // Recent Work Orders
  const recentProjects = await prisma.project.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { client: true }
  })

  return (
    <>
      <div className="panel" style={{ background: 'linear-gradient(135deg, rgba(255,87,34,0.1), transparent)', borderColor: 'rgba(255,87,34,0.2)' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Welcome back, Munna!</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Mothilal Fabrication & Erection Works Management System.</p>
      </div>

      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-title">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            Active Contracts
          </div>
          <div className="stat-value">{activeProjectsCount}</div>
          <div className="stat-trend" style={{ color: 'var(--accent-color)' }}>Generating live billing data</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-title">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Monthly Output (MT)
          </div>
          <div className="stat-value">{mtDemolishedThisMonth.toLocaleString()}</div>
          <div className="stat-trend" style={{ color: 'var(--success)' }}>Across all active project sites</div>
        </div>

        <div className="stat-card">
          <div className="stat-title">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Staff Strength
          </div>
          <div className="stat-value">{totalWorkersCount}</div>
          <div className="stat-trend">Monitoring attendance and payout live</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Contract List</h2>
          <AddProjectButton />
        </div>
        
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
              <tr><td colSpan={5} style={{textAlign:'center', padding: '32px'}}>No projects found.</td></tr>
            ) : recentProjects.map((project: any) => (
              <tr key={project.id}>
                <td>{project.client.name}</td>
                <td style={{ fontWeight: 600 }}>{project.name}</td>
                <td>
                  <span className={`badge-active`} style={project.status !== 'ACTIVE' ? { backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)'} : {}}>
                    {project.status}
                  </span>
                </td>
                <td>INR {project.ratePerUnit.toLocaleString()} / {project.unit}</td>
                <td><a href={`/projects/${project.id}`} style={{color: 'var(--accent-color)', fontWeight: 600}}>Manage →</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}


import { PrismaClient } from '@prisma/client'
import BackupSection from '../../components/BackupSection'
import ChangePasswordForm from '../../components/ChangePasswordForm'

import { getSession } from '../../lib/auth'
import { redirect } from 'next/navigation'

const prisma = new PrismaClient()

export default async function SettingsPage() {
  const session = await getSession()
  if (!session || session.user.role !== 'ADMIN') {
    redirect('/')
  }

  const [auditLogs, users] = await Promise.all([
    (prisma as any).auditLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: 50
    }),
    (prisma as any).user.findMany({
      select: { id: true, username: true, role: true },
      orderBy: [
        { role: 'asc' }, // This puts ADMIN before SUPERVISOR (A < S)
        { username: 'asc' }
      ]
    })
  ])

  return (
    <div className="settings-page">
      <div className="welcome-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Administrative Control</h1>
            <p>System configuration, Audit trails, and Data safety.</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '24px' }}>
        
        {/* Left Column: Security & Backup */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="panel">
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              User Security
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Maintain secure access to your management platform.
            </p>
            <ChangePasswordForm users={users} />
          </div>

          <div className="panel">
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
              </svg>
              Data Portability
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Download a complete snapshot of your database (Workers, Projects, Financials, and Logs) for safe offline storage.
            </p>
            <BackupSection />
          </div>
        </div>

        {/* Right Column: Audit Trail */}
        <div className="panel">
          <h3 style={{ marginBottom: '16px' }}>Activity Audit Trail</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
            Real-time record of all sensitive financial and operational changes.
          </p>
          
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Operation</th>
                <th>User</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.length === 0 ? (
                <tr><td colSpan={4}>No activities recorded yet.</td></tr>
              ) : auditLogs.map((log: any) => (
                <tr key={log.id}>
                  <td style={{ fontSize: '0.75rem', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                    {log.timestamp.toLocaleString()}
                  </td>
                  <td>
                    <span className="badge-active" style={{ 
                      fontSize: '0.7rem', 
                      backgroundColor: log.action.includes('DELETED') ? 'var(--danger-dim)' : 'var(--accent-dim)',
                      color: log.action.includes('DELETED') ? 'var(--danger)' : 'var(--accent)'
                    }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.875rem', color: 'var(--text-2)', fontWeight: 600 }}>
                    {log.username || 'N/A'}
                  </td>
                  <td style={{ fontSize: '0.875rem' }}>{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}


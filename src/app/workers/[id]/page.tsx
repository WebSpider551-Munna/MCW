import { PrismaClient } from '@prisma/client'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { addWorkerAdvance } from '../../actions/advances'
import { addAdjustment, deleteAdjustment } from '../../actions/adjustments'
import WorkerKycManager from '../../../components/WorkerKycManager'
import WorkerHeaderManager from '../../../components/WorkerHeaderManager'
import AdvanceLedgerRow from '../../../components/AdvanceLedgerRow'

const prisma = new PrismaClient()

const TABS = [
  { key: 'overview',    label: 'Overview',    icon: '📊' },
  { key: 'advances',    label: 'Advances',    icon: '💰' },
  { key: 'adjustments', label: 'Adjustments', icon: '⚙️' },
  { key: 'kyc',         label: 'KYC & Payment', icon: '🔐' },
] as const

type TabKey = typeof TABS[number]['key']

export default async function WorkerProfilePage({ params, searchParams }: { 
  params: { id: string },
  searchParams: Promise<{ tab?: string }>
}) {
  const { id } = await params
  const sParams = await searchParams
  const activeTab = (TABS.find(t => t.key === sParams.tab)?.key ?? 'overview') as TabKey

  const worker = await (prisma as any).worker.findUnique({
    where: { id },
    include: {
      advances: { orderBy: { date: 'desc' } },
      attendance: { orderBy: { date: 'desc' }, take: 15 },
      adjustments: { orderBy: { date: 'desc' } }
    }
  })

  if (!worker) return redirect('/workers')

  const totalAdvances = worker.advances.reduce((sum: number, adv: any) => sum + adv.amount, 0)
  const totalAdjustments = worker.adjustments.reduce((sum: number, adj: any) => sum + adj.amount, 0)

  // Calculate effective days and gross earnings for the overview
  let effectiveDays = 0
  worker.attendance.forEach((record: any) => {
    if (record.status === 'PRESENT') effectiveDays += 1
    if (record.status === 'HALF_DAY') effectiveDays += 0.5
  })
  const grossEarnings = effectiveDays * worker.dailyWage

  return (
    <>
      <WorkerHeaderManager worker={worker} />

      {/* ─── Tab Navigation ──────────────────────────────── */}
      <nav className="profile-tabs">
        {TABS.map(tab => (
          <Link
            key={tab.key}
            href={`/workers/${id}?tab=${tab.key}`}
            className={`profile-tab ${activeTab === tab.key ? 'active' : ''}`}
          >
            <span className="tab-icon">{tab.icon}</span>
            {tab.label}
            {tab.key === 'advances' && totalAdvances > 0 && (
              <span className="tab-badge">₹{totalAdvances.toLocaleString()}</span>
            )}
          </Link>
        ))}
      </nav>

      {/* ─── Tab Content ─────────────────────────────────── */}

      {activeTab === 'overview' && (
        <>
          {/* Financial Summary Cards */}
          <div className="profile-summary-grid">
            <div className="profile-stat">
              <div className="profile-stat-label">Daily Wage Rate</div>
              <div className="profile-stat-value" style={{ color: 'var(--text-1)' }}>
                ₹{worker.dailyWage.toLocaleString()}
              </div>
            </div>
            <div className="profile-stat">
              <div className="profile-stat-label">Advance Outstanding</div>
              <div className="profile-stat-value" style={{ color: totalAdvances > 0 ? 'var(--warning)' : 'var(--text-3)' }}>
                ₹{totalAdvances.toLocaleString()}
              </div>
            </div>
            <div className="profile-stat">
              <div className="profile-stat-label">Manual Adjustments</div>
              <div className="profile-stat-value" style={{ color: totalAdjustments < 0 ? 'var(--danger)' : totalAdjustments > 0 ? 'var(--success)' : 'var(--text-3)' }}>
                {totalAdjustments < 0 ? '-' : totalAdjustments > 0 ? '+' : ''}₹{Math.abs(totalAdjustments).toLocaleString()}
              </div>
            </div>
            <div className="profile-stat">
              <div className="profile-stat-label">Recent Attendance (last 15)</div>
              <div className="profile-stat-value" style={{ color: 'var(--success)' }}>
                {effectiveDays} <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-3)' }}>days</span>
              </div>
            </div>
          </div>

          {/* Recent Attendance Table */}
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">Recent Attendance</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>Last 15 records</span>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Earnings</th>
                  </tr>
                </thead>
                <tbody>
                  {worker.attendance.length === 0 ? (
                    <tr><td colSpan={3} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)' }}>No attendance records found.</td></tr>
                  ) : worker.attendance.map((record: any) => {
                    const dayEarning = record.status === 'PRESENT' ? worker.dailyWage : record.status === 'HALF_DAY' ? worker.dailyWage * 0.5 : 0
                    return (
                      <tr key={record.id}>
                        <td>{record.date.toLocaleDateString()}</td>
                        <td>
                          <span className="badge-active" style={
                            record.status === 'ABSENT' ? { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' } :
                            record.status === 'HALF_DAY' ? { backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' } :
                            {}
                          }>
                            {record.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 600, color: dayEarning > 0 ? 'var(--success)' : 'var(--text-3)' }}>
                          {dayEarning > 0 ? `₹${dayEarning.toLocaleString()}` : '-'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'advances' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
          {/* Left: Issue Advance Form */}
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: '20px' }}>Issue Cash Advance</h3>
            
            {worker.status === 'ACTIVE' ? (
              <form action={async (formData) => {
                'use server'
                const amount = parseFloat(formData.get('amount') as string)
                const description = formData.get('description') as string
                const date = formData.get('date') as string
                await addWorkerAdvance(id, amount, description, date)
              }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label className="label">Date Issued</label>
                  <input name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} required className="input" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label className="label">Amount (₹)</label>
                  <input name="amount" type="number" step="1" required className="input" placeholder="e.g. 2000" />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label className="label">Reason / Remarks</label>
                  <input name="description" type="text" placeholder="e.g. Festival Advance, Medical" required className="input" />
                </div>

                <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '8px' }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Record Advance
                </button>
              </form>
            ) : (
              <div style={{ padding: '24px', textAlign: 'center', background: 'var(--danger-dim)', border: '1px dashed var(--danger)', borderRadius: 'var(--r-sm)' }}>
                <div style={{ color: 'var(--danger)', fontWeight: 600, marginBottom: '8px' }}>Advance Recording Disabled</div>
                <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', margin: 0 }}>This worker is marked as INACTIVE.</p>
              </div>
            )}

            {/* Summary */}
            <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Total Outstanding</span>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: totalAdvances > 0 ? 'var(--warning)' : 'var(--text-3)' }}>
                  ₹{totalAdvances.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Advance History Ledger */}
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">Advance History Ledger</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>{worker.advances.length} records</span>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Reason</th>
                    <th className="no-print"></th>
                  </tr>
                </thead>
                <tbody>
                  {worker.advances.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)' }}>No advances recorded yet.</td></tr>
                  ) : worker.advances.map((adv: any) => (
                    <AdvanceLedgerRow key={adv.id} workerId={id} adv={adv} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'adjustments' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
          {/* Left: Adjustment Form */}
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: '8px' }}>Record Adjustment</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: '20px' }}>Use for deductions (negative) or reimbursements (positive).</p>
            
            <form action={async (formData) => {
              'use server'
              const amount = parseFloat(formData.get('amount') as string)
              const reason = formData.get('reason') as string
              await addAdjustment(id, amount, reason)
            }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="label">Adjustment Amount (₹)</label>
                <input name="amount" type="number" placeholder="e.g. -500 or 1000" required className="input" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="label">Reason</label>
                <input name="reason" type="text" placeholder="e.g. Safety Gear Reimbursement" required className="input" />
              </div>
              <button type="submit" className="btn btn-primary no-print" style={{ justifyContent: 'center' }}>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Save Adjustment
              </button>
            </form>

            {/* Summary */}
            <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Net Adjustments</span>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: totalAdjustments < 0 ? 'var(--danger)' : totalAdjustments > 0 ? 'var(--success)' : 'var(--text-3)' }}>
                  {totalAdjustments < 0 ? '-' : totalAdjustments > 0 ? '+' : ''}₹{Math.abs(totalAdjustments).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Adjustments Ledger */}
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">Manual Adjustments Ledger</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>{worker.adjustments.length} records</span>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Value</th>
                    <th>Reason</th>
                    <th className="no-print" style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {worker.adjustments.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)' }}>No adjustments recorded yet.</td></tr>
                  ) : worker.adjustments.map((adj: any) => (
                    <tr key={adj.id}>
                      <td>{adj.date.toLocaleDateString()}</td>
                      <td style={{ fontWeight: 600, color: adj.amount < 0 ? 'var(--danger)' : 'var(--success)' }}>
                        {adj.amount < 0 ? `- ₹${Math.abs(adj.amount)}` : `+ ₹${adj.amount}`}
                      </td>
                      <td style={{ color: 'var(--text-2)' }}>{adj.reason}</td>
                      <td style={{ textAlign: 'right' }}>
                        <form action={async () => {
                          'use server'
                          await deleteAdjustment(id, adj.id)
                        }}>
                          <button type="submit" className="btn-icon" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--danger)', opacity: 0.6 }}>
                            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'kyc' && (
        <div style={{ maxWidth: '600px' }}>
          <div className="panel">
            <WorkerKycManager worker={worker} />
          </div>
        </div>
      )}
    </>
  )
}

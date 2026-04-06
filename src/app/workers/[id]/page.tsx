import { PrismaClient } from '@prisma/client'
import { redirect } from 'next/navigation'
import { addWorkerAdvance } from '../../actions/advances'
import { addAdjustment, deleteAdjustment } from '../../actions/adjustments'
import WorkerKycManager from '../../../components/WorkerKycManager'
import WorkerHeaderManager from '../../../components/WorkerHeaderManager'
import AdvanceLedgerRow from '../../../components/AdvanceLedgerRow'

const prisma = new PrismaClient()

export default async function WorkerProfilePage({ params }: { params: { id: string } }) {
  const { id } = await params

  const worker = await (prisma as any).worker.findUnique({
    where: { id },
    include: {
      advances: { orderBy: { date: 'desc' } },
      attendance: { orderBy: { date: 'desc' }, take: 10 },
      adjustments: { orderBy: { date: 'desc' } }
    }
  })

  if (!worker) return redirect('/workers')

  const totalAdvances = worker.advances.reduce((sum: number, adv: any) => sum + adv.amount, 0)
  const totalAdjustments = worker.adjustments.reduce((sum: number, adj: any) => sum + adj.amount, 0)

  return (
    <>
      <WorkerHeaderManager worker={worker} />

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '24px' }}>
        
        {/* Left Column: Financial Forms and KYC */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Grant Advance Form */}
            <div className="panel">
              <h3 style={{ marginBottom: '16px' }}>Issue Cash Advance</h3>
              
              {worker.status === 'ACTIVE' ? (
                <form action={async (formData) => {
                  'use server'
                  const amount = parseFloat(formData.get('amount') as string)
                  const description = formData.get('description') as string
                  const date = formData.get('date') as string
                  await addWorkerAdvance(id, amount, description, date)
                }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '0.875rem' }}>Date Issued</label>
                    <input 
                      name="date" 
                      type="date" 
                      defaultValue={new Date().toISOString().split('T')[0]}
                      required 
                      style={{
                        padding: '12px',
                        background: 'var(--bg-color)',
                        border: '1px solid var(--panel-border)',
                        color: 'white',
                        borderRadius: '6px'
                      }} 
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '0.875rem' }}>Amount (INR)</label>
                    <input 
                      name="amount" 
                      type="number" 
                      step="1" 
                      required 
                      style={{
                        padding: '12px',
                        background: 'var(--bg-color)',
                        border: '1px solid var(--panel-border)',
                        color: 'white',
                        borderRadius: '6px'
                      }} 
                    />
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '0.875rem' }}>Reason / Remarks</label>
                    <input 
                      name="description" 
                      type="text"
                      placeholder="e.g. Festival Advance, Medical"
                      required
                      style={{
                        padding: '12px',
                        background: 'var(--bg-color)',
                        border: '1px solid var(--panel-border)',
                        color: 'white',
                        borderRadius: '6px'
                      }} 
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '8px' }}>
                    Record Advance
                  </button>
                </form>
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', background: 'rgba(239, 68, 68, 0.05)', border: '1px dashed var(--danger)', borderRadius: '8px' }}>
                  <div style={{ color: 'var(--danger)', fontWeight: 600, marginBottom: '8px' }}>Record Advance Disabled</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>This worker is marked as INACTIVE. Advances cannot be issued.</p>
                </div>
              )}

              <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--panel-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h4 style={{ color: 'var(--text-secondary)' }}>Advance Outstanding</h4>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--warning)' }}>
                    INR {totalAdvances.toLocaleString()}
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '8px' }}>
                  <h4 style={{ color: 'var(--text-secondary)' }}>Manual Adjustments</h4>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: totalAdjustments < 0 ? 'var(--danger)' : 'var(--success)' }}>
                    {totalAdjustments < 0 ? '-' : '+'} INR {Math.abs(totalAdjustments).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* New Manual Adjustment Form */}
            <div className="panel">
              <h3 style={{ marginBottom: '16px' }}>Record Adjustment</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Use for deductions (negative) or reimbursements (positive).</p>
              
              <form action={async (formData) => {
                'use server'
                const amount = parseFloat(formData.get('amount') as string)
                const reason = formData.get('reason') as string
                await addAdjustment(id, amount, reason)
              }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.875rem' }}>Adjustment Amount (INR)</label>
                  <input 
                    name="amount" 
                    type="number" 
                    placeholder="e.g. -500 or 1000"
                    required 
                    style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} 
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.875rem' }}>Reason</label>
                  <input 
                    name="reason" 
                    type="text" 
                    placeholder="e.g. Safety Gear Reimbursement" 
                    required 
                    style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} 
                  />
                </div>
                <button type="submit" className="btn no-print" style={{ justifyContent: 'center' }}>
                  Save Adjustment
                </button>
              </form>
            </div>
          <WorkerKycManager worker={worker} />
        </div>

        {/* Right Column: Ledgers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Advances Ledger */}
          <div className="panel" style={{ flex: 1 }}>
            <h3 style={{ marginBottom: '16px' }}>Advance History Ledger</h3>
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
                  <tr><td colSpan={4}>No advances.</td></tr>
                ) : worker.advances.map((adv: any) => (
                  <AdvanceLedgerRow key={adv.id} workerId={id} adv={adv} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Manual Adjustments Ledger */}
          <div className="panel" style={{ flex: 1 }}>
            <h3 style={{ marginBottom: '16px' }}>Manual Adjustments Ledger</h3>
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
                  <tr><td colSpan={4}>No adjustments.</td></tr>
                ) : worker.adjustments.map((adj: any) => (
                  <tr key={adj.id}>
                    <td>{adj.date.toLocaleDateString()}</td>
                    <td style={{ fontWeight: 600, color: adj.amount < 0 ? 'var(--danger)' : 'var(--success)' }}>
                      {adj.amount < 0 ? `- INR ${Math.abs(adj.amount)}` : `+ INR ${adj.amount}`}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{adj.reason}</td>
                    <td style={{ textAlign: 'right' }}>
                      <form action={async () => {
                        'use server'
                        await deleteAdjustment(id, adj.id)
                      }}>
                        <button type="submit" className="btn-icon" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}>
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

          {/* Recent Attendance Snippet */}
          <div className="panel" style={{ flex: 1 }}>
            <h3 style={{ marginBottom: '16px' }}>Recent Attendance</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {worker.attendance.length === 0 ? (
                  <tr><td colSpan={2}>No records.</td></tr>
                ) : worker.attendance.map((record: any) => (
                  <tr key={record.id}>
                    <td>{record.date.toLocaleDateString()}</td>
                    <td>
                      <span className={`badge-active`} style={
                        record.status === 'ABSENT' ? { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' } :
                        record.status === 'HALF_DAY' ? { backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' } :
                        {}
                      }>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}

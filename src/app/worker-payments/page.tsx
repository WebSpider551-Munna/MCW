import prisma from '../../lib/prisma'
import { addWorkerPayment, deleteWorkerPayment } from '../actions/payments'
import Link from 'next/link'
import { PAYMENT_MODES } from '../../lib/constants'
import WorkerPaymentFilter from '../../components/WorkerPaymentFilter'

export default async function WorkerPaymentsPage({ searchParams }: {
  searchParams: Promise<{ workerId?: string }>
}) {
  const sParams = await searchParams
  const workers = await prisma.worker.findMany({
    orderBy: { name: 'asc' }
  })

  const payments = await prisma.workerPayment.findMany({
    where: { 
      workerId: sParams.workerId || undefined 
    },
    include: { worker: true },
    orderBy: { date: 'desc' }
  })

  const totalDisbursed = payments.reduce((sum, p) => sum + p.amountPaid, 0)

  return (
    <div className="payments-page">
      <div className="welcome-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Worker Payments Management</h1>
            <p>Track salary disbursements and worker balances in one place.</p>
          </div>
          <div className="stat-card accent-indigo" style={{ minWidth: '200px', padding: '16px' }}>
            <div className="stat-label">Total Disbursed</div>
            <div className="stat-value" style={{ fontSize: '1.8rem' }}>₹{totalDisbursed.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        
        {/* Left Column: Record Payment Form */}
        <div className="panel">
          <h2 className="panel-title" style={{ marginBottom: '20px' }}>Record New Payment</h2>
          <form action={async (formData) => {
            'use server'
            const workerId = formData.get('workerId') as string
            const amountPaid = parseFloat(formData.get('amountPaid') as string)
            const paymentMode = formData.get('paymentMode') as string
            const remarks = formData.get('remarks') as string
            const date = formData.get('date') as string

            await addWorkerPayment(workerId, amountPaid, paymentMode, remarks, date)
          }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="label">Select Worker</label>
              <select name="workerId" className="input" required>
                <option value="">-- Choose Worker --</option>
                {workers.map(w => (
                  <option key={w.id} value={w.id}>{w.name} ({w.role || 'Laborer'})</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="label">Date</label>
              <input name="date" type="date" required className="input" defaultValue={new Date().toISOString().split('T')[0]} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="label">Paid Amount (₹)</label>
              <input name="amountPaid" type="number" step="1" required className="input" placeholder="e.g. 5000" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="label">Payment Mode</label>
              <select name="paymentMode" className="input" required>
                {PAYMENT_MODES.map(mode => (
                  <option key={mode.value} value={mode.value}>{mode.label}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="label">Remarks</label>
              <textarea name="remarks" className="input" rows={3} placeholder="Month, Week, or Special reason..."></textarea>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '8px', justifyContent: 'center' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Record Payment
            </button>
          </form>
        </div>

        {/* Right Column: Payment History Table */}
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Payment History Ledger</h2>
            <div style={{ display: 'flex', gap: '8px' }}>
               <WorkerPaymentFilter 
                 workers={workers.map(w => ({ id: w.id, name: w.name }))} 
                 currentWorkerId={sParams.workerId} 
               />
            </div>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Worker</th>
                  <th style={{ textAlign: 'right' }}>Net Pay</th>
                  <th style={{ textAlign: 'right' }}>Paid</th>
                  <th>Mode</th>
                  <th>Remarks</th>
                  <th style={{ textAlign: 'right' }}>Balance</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-3)' }}>No payment records found.</td></tr>
                ) : payments.map(payment => (
                  <tr key={payment.id}>
                    <td>{payment.date.toLocaleDateString()}</td>
                    <td>
                      <Link href={`/workers/${payment.workerId}`} style={{ fontWeight: 600, color: 'var(--accent)' }}>
                        {payment.worker.name}
                      </Link>
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--text-2)' }}>
                      ₹{payment.netPayDue?.toLocaleString() || '0'}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--success)' }}>
                      ₹{payment.amountPaid.toLocaleString()}
                    </td>
                    <td>
                      <span className="badge" style={{ backgroundColor: 'var(--surface-3)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
                        {payment.paymentMode}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={payment.remarks || ''}>
                      {payment.remarks || '-'}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600, color: payment.balanceAmount < 0 ? 'var(--danger)' : 'var(--text-1)' }}>
                      ₹{payment.balanceAmount.toLocaleString()}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <form action={async () => {
                        'use server'
                        await deleteWorkerPayment(payment.id)
                      }}>
                        <button type="submit" className="btn-icon" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--danger)', opacity: 0.6 }}>
                          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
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
    </div>
  )
}

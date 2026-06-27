import { PrismaClient } from '@prisma/client'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { addClientReceipt, deleteClientReceipt } from '../../actions/receipts'

const prisma = new PrismaClient()

export default async function ClientReceiptsPage() {
  // Fetch active clients for the dropdown
  const clients = await prisma.client.findMany({
    orderBy: { name: 'asc' }
  })

  // Fetch recent receipts
  const receipts = await prisma.clientReceipt.findMany({
    orderBy: { date: 'desc' },
    include: { client: true }
  })

  const totalReceivedAmount = receipts.reduce((sum: number, r: any) => sum + r.amount, 0)
  const todayStr = new Date().toISOString().split('T')[0]

  return (
    <>
      <div className="welcome-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1>Payment Receipts Ledger</h1>
            <p>Track inward remittances and bill settlements securely.</p>
          </div>
          <Link href="/billing" className="btn btn-secondary">
            ← Back to Billing
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', alignItems: 'start' }}>
        
        {/* LOG NEW RECEIPT FORM */}
        <div className="panel">
          <h3 style={{ marginBottom: '16px' }}>Log Payment Received</h3>
          <form action={async (formData) => {
            'use server'
            const clientId = formData.get('clientId') as string
            const amount = parseFloat(formData.get('amount') as string)
            const dateStr = formData.get('logDate') as string
            const creditedBank = formData.get('creditedBank') as string
            const paymentMode = formData.get('paymentMode') as string
            const accountNumber = formData.get('accountNumber') as string
            const remarks = formData.get('remarks') as string
            
            await addClientReceipt(clientId, amount, creditedBank, paymentMode, accountNumber, remarks, dateStr)
          }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="label">Client</label>
              <select name="clientId" required className="input">
                <option value="">Select a Client...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <label className="label">Amount (₹)</label>
                <input name="amount" type="number" step="0.01" required className="input" placeholder="0.00" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <label className="label">Date Received</label>
                <input name="logDate" type="date" required defaultValue={todayStr} className="input" style={{ colorScheme: 'dark' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <label className="label">Payment Mode</label>
                <select name="paymentMode" required className="input">
                  <option value="NEFT">NEFT</option>
                  <option value="RTGS">RTGS</option>
                  <option value="IMPS">IMPS</option>
                  <option value="UPI">UPI</option>
                  <option value="CHEQUE">Cheque</option>
                  <option value="CASH">Cash</option>
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <label className="label">Credited Bank</label>
                <input name="creditedBank" type="text" required className="input" placeholder="e.g. SBI Current A/c" />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="label">Account Number</label>
              <input name="accountNumber" type="text" required className="input" placeholder="e.g. 33458902030..." />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="label">Remarks</label>
              <textarea name="remarks" className="input" rows={2} placeholder="Optional notes..."></textarea>
            </div>

            <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '8px' }}>
              Save Receipt Record
            </button>
          </form>
        </div>

        {/* RECEIPTS LEDGER TABLE */}
        <div className="panel" style={{ overflowX: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '16px' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
              Receipts Ledger 
              <span className="badge badge-active">{receipts.length} Records</span>
            </h3>
            
            <div style={{ background: 'var(--bg-color)', padding: '12px 20px', borderRadius: '8px', border: '1px solid var(--panel-border)', borderTop: '3px solid var(--success)' }}>
               <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>Total Received</div>
               <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--success)' }}>₹{totalReceivedAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
            </div>
          </div>
          
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Client</th>
                <th>Bank & Mode</th>
                <th>Account Number</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {receipts.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '32px' }}>No receipts recorded yet.</td></tr>
              ) : receipts.map((receipt: any) => (
                <tr key={receipt.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{receipt.date.toLocaleDateString('en-IN')}</td>
                  <td style={{ fontWeight: 600 }}>{receipt.client.name}</td>
                  <td>
                    <div>{receipt.creditedBank}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>via {receipt.paymentMode}</div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontFeatureSettings: '"tnum"' }}>{receipt.accountNumber}</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold', color: 'var(--success)' }}>
                    ₹{receipt.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <form action={async () => {
                      'use server'
                      await deleteClientReceipt(receipt.id)
                    }}>
                      <button type="submit" className="btn-icon" style={{ color: 'var(--danger)', background: 'transparent', border: 'none', cursor: 'pointer' }} title="Delete Receipt">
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
    </>
  )
}

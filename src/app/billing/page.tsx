import { PrismaClient } from '@prisma/client'
import PrintButton from '../../components/PrintButton'
import ExportCSVButton from '../../components/ExportCSVButton'
import Link from 'next/link'

const prisma = new PrismaClient()

export default async function ClientBillingPage() {
  const now = new Date()
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)

  const projects = await prisma.project.findMany({
    where: { status: 'ACTIVE' },
    include: {
      client: true,
      workLogs: {
        where: { date: { gte: currentMonthStart, lt: nextMonthStart } }
      }
    }
  })

  const billingData = projects.map((project: any) => {
    const totalMT = project.workLogs.reduce((sum: number, log: any) => sum + log.quantityCompleted, 0)
    const invoiceTotal = totalMT * project.ratePerUnit

    return {
      project,
      totalMT,
      invoiceTotal
    }
  })

  // Prepare simple flat data for CSV
  const csvData = billingData.map(d => ({
    Client: d.project.client.name,
    Project: d.project.name,
    WorkDone: d.totalMT,
    Unit: d.project.unit,
    Rate: d.project.ratePerUnit,
    TotalValue: d.invoiceTotal
  }))

  const totalBilling = billingData.reduce((sum: number, d: any) => sum + d.invoiceTotal, 0)
  const monthName = now.toLocaleString('default', { month: 'short', year: 'numeric' })
  const invoiceId = `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`

  return (
    <>
      {/* Letterhead (Print Only) */}
      {/* Letterhead (Print Only) */}
      <div className="print-only letterhead">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', fontSize: '0.9rem', marginBottom: '20px' }}>
          <div style={{ textAlign: 'left', fontWeight: 600 }}>
            Reg.No: 28-013-21-04920
          </div>
          <div style={{ textAlign: 'right', fontWeight: 500 }}>
            <div>Contact: +91-9908334382, 9553625011</div>
            <div>Email: mothilal.d@gmail.com</div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <h1 style={{ fontSize: '24pt', margin: '0 0 4px 0' }}>M/s MOTHILAL FABRICATION & ERECTION WORKS</h1>
          <h4 style={{ fontSize: '12pt', fontWeight: 500, margin: 0 }}>(All Types of Piping Structural Equipments Fabrication & Erectin Works)</h4>
        </div>

        <div style={{ borderTop: '2px solid black', margin: '16px 0' }}></div>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16pt', fontWeight: 800, textTransform: 'uppercase', margin: '0 0 12px 0' }}>PROFORMA INVOICE</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', fontSize: '11pt', fontWeight: 600 }}>
            <div style={{ textAlign: 'left' }}>Billing Period: {monthName}</div>
            <div style={{ textAlign: 'right' }}>Date: {now.toLocaleDateString()}</div>
          </div>
        </div>
      </div>

      <div className="welcome-hero no-print">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Client Work Invoicing</h1>
            <p>Billable revenue summary for {monthName}</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link href="/billing/receipts" className="btn btn-primary">
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Payment Receipts
            </Link>
            <ExportCSVButton
              filename={`Billing_${monthName.replace(' ', '_')}.csv`}
              headers={['Client', 'Project', 'WorkDone', 'Unit', 'Rate', 'TotalValue']}
              data={csvData}
            />
            <PrintButton />
          </div>
        </div>
      </div>

      <div className="panel print-panel">
        <h2 className="panel-title no-print" style={{ marginBottom: '8px' }}>Active Contract Outputs</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Project / Contract</th>
              <th>Total Work Done ({monthName})</th>
              <th>Contract Rate</th>
              <th>Billable Value</th>
            </tr>
          </thead>
          <tbody>
            {billingData.length === 0 ? (
              <tr><td colSpan={5}>No billable work logged.</td></tr>
            ) : billingData.map((data: any) => (
              <tr key={data.project.id}>
                <td style={{ fontWeight: 600 }}>{data.project.client.name}</td>
                <td>{data.project.name}</td>
                <td>{data.totalMT.toLocaleString()} {data.project.unit}</td>
                <td style={{ color: 'var(--text-secondary)' }}>₹{data.project.ratePerUnit.toLocaleString()} / {data.project.unit}</td>
                <td style={{ fontWeight: 600, color: 'var(--success)' }} className="print-color-black">₹{data.invoiceTotal.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="summary-banner print-margin-top">
          <span className="stat-label print-color-black">TOTAL BILL AMOUNT:</span>
          <span className="stat-value print-color-black" style={{ color: 'var(--success)' }}>₹{totalBilling.toLocaleString()}</span>
        </div>

        {/* Signature (Print Only) */}
        <div className="print-only">
          <div style={{ marginTop: '60px', marginBottom: '100px', display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
            <div style={{ textAlign: 'center', width: '300px' }}>
              <div style={{ borderBottom: '1px solid black', height: '60px' }}></div>
              <div style={{ marginTop: '12px', fontWeight: 800, fontSize: '11pt' }}>Authorized Signatory</div>
              <div style={{ fontSize: '10pt', fontWeight: 600, marginTop: '4px' }}>Mothilal Fabrication & Erection Works</div>
            </div>
          </div>
        </div>

        {/* Footer (Print Only) */}
        <div className="print-only print-footer">
          <div style={{ borderTop: '3px solid black', paddingTop: '12px', textAlign: 'center', fontSize: '10pt', color: '#000', fontWeight: 500 }}>
            H.No:5-4-11, Gandhi Nagar, Navabharat, Palwancha(M), Bhadradri Kothagudem - 507154
          </div>
        </div>
      </div>
    </>
  )
}

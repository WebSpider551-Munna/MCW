import { PrismaClient } from '@prisma/client'
import PrintButton from '../../components/PrintButton'
import ExportCSVButton from '../../components/ExportCSVButton'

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
  const monthName = now.toLocaleString('default', { month: 'long', year: 'numeric' })
  const invoiceId = `INV-${now.getFullYear()}${String(now.getMonth()+1).padStart(2, '0')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`

  return (
    <>
      {/* Letterhead (Print Only) */}
      <div className="print-only letterhead">
        <h1>MOTHILAL FABRICATION & ERECTION WORKS</h1>
        <h4>( Mechanical Contractual Works )</h4>
        <p>Main Office Address Placeholder, Industrial Area Phase 1, Generic City, 123456</p>
        <div className="contact-line">Contact: +91-9999999999 | Email: contact@mothilal-generic.in</div>
        <div style={{ marginTop: '32px', textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <strong>STATEMENT OF WORK & BILLING</strong>
            <div>Billing Period: {monthName}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <strong>Invoice #: {invoiceId}</strong>
            <div>Date: {now.toLocaleDateString()}</div>
          </div>
        </div>
      </div>

      <div className="panel-header no-print">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Client Work Invoicing</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Billable revenue summary for {monthName}</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <ExportCSVButton 
            filename={`Billing_${monthName.replace(' ', '_')}.csv`} 
            headers={['Client', 'Project', 'WorkDone', 'Unit', 'Rate', 'TotalValue']} 
            data={csvData} 
          />
          <PrintButton />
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
                <td style={{ color: 'var(--text-secondary)' }}>INR {data.project.ratePerUnit.toLocaleString()} / {data.project.unit}</td>
                <td style={{ fontWeight: 600, color: 'var(--success)' }} className="print-color-black">INR {data.invoiceTotal.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="summary-banner print-margin-top">
          <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }} className="print-color-black">Total Expected Revenue:</span>
          <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success)' }} className="print-color-black">INR {totalBilling.toLocaleString()}</span>
        </div>
        
        <div className="print-only" style={{ marginTop: '80px', display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ textAlign: 'center', width: '250px' }}>
            <div style={{ borderBottom: '1px solid black', height: '40px' }}></div>
            <div style={{ marginTop: '8px', fontWeight: 'bold' }}>Authorized Signatory</div>
            <div style={{ fontSize: '0.8rem' }}>Mothilal Fabrication & Erection Works</div>
          </div>
        </div>
      </div>
    </>
  )
}

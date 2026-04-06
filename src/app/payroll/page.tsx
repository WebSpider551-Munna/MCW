import prisma from '../../lib/prisma'
import PrintButton from '../../components/PrintButton'
import ExportCSVButton from '../../components/ExportCSVButton'
import Link from 'next/link'

export default async function PayrollPage({ searchParams }: { 
  searchParams: Promise<{ month?: string, year?: string }> 
}) {
  const sParams = await searchParams
  const now = new Date()
  const month = sParams.month ? parseInt(sParams.month) : now.getMonth() + 1
  const year = sParams.year ? parseInt(sParams.year) : now.getFullYear()

  const currentMonthStart = new Date(year, month - 1, 1)
  const nextMonthStart = new Date(year, month, 1)

  const workers = await (prisma as any).worker.findMany({
    include: {
      attendance: {
        where: { date: { gte: currentMonthStart, lt: nextMonthStart } }
      },
      advances: {
        where: { date: { gte: currentMonthStart, lt: nextMonthStart } }
      },
      adjustments: {
        where: { date: { gte: currentMonthStart, lt: nextMonthStart } }
      }
    }
  })

  // ... (rest of processing logic remains same but using currentMonthStart)
  const payrollData = workers.map((worker: any) => {
    let effectiveDays = 0
    worker.attendance.forEach((record: any) => {
      if (record.status === 'PRESENT') effectiveDays += 1
      if (record.status === 'HALF_DAY') effectiveDays += 0.5
    })
    const grossPay = effectiveDays * worker.dailyWage
    const totalAdjustments = worker.adjustments.reduce((sum: number, adj: any) => sum + adj.amount, 0)
    const totalAdvances = worker.advances.reduce((sum: number, a: any) => sum + a.amount, 0)
    const netPay = grossPay - totalAdvances + totalAdjustments
    return { worker, effectiveDays, totalAdjustments, grossPay, totalAdvances, netPay }
  })

  const csvData = payrollData.map((d: any) => ({
    Worker: d.worker.name,
    Role: d.worker.role,
    Days: d.effectiveDays,
    GrossPay: d.grossPay,
    Advances: d.totalAdvances,
    ManualAdjustment: d.totalAdjustments,
    NetPayout: d.netPay
  }))

  const totalPayrollGross = payrollData.reduce((sum: number, d: any) => sum + d.grossPay, 0)
  const totalPayrollNet = payrollData.reduce((sum: number, d: any) => sum + d.netPay, 0)
  const monthName = currentMonthStart.toLocaleString('default', { month: 'long', year: 'numeric' })
  const statementId = `SAL-${year}${String(month).padStart(2, '0')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]
  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i)

  return (
    <div className="payroll-report">
      <div className="print-only letterhead">
        <h1>MOTHILAL FABRICATION & ERECTION WORKS</h1>
        <h4>( Mechanical Contractual Works )</h4>
        <p>Main Office Address Placeholder, Industrial Area Phase 1, Generic City, 123456</p>
        <div className="contact-line">Contact: +91-9999999999 | Email: contact@mothilal-generic.in</div>
        <div style={{ marginTop: '32px', textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <strong>PAYROLL SUMMARY & SALARY DISBURSEMENT STATEMENT</strong>
            <div>Payroll Period: {monthName}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <strong>Reference #: {statementId}</strong>
            <div>Date: {now.toLocaleDateString()}</div>
          </div>
        </div>
      </div>

      <div className="panel-header no-print" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '24px' }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Workforce Payroll</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Calculated results for <strong>{monthName}</strong></p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link href={`/payroll/bulk-payslips?month=${month}&year=${year}`} className="btn btn-primary" style={{ color: 'white' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ marginRight: '8px' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Bulk Payslips
            </Link>
            <ExportCSVButton 
              filename={`Payroll_${monthName.replace(' ', '_')}.csv`} 
              headers={['Worker', 'Role', 'Days', 'GrossPay', 'Advances', 'ManualAdjustment', 'NetPayout']} 
              data={csvData} 
            />
            <PrintButton />
          </div>
        </div>

        <form method="GET" style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', border: '1px solid var(--panel-border)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Select Month</label>
            <select name="month" defaultValue={month} style={{ padding: '8px 12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '4px' }}>
              {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Select Year</label>
            <select name="year" defaultValue={year} style={{ padding: '8px 12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '4px' }}>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <button type="submit" className="btn" style={{ padding: '8px 24px' }}>Update View</button>
        </form>
      </div>

      <div className="panel print-panel">
        <h2 className="panel-title no-print" style={{ marginBottom: '8px' }}>Payroll Report Schedule</h2>
        <table className="data-table print-table">
          <thead>
            <tr>
              <th>Worker / ID</th>
              <th>Attendance</th>
              <th>Gross Earnings</th>
              <th>Advances / Adjustments</th>
              <th style={{ textAlign: 'right' }}>Net Disbursable Pay</th>
            </tr>
          </thead>
          <tbody>
            {payrollData.length === 0 ? (
              <tr><td colSpan={5}>No workers found.</td></tr>
            ) : payrollData.map((data: any) => (
              <tr key={data.worker.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{data.worker.name}</div>
                  <div className="print-small" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>{data.worker.status} | {data.worker.role || 'Laborer'}</span>
                    <span className="no-print">|</span>
                    <Link href={`/workers/${data.worker.id}/payslip`} className="no-print" style={{ color: 'var(--accent-color)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Payslip
                    </Link>
                  </div>
                </td>
                <td>
                  <div>{data.effectiveDays} Days</div>
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>INR {data.grossPay.toLocaleString()}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                    ( {data.effectiveDays} Days @ INR {data.worker.dailyWage.toLocaleString()} )
                  </div>
                </td>
                <td>
                  <div style={{ color: data.totalAdvances > 0 ? 'var(--danger)' : 'var(--text-secondary)' }}>
                    Advances: {data.totalAdvances > 0 ? `- INR ${data.totalAdvances.toLocaleString()}` : 'None'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: data.totalAdjustments !== 0 ? (data.totalAdjustments < 0 ? 'var(--danger)' : 'var(--success)') : 'var(--text-secondary)' }}>
                    Adjustments: {data.totalAdjustments === 0 ? 'None' : (data.totalAdjustments < 0 ? `- INR ${Math.abs(data.totalAdjustments)}` : `+ INR ${data.totalAdjustments}`)}
                  </div>
                </td>
                <td style={{ textAlign: 'right', fontWeight: data.netPay < 0 ? '500' : '800', color: data.netPay < 0 ? 'var(--danger)' : 'var(--text-primary)' }} className="print-color-black">
                  {data.netPay < 0 ? `Negative: INR ${Math.abs(data.netPay)}` : `INR ${data.netPay.toLocaleString()}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="summary-banner print-margin-top" style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }} className="print-color-black">Total Gross Liabilities: INR {totalPayrollGross.toLocaleString()}</span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }} className="print-color-black">Total Net Payout Releasing</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800 }} className="print-color-black">INR {totalPayrollNet.toLocaleString()}</div>
          </div>
        </div>
        
        <div className="print-only" style={{ marginTop: '80px', display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ textAlign: 'center', width: '250px' }}>
            <div style={{ borderBottom: '1px solid black', height: '40px' }}></div>
            <div style={{ marginTop: '8px', fontWeight: 'bold' }}>Authorized Signatory</div>
            <div style={{ fontSize: '0.8rem' }}>Mothilal Fabrication & Erection Works</div>
          </div>
        </div>
      </div>
    </div>
  )
}


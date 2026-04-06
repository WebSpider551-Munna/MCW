import prisma from '../../../lib/prisma'
import PrintButton from '../../../components/PrintButton'
import PayslipPaper from '../../../components/PayslipPaper'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export default async function BulkPayslipsPage({ searchParams }: { 
  searchParams: Promise<{ month?: string, year?: string }> 
}) {
  const sParams = await searchParams
  const month = sParams.month ? parseInt(sParams.month) : null
  const year = sParams.year ? parseInt(sParams.year) : null

  if (!month || !year) {
     return redirect('/payroll')
  }

  const periodStart = new Date(year, month - 1, 1)
  const periodEnd = new Date(year, month, 1)
  const monthName = periodStart.toLocaleString('default', { month: 'long', year: 'numeric' })

  const workers = await (prisma as any).worker.findMany({
    where: { 
      status: 'ACTIVE'
    },
    include: {
      attendance: {
        where: { date: { gte: periodStart, lt: periodEnd } }
      },
      advances: {
        where: { date: { gte: periodStart, lt: periodEnd } }
      },
      adjustments: {
        where: { date: { gte: periodStart, lt: periodEnd } }
      }
    }
  })

  return (
    <div className="bulk-payslips-container">
      <div className="no-print" style={{ 
        position: 'sticky', 
        top: '0', 
        zIndex: 100, 
        backgroundColor: 'var(--bg-secondary)', 
        padding: '16px 24px', 
        borderBottom: '1px solid var(--panel-border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '40px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Bulk Payslips Batch</h1>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {workers.length} workers found for {monthName}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link href={`/payroll?month=${month}&year=${year}`} className="btn">
            ← Back to Payroll
          </Link>
          <PrintButton />
        </div>
      </div>

      <div className="payslips-batch">
        {workers.length === 0 ? (
          <div className="panel" style={{ textAlign: 'center', padding: '100px' }}>
            <h2>No active workers found for this period.</h2>
            <p>Ensure you have workers marked as ACTIVE and that attendance has been recorded for {monthName}.</p>
          </div>
        ) : (
          workers.map((worker: any) => (
            <PayslipPaper 
              key={worker.id}
              worker={worker}
              monthName={monthName}
              year={year}
              month={month}
            />
          ))
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body { background: white !important; padding: 0 !important; margin: 0 !important; }
          .no-print { display: none !important; }
          .bulk-payslips-container { padding: 0 !important; margin: 0 !important; width: 100% !important; }
          .payslips-batch { gap: 0 !important; }
          .payslip-paper-wrapper { padding: 0 !important; margin: 0 !important; page-break-after: always !important; }
          .payslip-paper { 
             border: none !important; 
             box-shadow: none !important; 
             padding: 0 !important; 
             margin: 0 auto !important; 
             width: 100% !important; 
             max-width: none !important;
          }
        }
      `}} />
    </div>
  )
}

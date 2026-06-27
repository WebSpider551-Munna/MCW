import prisma from '../../../../lib/prisma'
import PrintButton from '../../../../components/PrintButton'
import PayslipPaper from '../../../../components/PayslipPaper'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function WorkerPayslip({ params, searchParams }: { 
  params: Promise<{ id: string }>,
  searchParams: Promise<{ month?: string, year?: string }>
}) {
  const { id: workerId } = await params
  const sParams = await searchParams
  const now = new Date()
  const month = sParams.month ? parseInt(sParams.month) : now.getMonth() + 1
  const year = sParams.year ? parseInt(sParams.year) : now.getFullYear()

  const periodStart = new Date(year, month - 1, 1)
  const periodEnd = new Date(year, month, 1)

  const worker: any = await prisma.worker.findUnique({
    where: { id: workerId },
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

  if (!worker) return notFound()

  const monthName = periodStart.toLocaleString('default', { month: 'long', year: 'numeric' })

  return (
    <div className="payslip-container">
      <div className="no-print" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href={`/payroll?month=${month}&year=${year}`} className="btn" style={{ backgroundColor: 'var(--panel-border)', color: 'var(--text-primary)' }}>
          ← Back to Payroll
        </Link>
        <div style={{ display: 'flex', gap: '12px' }}>
           <PrintButton />
        </div>
      </div>

      <PayslipPaper 
        worker={worker} 
        monthName={monthName} 
        year={year} 
        month={month} 
      />

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .payslip-container { padding: 0 !important; margin: 0 !important; }
        }
      `}} />
    </div>
  )
}

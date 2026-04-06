import React from 'react'

type Attendance = {
  status: string
  date: Date
}

type Advance = {
  amount: number
}

type Adjustment = {
  amount: number
}

type Worker = {
  id: string
  name: string
  role: string | null
  dailyWage: number
  aadhaarNumber: string | null
  attendance: Attendance[]
  advances: Advance[]
  adjustments: Adjustment[]
}

export default function PayslipPaper({ worker, monthName, year, month }: { 
  worker: Worker, 
  monthName: string,
  year: number,
  month: number
}) {
  // Calculation Logic
  let effectiveDays = 0
  worker.attendance.forEach((record) => {
    if (record.status === 'PRESENT') effectiveDays += 1
    if (record.status === 'HALF_DAY') effectiveDays += 0.5
  })

  const grossEarnings = effectiveDays * (worker.dailyWage || 0)
  const totalAdvances = worker.advances.reduce((sum, a) => sum + a.amount, 0)
  const totalAdjustments = worker.adjustments.reduce((sum, a) => sum + a.amount, 0)
  const netPayout = grossEarnings - totalAdvances + totalAdjustments

  return (
    <div className="payslip-paper-wrapper" style={{ padding: '20px 0', pageBreakAfter: 'always' }}>
      <div className="panel payslip-paper" style={{ 
        padding: '48px', 
        maxWidth: '800px', 
        margin: '0 auto', 
        border: '1px solid #ddd', 
        color: '#000', 
        backgroundColor: '#fff',
        boxShadow: '0 4px 24px rgba(0,0,0,0.05)',
        position: 'relative'
      }}>
        {/* Letterhead */}
        <div style={{ textAlign: 'center', borderBottom: '2px solid #333', paddingBottom: '20px', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}>MOTHILAL FABRICATION & ERECTION WORKS</h1>
          <p style={{ fontSize: '0.9rem', margin: '4px 0' }}>Mechanical Contractual Works & Industrial Fabrication</p>
          <p style={{ fontSize: '0.8rem', margin: 0 }}>Main Office: Industrial Area Generic City | Contact: +91-9999999999</p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 16px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>Salary Payslip</h2>
            <p style={{ margin: '4px 0' }}><strong>Period:</strong> {monthName}</p>
            <p style={{ margin: '4px 0' }}><strong>Reference:</strong> PS-{year}{String(month).padStart(2,'0')}-{worker.id.slice(-4).toUpperCase()}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: '4px 0' }}><strong>Issue Date:</strong> {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Worker Info Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '4px', marginBottom: '32px', border: '1px solid #eee' }}>
          <div>
            <p style={{ margin: '4px 0', fontSize: '0.85rem', color: '#666' }}>Employee Details</p>
            <p style={{ margin: '4px 0', fontSize: '1.1rem', fontWeight: 700 }}>{worker.name}</p>
            <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>{worker.role || 'Laborer'}</p>
          </div>
          <div>
             <p style={{ margin: '4px 0', fontSize: '0.85rem', color: '#666' }}>Contract Rate</p>
             <p style={{ margin: '4px 0', fontSize: '1.1rem', fontWeight: 600 }}>INR {worker.dailyWage?.toLocaleString() || 0} / Day</p>
             <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>Aadhaar: {worker.aadhaarNumber || 'Not Provided'}</p>
          </div>
        </div>

        {/* Financial Breakdown Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '32px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #333' }}>
              <th style={{ textAlign: 'left', padding: '12px 0' }}>Description</th>
              <th style={{ textAlign: 'right', padding: '12px 0' }}>Value / Days</th>
              <th style={{ textAlign: 'right', padding: '12px 0' }}>Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '12px 0' }}>Basic Salary (Based on Attendance)</td>
              <td style={{ textAlign: 'right', padding: '12px 0' }}>{effectiveDays} Days</td>
              <td style={{ textAlign: 'right', padding: '12px 0' }}>{grossEarnings.toLocaleString()}</td>
            </tr>
            {totalAdjustments !== 0 && (
              <tr style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px 0' }}>Total Manual Adjustments</td>
                <td style={{ textAlign: 'right', padding: '12px 0' }}>-</td>
                <td style={{ textAlign: 'right', padding: '12px 0', color: totalAdjustments < 0 ? '#d32f2f' : '#2e7d32' }}>
                  {totalAdjustments > 0 ? '+' : ''}{totalAdjustments.toLocaleString()}
                </td>
              </tr>
            )}
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '12px 0' }}><strong>Gross Earnings</strong></td>
              <td style={{ textAlign: 'right', padding: '12px 0' }}>-</td>
              <td style={{ textAlign: 'right', padding: '12px 0' }}><strong>{(grossEarnings + (totalAdjustments > 0 ? totalAdjustments : 0)).toLocaleString()}</strong></td>
            </tr>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '32px 0 12px 0', color: '#666' }}>DEDUCTIONS</td>
              <td style={{ textAlign: 'right', padding: '32px 0 12px 0' }}></td>
              <td style={{ textAlign: 'right', padding: '32px 0 12px 0' }}></td>
            </tr>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '12px 0' }}>Advance Salary Deductions</td>
              <td style={{ textAlign: 'right', padding: '12px 0' }}>-</td>
              <td style={{ textAlign: 'right', padding: '12px 0', color: '#d32f2f' }}>- {totalAdvances.toLocaleString()}</td>
            </tr>
            {totalAdjustments < 0 && (
              <tr style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px 0' }}>Manual Fine / Deduction</td>
                <td style={{ textAlign: 'right', padding: '12px 0' }}>-</td>
                <td style={{ textAlign: 'right', padding: '12px 0', color: '#d32f2f' }}>{totalAdjustments.toLocaleString()}</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr style={{ backgroundColor: '#333', color: '#fff' }}>
              <td style={{ padding: '16px', fontWeight: 800, fontSize: '1.1rem' }}>NET PAYABLE AMOUNT</td>
              <td style={{ textAlign: 'right', padding: '16px' }}></td>
              <td style={{ textAlign: 'right', padding: '16px', fontWeight: 800, fontSize: '1.1rem' }}>INR {netPayout.toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>

        {/* Signatures */}
        <div style={{ marginTop: '64px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #333', height: '40px', marginBottom: '8px' }}></div>
            <p style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>Employee Signature</p>
            <p style={{ fontSize: '0.75rem', color: '#666', margin: 0 }}>(Acknowledgment of Receipt)</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #333', height: '40px', marginBottom: '8px' }}></div>
            <p style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>Authorized Signatory</p>
            <p style={{ fontSize: '0.75rem', color: '#666', margin: 0 }}>Mothilal Fabrication & Erection Works</p>
          </div>
        </div>

        <div style={{ marginTop: '48px', textAlign: 'center', fontSize: '0.7rem', color: '#999', borderTop: '1px solid #eee', paddingTop: '16px' }}>
          This is a computer-generated payslip and does not require a physical stamp unless requested.
        </div>
      </div>
    </div>
  )
}

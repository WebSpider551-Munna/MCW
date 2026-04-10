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
  paymentMode: string | null
  upiId: string | null
  bankName: string | null
  accountNumber: string | null
  ifscCode: string | null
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
    <div className="payslip-paper-wrapper" style={{ margin: 0, padding: 0 }}>
      <div className="panel payslip-paper" style={{ 
        padding: '24px 40px', 
        maxWidth: '800px', 
        margin: '0 auto', 
        border: '1px solid #ddd', 
        color: '#000', 
        backgroundColor: '#fff',
        boxShadow: '0 4px 24px rgba(0,0,0,0.05)',
        position: 'relative'
      }}>
        {/* Letterhead */}
        <div style={{ textAlign: 'center', borderBottom: '2px solid #333', paddingBottom: '20px', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 4px 0' }}>M/s MOTHILAL FABRICATION & ERECTION WORKS</h1>
          <p style={{ fontSize: '0.95rem', fontWeight: 500, margin: '2px 0' }}>Mechanical Contract Works, All types of Industrial Fabrication & Erection Works</p>
          <p style={{ fontSize: '0.85rem', margin: '2px 0' }}>Email: mothilal.d@gmail.com | Contact: +91-9908334382, 9553625011</p>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ 
            fontSize: '1.6rem', 
            fontWeight: 800, 
            margin: '0 0 10px 0', 
            letterSpacing: '0.5px',
            fontFamily: "'Playfair Display', 'Georgia', serif",
            color: '#111'
          }}>Salary Payslip</h2>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', borderTop: '1px solid #eee', paddingTop: '8px' }}>
            <p style={{ margin: '0', fontSize: '1rem', fontWeight: 600 }}>Period: {monthName}</p>
            <p style={{ margin: '0', fontSize: '0.85rem', color: '#444' }}>Issue Date: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Worker Info Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '16px', backgroundColor: '#fdfdfd', padding: '16px', borderRadius: '4px', marginBottom: '24px', border: '1px solid #eee' }}>
          <div style={{ textAlign: 'left' }}>
            <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#666', textTransform: 'uppercase' }}>Employee Details</p>
            <p style={{ margin: '0 0 2px 0', fontSize: '1.1rem', fontWeight: 700 }}>{worker.name}</p>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#444' }}>{worker.role || 'Laborer'}</p>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#666' }}>Aadhaar: {worker.aadhaarNumber || '---'}</p>
          </div>
          <div style={{ textAlign: 'center', borderLeft: '1px solid #eee', borderRight: '1px solid #eee' }}>
            <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#666', textTransform: 'uppercase' }}>Contract Rate</p>
            <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>₹{worker.dailyWage?.toLocaleString() || 0}</p>
            <p style={{ margin: 0, fontSize: '0.85rem' }}>Per Working Day</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: '#666', textTransform: 'uppercase' }}>Payment Mode</p>
            <p style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
              {worker.paymentMode === 'UPI' ? 'UPI Transfer' : 
               worker.paymentMode === 'BANK_TRANSFER' ? 'Bank Account' : 
               worker.paymentMode === 'CASH' ? 'Cash Payment' : 'Not Specified'}
            </p>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', fontWeight: 500, color: '#333' }}>
              {worker.paymentMode === 'UPI' ? `UPI ID: ${worker.upiId || 'N/A'}` :
               worker.paymentMode === 'BANK_TRANSFER' ? `A/c: ${worker.accountNumber || '---'} | IFSC: ${worker.ifscCode || '---'}` :
               worker.paymentMode === 'CASH' ? 'Issued by: Hand' : 'Full & Final Settlement'}
            </p>
          </div>
        </div>

        {/* Financial Breakdown Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #333' }}>
              <th style={{ textAlign: 'left', padding: '10px 0' }}>Description</th>
              <th style={{ textAlign: 'right', padding: '10px 0' }}>Value / Days</th>
              <th style={{ textAlign: 'right', padding: '10px 0' }}>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '10px 0' }}>Basic Salary (Based on Attendance)</td>
              <td style={{ textAlign: 'right', padding: '10px 0' }}>{effectiveDays} Days</td>
              <td style={{ textAlign: 'right', padding: '10px 0' }}>{grossEarnings.toLocaleString()}</td>
            </tr>
            {totalAdjustments !== 0 && (
              <tr style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px 0' }}>Total Manual Adjustments</td>
                <td style={{ textAlign: 'right', padding: '10px 0' }}>-</td>
                <td style={{ textAlign: 'right', padding: '10px 0', color: totalAdjustments < 0 ? '#d32f2f' : '#2e7d32' }}>
                  {totalAdjustments > 0 ? '+' : ''}{totalAdjustments.toLocaleString()}
                </td>
              </tr>
            )}
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '10px 0' }}><strong>Gross Earnings</strong></td>
              <td style={{ textAlign: 'right', padding: '10px 0' }}>-</td>
              <td style={{ textAlign: 'right', padding: '10px 0' }}><strong>{(grossEarnings + (totalAdjustments > 0 ? totalAdjustments : 0)).toLocaleString()}</strong></td>
            </tr>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '24px 0 10px 0', color: '#666' }}>DEDUCTIONS</td>
              <td style={{ textAlign: 'right', padding: '24px 0 10px 0' }}></td>
              <td style={{ textAlign: 'right', padding: '24px 0 10px 0' }}></td>
            </tr>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '10px 0' }}>Advance Salary Deductions</td>
              <td style={{ textAlign: 'right', padding: '10px 0' }}>-</td>
              <td style={{ textAlign: 'right', padding: '10px 0', color: '#d32f2f' }}>- {totalAdvances.toLocaleString()}</td>
            </tr>
            {totalAdjustments < 0 && (
              <tr style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px 0' }}>Manual Fine / Deduction</td>
                <td style={{ textAlign: 'right', padding: '10px 0' }}>-</td>
                <td style={{ textAlign: 'right', padding: '10px 0', color: '#d32f2f' }}>{totalAdjustments.toLocaleString()}</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr style={{ backgroundColor: '#333', color: '#fff' }}>
              <td style={{ padding: '12px', fontWeight: 800, fontSize: '1rem' }}>NET PAYABLE AMOUNT</td>
              <td style={{ textAlign: 'right', padding: '12px' }}></td>
              <td style={{ textAlign: 'right', padding: '12px', fontWeight: 800, fontSize: '1rem' }}>₹{netPayout.toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>

        {/* Signatures (Print Only) */}
        <div className="print-only">
          <div style={{ marginTop: '40px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ height: '32px', marginBottom: '8px' }}></div>
              <p style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>Employee Signature</p>
              <p style={{ fontSize: '0.75rem', color: '#666', margin: 0 }}>(Acknowledgment of Receipt)</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ height: '32px', marginBottom: '8px' }}></div>
              <p style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>Authorized Signatory</p>
              <p style={{ fontSize: '0.75rem', color: '#666', margin: 0 }}>M/s MOTHILAL FABRICATION & ERECTION WORKS</p>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '0.7rem', color: '#999', borderTop: '1px solid #eee', paddingTop: '12px' }}>
          This is a computer-generated payslip and does not require a physical stamp unless requested.
        </div>
      </div>
    </div>
  )
}

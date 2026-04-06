'use client'

import React, { useState } from 'react'
import { updateWorkerPaymentDetails } from '../app/actions/workers'

export default function WorkerKycManager({ worker }: { worker: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [paymentMode, setPaymentMode] = useState(worker.paymentMode || '')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    await updateWorkerPaymentDetails(worker.id, formData)
    setLoading(false)
    setIsEditing(false)
  }

  // Determine if there is any existing KYC data to show
  const hasData = worker.paymentMode || worker.aadhaarNumber

  if (!isEditing && hasData) {
    return (
      <div style={{ paddingTop: '24px', borderTop: '1px solid var(--panel-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0 }}>Payment & KYC Details</h3>
          <button onClick={() => setIsEditing(true)} className="btn" style={{ fontSize: '0.75rem', padding: '4px 12px' }}>
            Edit Details
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Payment Mode</span>
            <span style={{ fontWeight: 500 }}>{worker.paymentMode === 'BANK_TRANSFER' ? 'Bank Account' : worker.paymentMode}</span>
          </div>

          {worker.paymentMode === 'UPI' && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>UPI ID</span>
              <span style={{ fontWeight: 500 }}>{worker.upiId}</span>
            </div>
          )}

          {worker.paymentMode === 'BANK_TRANSFER' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Bank Name</span>
                <span style={{ fontWeight: 500 }}>{worker.bankName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Account Number</span>
                <span style={{ fontWeight: 500 }}>{worker.accountNumber}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>IFSC Code</span>
                <span style={{ fontWeight: 500 }}>{worker.ifscCode}</span>
              </div>
            </>
          )}

          {worker.aadhaarNumber && (
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed var(--panel-border)', paddingTop: '12px', marginTop: '4px' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Aadhaar (KYC)</span>
              <span style={{ fontWeight: 500 }}>{worker.aadhaarNumber}</span>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Edit Mode or No Data Yet
  return (
    <div style={{ paddingTop: '24px', borderTop: '1px solid var(--panel-border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ margin: 0 }}>{hasData ? 'Edit KYC Details' : 'Payment & KYC Details'}</h3>
        {hasData && (
          <button type="button" onClick={() => setIsEditing(false)} className="btn" style={{ fontSize: '0.75rem', padding: '4px 12px', background: 'transparent' }}>
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.875rem' }}>Payment Mode</label>
          <select 
            name="paymentMode" 
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value)}
            style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }}
          >
            <option value="">Select Mode...</option>
            <option value="UPI">UPI Transfer</option>
            <option value="BANK_TRANSFER">Bank Account (NEFT/IMPS)</option>
            <option value="CASH">Cash</option>
          </select>
        </div>

        {(paymentMode === 'UPI' || !paymentMode) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.875rem' }}>UPI ID</label>
            <input name="upiId" type="text" defaultValue={worker.upiId || ''} placeholder="e.g. 9876543210@ybl" style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
          </div>
        )}

        {(paymentMode === 'BANK_TRANSFER' || !paymentMode) && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>Bank Name</label>
              <input name="bankName" type="text" defaultValue={worker.bankName || ''} placeholder="e.g. HDFC Bank" style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>Account Number</label>
              <input name="accountNumber" type="text" defaultValue={worker.accountNumber || ''} placeholder="Account No." style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>IFSC Code</label>
              <input name="ifscCode" type="text" defaultValue={worker.ifscCode || ''} placeholder="IFSC Code" style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
            </div>
          </>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.875rem' }}>Aadhaar Number (KYC)</label>
          <input name="aadhaarNumber" type="text" defaultValue={worker.aadhaarNumber || ''} placeholder="12-digit Aadhaar" style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading} style={{ justifyContent: 'center', marginTop: '8px' }}>
          {loading ? 'Saving...' : 'Save Details'}
        </button>
      </form>
    </div>
  )
}

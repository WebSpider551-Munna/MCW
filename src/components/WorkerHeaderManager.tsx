'use client'

import { useState } from 'react'
import { updateWorkerBasicInfo, archiveWorker } from '../app/actions/workers'

export default function WorkerHeaderManager({ worker }: { worker: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    await updateWorkerBasicInfo(worker.id, formData)
    setLoading(false)
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className="panel" style={{ marginBottom: '24px', border: '1px solid var(--accent-color)' }}>
        <h3 style={{ marginBottom: '16px' }}>Edit Worker Information</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>Full Name</label>
              <input name="name" type="text" defaultValue={worker.name} required style={{ padding: '10px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>Role / Trade</label>
              <input name="role" type="text" defaultValue={worker.role || ''} required style={{ padding: '10px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>Phone Number</label>
              <input name="phone" type="text" defaultValue={worker.phone || ''} style={{ padding: '10px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>Daily Wage (INR)</label>
              <input name="dailyWage" type="number" step="1" defaultValue={worker.dailyWage} required style={{ padding: '10px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
            <button type="button" className="btn" onClick={() => setIsEditing(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="panel-header" style={{ marginBottom: '32px' }}>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--panel-bg), var(--panel-border))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
          {worker.name.charAt(0)}
        </div>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
            {worker.name} 
            {worker.status === 'INACTIVE' && (
              <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--danger)', border: '1px solid currentColor', padding: '4px 12px', borderRadius: '4px', verticalAlign: 'middle', marginLeft: '12px' }}>
                INACTIVE 
                {worker.inactivatedAt && ` (Inactivated on: ${new Date(worker.inactivatedAt).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\//g, '-')})`}
              </span>
            )}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Role: {worker.role || 'Unassigned'} | Phone: {worker.phone || 'N/A'} | Daily Wage: INR {worker.dailyWage.toLocaleString()}
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <a href="/workers" className="btn no-print">← Back</a>
        <a href={`/workers/${worker.id}/payslip`} className="btn btn-primary no-print" style={{ color: 'white' }}>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ marginRight: '4px' }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Payslip
        </a>
        <button onClick={() => setIsEditing(true)} className="btn no-print">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ marginRight: '4px' }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit
        </button>
        {worker.status === 'ACTIVE' && (
          <button 
            className="btn no-print" 
            style={{ backgroundColor: 'var(--danger)', color: 'white' }}
            onClick={async () => {
              if (confirm('Are you sure you want to Archive this worker? historical data will be preserved but they will be removed from active lists.')) {
                await archiveWorker(worker.id)
              }
            }}
          >
            Archive Worker
          </button>
        )}
      </div>
    </div>
  )
}

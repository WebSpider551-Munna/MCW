'use client'

import { useState } from 'react'
import { createWorker } from '../app/actions/workers'

export default function AddWorkerButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    await createWorker(formData)
    setLoading(false)
    setIsOpen(false)
  }

  return (
    <>
      <button className="btn btn-primary" onClick={() => setIsOpen(true)}>
        + Add New Worker
      </button>

      {isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="panel" style={{ width: '100%', maxWidth: '500px' }}>
            <h2 style={{ marginBottom: '16px' }}>Add New Labor / Staff</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.875rem' }}>Full Name</label>
                <input name="name" type="text" required autoFocus style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                  <label style={{ fontSize: '0.875rem' }}>Role/Trade</label>
                  <input name="role" type="text" placeholder="e.g. Fitter, Welder" required style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                  <label style={{ fontSize: '0.875rem' }}>Daily Wage (INR)</label>
                  <input name="dailyWage" type="number" step="1" required style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.875rem' }}>Phone Number</label>
                <input name="phone" type="text" style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" className="btn" onClick={() => setIsOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Worker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

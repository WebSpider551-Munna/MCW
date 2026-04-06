'use client'

import { useState } from 'react'
import { createProject } from '../app/actions/projects'

export default function AddProjectButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    await createProject(formData)
    setLoading(false)
    setIsOpen(false)
  }

  return (
    <>
      <button className="btn btn-primary" onClick={() => setIsOpen(true)}>
        + New Work Order
      </button>

      {isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="panel" style={{ width: '100%', maxWidth: '500px' }}>
            <h2 style={{ marginBottom: '16px' }}>Start New Project</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.875rem' }}>Client Name</label>
                <input name="clientName" type="text" placeholder="e.g. Acme Corp" required style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.875rem' }}>Project Name / Title</label>
                <input name="name" type="text" placeholder="e.g. Demolition of Unit 3" required autoFocus style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                  <label style={{ fontSize: '0.875rem' }}>Unit Type</label>
                  <input name="unit" type="text" defaultValue="MT" required style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                  <label style={{ fontSize: '0.875rem' }}>Rate per Unit (INR)</label>
                  <input name="ratePerUnit" type="number" step="0.01" required style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" className="btn" onClick={() => setIsOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Launch Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

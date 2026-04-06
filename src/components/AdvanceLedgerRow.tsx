'use client'

import { useState } from 'react'
import { updateWorkerAdvance } from '../app/actions/advances'

export default function AdvanceLedgerRow({ workerId, adv }: { workerId: string, adv: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)

  // Format date for the input field: YYYY-MM-DD
  const defaultDate = new Date(adv.date).toISOString().split('T')[0]

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const amount = parseFloat(formData.get('amount') as string)
    const description = formData.get('description') as string
    const date = formData.get('date') as string

    await updateWorkerAdvance(workerId, adv.id, amount, description, date)
    setLoading(false)
    setIsEditing(false)
  }

  if (isEditing) {
    const formId = `edit-adv-${adv.id}`
    return (
      <tr style={{ backgroundColor: 'rgba(255,152,0,0.05)' }}>
        <td>
          <input
            name="date"
            form={formId}
            type="date"
            defaultValue={defaultDate}
            required
            style={{ width: '100%', padding: '8px', background: 'var(--bg-color)', border: '1px solid var(--accent-color)', color: 'white', borderRadius: '4px', fontSize: '0.85rem' }}
          />
        </td>
        <td>
          <input
            name="amount"
            form={formId}
            type="number"
            defaultValue={adv.amount}
            required
            style={{ width: '100%', padding: '8px', background: 'var(--bg-color)', border: '1px solid var(--accent-color)', color: 'white', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}
          />
        </td>
        <td>
          <input
            name="description"
            form={formId}
            type="text"
            defaultValue={adv.description || ''}
            required
            style={{ width: '100%', padding: '8px', background: 'var(--bg-color)', border: '1px solid var(--accent-color)', color: 'white', borderRadius: '4px', fontSize: '0.85rem' }}
          />
        </td>
        <td style={{ textAlign: 'right' }}>
          <form id={formId} onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
              {loading ? '...' : 'Save'}
            </button>
            <button type="button" className="btn" onClick={() => setIsEditing(false)} style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
              Cancel
            </button>
          </form>
        </td>
      </tr>
    )
  }

  return (
    <tr key={adv.id}>
      <td>{new Date(adv.date).toLocaleDateString()}</td>
      <td style={{ fontWeight: 'bold', color: 'var(--warning)' }}>INR {adv.amount.toLocaleString()}</td>
      <td style={{ color: 'var(--text-secondary)' }}>{adv.description}</td>
      <td style={{ textAlign: 'right' }}>
        <button
          onClick={() => setIsEditing(true)}
          className="btn no-print"
          title="Edit Entry"
          style={{
            padding: '6px',
            background: 'transparent',
            border: '1px solid var(--panel-border)',
            color: 'var(--text-secondary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
      </td>
    </tr>
  )
}

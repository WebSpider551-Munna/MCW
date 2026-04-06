'use client'

import React, { useState } from 'react'
import { changePassword } from '../app/actions/auth'

export default function ChangePasswordForm() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ text: '', type: '' })

    const formData = new FormData(e.currentTarget)
    const oldPass = formData.get('oldPassword') as string
    const newPass = formData.get('newPassword') as string
    const confirmPass = formData.get('confirmPassword') as string

    if (newPass !== confirmPass) {
      setMessage({ text: 'New passwords do not match.', type: 'error' })
      setLoading(false)
      return
    }

    const res = await changePassword(oldPass, newPass)
    
    if (res?.error) {
      setMessage({ text: res.error, type: 'error' })
    } else {
      setMessage({ text: 'Password updated successfully!', type: 'success' })
      e.currentTarget.reset()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Current Password</label>
        <input 
          name="oldPassword" 
          type="password" 
          required 
          style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} 
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>New Password</label>
        <input 
          name="newPassword" 
          type="password" 
          required 
          style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} 
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Confirm New Password</label>
        <input 
          name="confirmPassword" 
          type="password" 
          required 
          style={{ padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '6px' }} 
        />
      </div>

      {message.text && (
        <p style={{ 
          fontSize: '0.875rem', 
          color: message.type === 'error' ? 'var(--danger)' : 'var(--success)',
          marginTop: '8px'
        }}>
          {message.text}
        </p>
      )}

      <button type="submit" disabled={loading} className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '8px' }}>
        {loading ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  )
}

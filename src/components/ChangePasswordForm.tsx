'use client'

import React, { useState } from 'react'
import { changePassword } from '../app/actions/auth'

interface User {
  id: string
  username: string
  role: string
}

export default function ChangePasswordForm({ users = [] }: { users?: User[] }) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget // Capture form element to avoid event pooling/null issues
    
    setLoading(true)
    setMessage({ text: '', type: '' })

    const formData = new FormData(form)
    const targetUserId = formData.get('userId') as string
    const newPass = formData.get('newPassword') as string
    const confirmPass = formData.get('confirmPassword') as string

    if (!targetUserId) {
      setMessage({ text: 'Please select a user.', type: 'error' })
      setLoading(false)
      return
    }

    if (newPass !== confirmPass) {
      setMessage({ text: 'New passwords do not match.', type: 'error' })
      setLoading(false)
      return
    }

    if (newPass.length < 6) {
      setMessage({ text: 'Password must be at least 6 characters.', type: 'error' })
      setLoading(false)
      return
    }

    const res = await changePassword(newPass, targetUserId)
    
    if (res?.error) {
      setMessage({ text: res.error, type: 'error' })
    } else {
      setMessage({ text: 'Password updated successfully!', type: 'success' })
      form.reset()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Select User</label>
        <select 
          name="userId" 
          required 
          className="input"
          style={{ appearance: 'auto' }}
        >
          <option value="">-- Choose User --</option>
          {users.map(user => (
            <option key={user.id} value={user.id}>
              {user.username} ({user.role === 'ADMIN' ? 'Admin' : 'Supervisor'})
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>New Password</label>
        <input 
          name="newPassword" 
          type="password" 
          required 
          className="input"
          placeholder="Enter new password"
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Confirm New Password</label>
        <input 
          name="confirmPassword" 
          type="password" 
          required 
          className="input"
          placeholder="Repeat new password"
        />
      </div>

      {message.text && (
        <div style={{ 
          fontSize: '0.875rem', 
          color: message.type === 'error' ? 'var(--danger)' : 'var(--success)',
          padding: '8px 12px',
          borderRadius: '6px',
          backgroundColor: message.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          border: `1px solid ${message.type === 'error' ? 'var(--danger-dim)' : 'var(--success-dim)'}`,
          marginTop: '8px'
        }}>
          {message.text}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '8px' }}>
        {loading ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  )
}

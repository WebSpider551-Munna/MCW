'use client'

import React, { useState, useEffect } from 'react'
import { login, seedAdmin } from '../actions/auth'

/**
 * Premium Industrial-Themed Login Page
 * Background: Dark Charcoal
 * Accent: Deep Indigo / Construction Orange
 */
export default function LoginPage() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSeed, setShowSeed] = useState(false)

  // One-time seed helper for new setup
  const handleSeed = async () => {
    const res = await seedAdmin()
    alert(res.message)
    setShowSeed(false)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const res = await login(formData)
    
    if (res?.error) {
      setError(res.error)
      setLoading(false)
    }
  }

  return (
    <div className="login-container" style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      background: 'var(--bg-color)',
      padding: '24px'
    }}>
      <div className="login-card panel" style={{ 
        width: '100%', 
        maxWidth: '420px', 
        padding: '48px 40px', 
        textAlign: 'center',
        border: '1px solid var(--panel-border)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div className="brand-logo" style={{ 
          width: '64px', 
          height: '64px', 
          margin: '0 auto 32px', 
          background: 'var(--accent-color)', 
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 800,
          fontSize: '1.5rem',
          transform: 'rotate(-5deg)'
        }}>
          MCW
        </div>

        <h1 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>Operational Access</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '40px' }}>Mothilal Fabrication & Erection Works</p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Username</label>
            <input 
              name="username" 
              type="text" 
              required 
              placeholder="e.g. admin"
              style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'rgba(255, 255, 255, 0.03)', 
                border: '1px solid var(--panel-border)', 
                color: 'white', 
                borderRadius: '8px' 
              }} 
            />
          </div>

          <div style={{ marginBottom: '32px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Password</label>
            <input 
              name="password" 
              type="password" 
              required 
              style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'rgba(255, 255, 255, 0.03)', 
                border: '1px solid var(--panel-border)', 
                color: 'white', 
                borderRadius: '8px' 
              }} 
            />
          </div>

          {error && <p style={{ color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '24px', textAlign: 'center' }}>{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="btn btn-primary" 
            style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '1rem' }}
          >
            {loading ? 'Authenticating...' : 'Sign In to Management'}
          </button>
        </form>

        <div style={{ marginTop: '48px', paddingTop: '32px', borderTop: '1px solid var(--panel-border)' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            System ID: 002-FAB-PRO
            <br />
            &copy; 2026 MCW Industrial Solutions
          </p>
          
          {/* Hidden/Developer Help */}
          <div style={{ marginTop: '16px' }}>
            <button 
              onClick={() => setShowSeed(prev => !prev)}
              style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.05)', cursor: 'default', fontSize: '0.6rem' }}
            >
              Setup Options
            </button>
            {showSeed && (
              <div style={{ marginTop: '8px' }}>
                <button onClick={handleSeed} className="btn" style={{ fontSize: '0.7rem', padding: '4px 8px' }}>Initialize Admin User</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import React, { useState } from 'react'
import { login, seedAdmin } from '../actions/auth'

export default function LoginPage() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSeed, setShowSeed] = useState(false)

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
    <>
      {/* Animated background */}
      <div className="login-bg" />

      <div className="login-container">
        <div className="login-card">
          {/* Logo */}
          <div className="login-logo">MCW</div>

          {/* Heading */}
          <h1 className="login-title">welcome</h1>
          <p className="login-subtitle">
            Mothilal Fabrication &amp; Erection Works
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
            {/* Username */}
            <div className="login-input-group">
              <label className="label" htmlFor="login-username">Username</label>
              <div className="login-input-wrapper">
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  required
                  placeholder="e.g. admin"
                  autoComplete="username"
                  className="login-input"
                />
                <svg className="login-input-icon" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>

            {/* Password */}
            <div className="login-input-group">
              <label className="label" htmlFor="login-password">Password</label>
              <div className="login-input-wrapper">
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="login-input"
                />
                <svg className="login-input-icon" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="login-error" role="alert">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="login-btn"
            >
              {loading ? (
                <>
                  <span className="spinner-small" style={{ display: 'inline-block', marginRight: '8px', verticalAlign: 'middle' }} />
                  Authenticating…
                </>
              ) : (
                'Sign In to Management'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="login-footer">
            <div>System ID: 002-FAB-PRO</div>
            <div>&copy; 2026 MCW Industrial Solutions</div>

            {/* Hidden dev helper */}
            <div style={{ marginTop: '12px' }}>
              <button
                onClick={() => setShowSeed(prev => !prev)}
                style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.04)', cursor: 'default', fontSize: '0.6rem' }}
              >
                Setup Options
              </button>
              {showSeed && (
                <div style={{ marginTop: '8px' }}>
                  <button onClick={handleSeed} className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 10px' }}>
                    Initialize Admin User
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

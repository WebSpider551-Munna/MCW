'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { logout } from '../app/actions/auth';

export default function AppWrapper({
  sidebar,
  children,
  username
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  username?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const pathname = usePathname();

  // Close sidebar and user menu on route change
  useEffect(() => {
    setIsOpen(false);
    setIsUserMenuOpen(false);
  }, [pathname]);

  const capitalizedUsername = username 
    ? username.charAt(0).toUpperCase() + username.slice(1) 
    : 'Admin';

  return (
    <div className="app-container">
      {/* Mobile Overlay */}
      <div
        className={`mobile-overlay ${isOpen ? 'visible' : ''}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar Drawer */}
      <div className={`sidebar-wrapper ${isOpen ? 'sidebar-mobile-open' : ''}`}>
        {sidebar}
      </div>

      {/* Main Content */}
      <main className="main-area">
        {/* Top Bar */}
        <header className="top-bar">
          {/* Left: Mobile toggle */}
          <div className="topbar-left">
            <button
              id="mobile-nav-toggle"
              className="mobile-nav-toggle"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle navigation"
            >
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={isOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
                />
              </svg>
            </button>
          </div>

          {/* Center: Brand */}
          <div className="topbar-center">
            <div className="brand-title">
              Mothilal Fabrication &amp; Erection Works
            </div>
            <div className="brand-subtitle desktop-only">
              Mechanical Contractual Works
            </div>
          </div>

          {/* Right: User */}
          <div className="topbar-right" style={{ position: 'relative' }}>
            <span className="user-name desktop-only">{capitalizedUsername}</span>
            <div 
              className="avatar" 
              title={capitalizedUsername}
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              style={{ cursor: 'pointer' }}
            >
              {capitalizedUsername[0]}
            </div>

            {/* User Dropdown Popup */}
            {isUserMenuOpen && (
              <>
                <div 
                  style={{ position: 'fixed', inset: 0, zIndex: 90 }} 
                  onClick={() => setIsUserMenuOpen(false)}
                />
                <div className="panel" style={{
                  position: 'absolute',
                  top: '120%',
                  right: 0,
                  width: '180px',
                  padding: '8px',
                  zIndex: 100,
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
                  border: '1px solid var(--border-color)',
                  animation: 'fade-in 0.2s ease-out'
                }}>
                  <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-dim)', marginBottom: '4px' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Signed in as</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{capitalizedUsername}</div>
                  </div>
                  <form action={logout}>
                    <button 
                      type="submit" 
                      className="nav-link nav-danger" 
                      style={{ 
                        width: '100%', 
                        textAlign: 'left', 
                        padding: '10px 12px',
                        fontSize: '0.875rem'
                      }}
                    >
                      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign Out
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Page Content */}
        <div className="content-area">
          {children}
        </div>
      </main>
    </div>
  );
}

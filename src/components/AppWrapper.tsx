'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function AppWrapper({ 
  sidebar, 
  children 
}: { 
  sidebar: React.ReactNode, 
  children: React.ReactNode 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Close sidebar on navigation
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <div className={`app-container ${isOpen ? 'sidebar-mobile-open-container' : ''}`}>
      <div className={`mobile-overlay ${isOpen ? 'visible' : ''}`} onClick={() => setIsOpen(false)}></div>
      
      <div className={`sidebar-wrapper ${isOpen ? 'sidebar-mobile-open' : ''}`}>
        {sidebar}
      </div>
      
      <main className="main-area">
        <header className="top-bar">
          <button 
            className="mobile-nav-toggle"
            onClick={() => setIsOpen(!isOpen)}
          >
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
          
          <div style={{ flex: 1 }} className="desktop-spacer"></div>
          
          <div style={{ textAlign: 'center', flex: 3, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h1 style={{ margin: 0, fontSize: 'clamp(0.9rem, 2vw, 1.5rem)', lineHeight: '1.2', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--accent-color)' }}>
              MOTHILAL FABRICATION & ERECTION WORKS
            </h1>
            <h4 style={{ margin: '4px 0 0 0', fontSize: 'clamp(0.7rem, 1vw, 0.85rem)', fontWeight: 500, color: 'var(--text-secondary)', letterSpacing: '2px', textTransform: 'uppercase' }} className="branding-subtitle">
              ( Mechanical Contractual Works )
            </h4>
          </div>

          <div className="user-profile" style={{ flex: 1, justifyContent: 'flex-end' }}>
            <span className="text-sm font-medium desktop-only">Munna Admin</span>
            <div className="avatar">M</div>
          </div>
        </header>
        
        <div className="content-area">
          {children}
        </div>
      </main>
    </div>
  );
}

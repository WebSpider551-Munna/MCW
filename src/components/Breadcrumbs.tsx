'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function BreadcrumbsContent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const source = searchParams.get('source')

  if (pathname === '/') return null

  const paths = pathname.split('/').filter(x => x)
  
  let breadcrumbs = paths.map((path, index) => {
    const href = '/' + paths.slice(0, index + 1).join('/')
    // Show 'Profile' for long cuid-style IDs
    const name =
      path.charAt(0) === 'c' && path.length > 20
        ? 'Profile'
        : path.charAt(0).toUpperCase() + path.slice(1)
    return { name, href }
  })

  // Override breadcrumbs for payslip if coming from payroll
  if (source === 'payroll' && paths.includes('payslip')) {
    breadcrumbs = [
      { name: 'Payroll', href: '/payroll' },
      { name: 'Payslip', href: pathname }
    ]
  }

  return (
    <nav className="breadcrumbs no-print" aria-label="breadcrumb">
      <Link href="/">
        <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </Link>

      {breadcrumbs.map((crumb, i) => (
        <span key={crumb.href} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className="breadcrumbs-sep">›</span>
          {i === breadcrumbs.length - 1 ? (
            <span className="breadcrumbs-current">{crumb.name}</span>
          ) : (
            <Link href={crumb.href}>{crumb.name}</Link>
          )}
        </span>
      ))}
    </nav>
  )
}

export default function Breadcrumbs() {
  return (
    <Suspense fallback={null}>
      <BreadcrumbsContent />
    </Suspense>
  )
}

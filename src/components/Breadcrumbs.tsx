'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Breadcrumbs() {
  const pathname = usePathname()

  if (pathname === '/') return null

  const paths = pathname.split('/').filter(x => x)
  const breadcrumbs = paths.map((path, index) => {
    const href = '/' + paths.slice(0, index + 1).join('/')
    // Show 'Profile' for long cuid-style IDs
    const name =
      path.charAt(0) === 'c' && path.length > 20
        ? 'Profile'
        : path.charAt(0).toUpperCase() + path.slice(1)
    return { name, href }
  })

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

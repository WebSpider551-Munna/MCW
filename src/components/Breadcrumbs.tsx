'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Breadcrumbs() {
  const pathname = usePathname()
  
  if (pathname === '/') return null

  const paths = pathname.split('/').filter(x => x)
  const breadcrumbs = paths.map((path, index) => {
    const href = '/' + paths.slice(0, index + 1).join('/')
    const name = path.charAt(0) === 'c' && path.length > 20 ? 'Profile' : path.charAt(0).toUpperCase() + path.slice(1)
    
    return { name, href }
  })

  return (
    <nav style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', opacity: 0.6 }}>
      <Link href="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Home</Link>
      {breadcrumbs.map((crumb, i) => (
        <span key={crumb.href} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>/</span>
          {i === breadcrumbs.length - 1 ? (
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{crumb.name}</span>
          ) : (
            <Link href={crumb.href} style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>{crumb.name}</Link>
          )}
        </span>
      ))}
    </nav>
  )
}

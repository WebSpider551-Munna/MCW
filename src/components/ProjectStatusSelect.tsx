'use client'

import { useTransition } from 'react'
import { updateProjectStatus } from '../app/actions/projects'

export default function ProjectStatusSelect({ projectId, status }: { projectId: string, status: string }) {
  const [isPending, startTransition] = useTransition()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value
    startTransition(async () => {
      await updateProjectStatus(projectId, newStatus)
    })
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <select 
        value={status} 
        onChange={handleChange}
        disabled={isPending}
        style={{
          background: status !== 'ACTIVE' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          color: status !== 'ACTIVE' ? 'var(--warning)' : 'var(--success)',
          border: 'none',
          padding: '4px 12px',
          borderRadius: '999px',
          fontSize: '0.75rem',
          fontWeight: 600,
          cursor: 'pointer',
          appearance: 'none',
          opacity: isPending ? 0.5 : 1,
          transition: 'all 0.2s ease'
        }}
      >
        <option value="ACTIVE">ACTIVE</option>
        <option value="ON_HOLD">ON HOLD</option>
        <option value="COMPLETED">COMPLETED</option>
      </select>
      {isPending && (
        <div style={{ position: 'absolute', right: '-20px', top: '4px' }}>
          <div className="spinner-small" />
        </div>
      )}
    </div>
  )
}

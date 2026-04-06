'use client'

import { useState } from 'react'

export default function WorkerTable({ initialWorkers }: { initialWorkers: any[] }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ACTIVE')

  const filteredWorkers = initialWorkers.filter(worker => {
    const matchesSearch = worker.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         (worker.phone && worker.phone.includes(searchTerm))
    
    const matchesRole = roleFilter === 'ALL' || worker.role === roleFilter
    const matchesStatus = statusFilter === 'ALL' || worker.status === statusFilter

    return matchesSearch && matchesRole && matchesStatus
  })

  // Get unique roles for the filter dropdown
  const roles = Array.from(new Set(initialWorkers.map(w => w.role).filter(Boolean)))

  return (
    <>
      <div className="panel" style={{ marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 2, position: 'relative' }}>
          <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search workers by name or phone..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '12px 12px 12px 40px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '8px' }}
          />
        </div>
        
        <div style={{ flex: 1, display: 'flex', gap: '12px' }}>
          <select 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ flex: 1, padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '8px' }}
          >
            <option value="ALL">All Roles</option>
            {roles.map(role => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>

          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ flex: 1, padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '8px' }}
          >
            <option value="ACTIVE">Active Staff</option>
            <option value="INACTIVE">Archived</option>
            <option value="ALL">Show All Status</option>
          </select>
        </div>
      </div>

      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 className="panel-title" style={{ margin: 0 }}>Worker Directory</h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Showing {filteredWorkers.length} results</span>
        </div>
        
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Daily Wage</th>
                <th>Advances Taken</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredWorkers.length === 0 ? (
                <tr><td colSpan={6} style={{textAlign:'center', padding: '32px'}}>No workers found matching your filters.</td></tr>
              ) : filteredWorkers.map((worker: any) => {
                const totalAdvance = worker.advances.reduce((sum: number, a: any) => sum + a.amount, 0);
                return (
                  <tr key={worker.id}>
                    <td style={{ fontWeight: 500 }}>{worker.name}</td>
                    <td>
                      <span 
                        style={{
                          padding: '4px 12px',
                          background: worker.status === 'INACTIVE' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                          border: worker.status === 'INACTIVE' ? '1px solid var(--danger)' : '1px solid var(--panel-border)',
                          color: worker.status === 'INACTIVE' ? 'var(--danger)' : 'inherit',
                          borderRadius: '6px',
                          fontSize: '0.75rem'
                        }}
                      >
                        {worker.status === 'INACTIVE' ? 'INACTIVE' : (worker.role || 'Unspecified')}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{worker.phone || 'N/A'}</td>
                    <td>INR {worker.dailyWage.toLocaleString()}</td>
                    <td style={{ color: totalAdvance > 0 ? 'var(--warning)' : 'inherit' }}>
                      {totalAdvance > 0 ? `INR ${totalAdvance.toLocaleString()}` : '-'}
                    </td>
                    <td><a href={`/workers/${worker.id}`} style={{color: 'var(--accent-color)', fontWeight: 600}}>View Profile →</a></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

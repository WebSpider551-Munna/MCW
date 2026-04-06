'use client'

import { useState } from 'react'
import ProjectStatusSelect from './ProjectStatusSelect'

export default function ProjectTable({ initialProjects }: { initialProjects: any[] }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ACTIVE')

  const filteredProjects = initialProjects.filter(project => {
    const searchStr = searchTerm.toLowerCase()
    const matchesSearch = project.name.toLowerCase().includes(searchStr) || 
                         project.client.name.toLowerCase().includes(searchStr)
    
    const matchesStatus = statusFilter === 'ALL' || project.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <>
      <div className="panel" style={{ marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search projects or clients..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '12px 12px 12px 40px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '8px' }}
          />
        </div>
        
        <select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ width: '200px', padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--panel-border)', color: 'white', borderRadius: '8px' }}
        >
          <option value="ACTIVE">Active Projects</option>
          <option value="COMPLETED">Completed</option>
          <option value="ON HOLD">On Hold</option>
          <option value="ALL">Show All</option>
        </select>
      </div>

      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 className="panel-title" style={{ margin: 0 }}>Active Contract Outputs</h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Showing {filteredProjects.length} results</span>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Project Contract</th>
              <th>Total Logged (MT)</th>
              <th>Value Earned</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredProjects.length === 0 ? (
              <tr><td colSpan={6} style={{textAlign:'center', padding: '32px'}}>No projects match your search.</td></tr>
            ) : filteredProjects.map((project: any) => {
              const totalMT = project.workLogs.reduce((acc: number, log: any) => acc + log.quantityCompleted, 0)
              const totalValue = totalMT * project.ratePerUnit
              
              return (
                <tr key={project.id}>
                  <td>{project.client.name}</td>
                  <td style={{ fontWeight: 500 }}>{project.name}</td>
                  <td>{totalMT.toLocaleString()} MT</td>
                  <td style={{ color: 'var(--success)' }}>INR {totalValue.toLocaleString()}</td>
                  <td>
                    <ProjectStatusSelect projectId={project.id} status={project.status} />
                  </td>
                  <td>
                    {project.status === 'COMPLETED' ? (
                      <button className="btn" disabled style={{ padding: '6px 12px', opacity: 0.5, cursor: 'not-allowed' }}>
                        Locked
                      </button>
                    ) : (
                      <a href={`/projects/${project.id}`} className="btn btn-primary" style={{ padding: '6px 12px' }}>
                        Log Work
                      </a>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}

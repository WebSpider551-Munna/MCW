'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { submitAttendance } from '../actions/attendance'

type Worker = {
  id: string
  name: string
  role: string | null
}

export default function AttendanceManager({ workers, dayRecords, activeDateStr }: { workers: Worker[], dayRecords: any[], activeDateStr: string }) {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const router = useRouter()
  
  const todayStr = new Date().toISOString().split('T')[0]

  const handleMark = async (workerId: string, status: string) => {
    setLoadingId(workerId)
    await submitAttendance(workerId, status, activeDateStr)
    setLoadingId(null)
  }

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value
    router.push(`/attendance?date=${newDate}`)
  }

  return (
    <div className="panel">
      <div className="panel-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2 className="panel-title">Daily Attendance Logs</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Log daily status for your workforce.</p>
        </div>
        <div>
          <input 
            type="date" 
            value={activeDateStr} 
            max={todayStr}
            onChange={handleDateChange}
            className="input"
            style={{ width: 'auto' }}
          />
        </div>
      </div>
      
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Worker Name</th>
              <th>Role</th>
              <th>Logged Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {workers.map(worker => {
              const record = dayRecords.find(r => r.workerId === worker.id)
              const status = record ? record.status : 'NOT MARKED'
              
              return (
                <tr key={worker.id} id={`row-${worker.id}`}>
                  <td style={{ fontWeight: 500 }}>{worker.name}</td>
                  <td>{worker.role || 'Laborer'}</td>
                  <td>
                    <span className={`badge ${
                      status === 'NOT MARKED' ? 'badge-inactive' :
                      status === 'ABSENT' ? 'badge-inactive' : // or danger
                      status === 'HALF_DAY' ? 'badge-warning' :
                      'badge-active'
                    }`} style={
                      status === 'ABSENT' ? { backgroundColor: 'var(--danger-dim)', color: 'var(--danger)' } : {}
                    }>
                      {status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button 
                        disabled={loadingId === worker.id}
                        onClick={() => handleMark(worker.id, 'PRESENT')}
                        className="btn btn-primary" 
                        style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                        Present
                      </button>
                      <button 
                        disabled={loadingId === worker.id}
                        onClick={() => handleMark(worker.id, 'HALF_DAY')}
                        className="btn btn-secondary" 
                        style={{ padding: '6px 12px', fontSize: '0.75rem', color: 'var(--accent-2)' }}>
                        Half
                      </button>
                      <button 
                        disabled={loadingId === worker.id}
                        onClick={() => handleMark(worker.id, 'ABSENT')}
                        className="btn btn-danger" 
                        style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                        Absent
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}


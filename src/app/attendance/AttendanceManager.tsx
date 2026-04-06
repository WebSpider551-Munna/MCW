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
            style={{ 
              padding: '8px 16px', 
              background: 'var(--bg-color)', 
              color: 'var(--text-primary)', 
              border: '1px solid var(--panel-border)',
              borderRadius: '6px',
              cursor: 'pointer'
            }} 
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
                    <span className={`badge-active`} style={
                      status === 'NOT MARKED' ? { backgroundColor: 'transparent', color: 'var(--text-secondary)' } :
                      status === 'ABSENT' ? { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' } :
                      status === 'HALF_DAY' ? { backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' } :
                      {}
                    }>
                      {status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button 
                        disabled={loadingId === worker.id}
                        onClick={() => handleMark(worker.id, 'PRESENT')}
                        className="btn" 
                        style={{ padding: '6px 12px', fontSize: '0.75rem', backgroundColor: 'var(--success)', color: 'white' }}>
                        Mark Present
                      </button>
                      <button 
                        disabled={loadingId === worker.id}
                        onClick={() => handleMark(worker.id, 'HALF_DAY')}
                        className="btn" 
                        style={{ padding: '6px 12px', fontSize: '0.75rem', backgroundColor: 'var(--warning)', color: 'black' }}>
                        Half
                      </button>
                      <button 
                        disabled={loadingId === worker.id}
                        onClick={() => handleMark(worker.id, 'ABSENT')}
                        className="btn" 
                        style={{ padding: '6px 12px', fontSize: '0.75rem', backgroundColor: 'var(--danger)', color: 'white' }}>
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


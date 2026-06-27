'use client'

import { useState, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { bulkSubmitAttendance } from '../../actions/attendance'

type Worker = {
  id: string
  name: string
  role: string | null
}

type RecordState = {
  [workerId: string]: {
    [day: number]: string // 'PRESENT', 'HALF_DAY', 'ABSENT', 'NOT MARKED'
  }
}

export default function MonthlyGridManager({ workers, monthRecords, month, year, daysInMonth }: { workers: Worker[], monthRecords: any[], month: number, year: number, daysInMonth: number }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  // Initialize state based on loaded records
  const initialState = useMemo(() => {
    const state: RecordState = {}
    workers.forEach(w => {
      state[w.id] = {}
      for (let day = 1; day <= daysInMonth; day++) {
        state[w.id][day] = 'NOT MARKED'
      }
    })
    
    monthRecords.forEach(record => {
      if (state[record.workerId]) {
        // extract the day from the returned ISO date yyyy-MM-dd
        const parts = record.date.split('-')
        const day = parseInt(parts[2], 10)
        state[record.workerId][day] = record.status
      }
    })
    return state
  }, [workers, monthRecords, daysInMonth])

  const [gridState, setGridState] = useState<RecordState>(initialState)
  const [hasChanges, setHasChanges] = useState(false)

  // Sync grid state if the month or year drops downs are changed, causing new initial state
  useEffect(() => {
    setGridState(initialState)
    setHasChanges(false)
  }, [initialState])

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.push(`/attendance/monthly?month=${e.target.value}&year=${year}`)
  }

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.push(`/attendance/monthly?month=${month}&year=${e.target.value}`)
  }

  const cycleStatus = (status: string) => {
    if (status === 'NOT MARKED') return 'PRESENT'
    if (status === 'PRESENT') return 'HALF_DAY'
    if (status === 'HALF_DAY') return 'ABSENT'
    return 'NOT MARKED'
  }

  const handleCellClick = (workerId: string, day: number) => {
    setGridState(prev => {
      const newState = { ...prev }
      newState[workerId] = { ...newState[workerId] }
      newState[workerId][day] = cycleStatus(newState[workerId][day])
      return newState
    })
    setHasChanges(true)
  }

  const getCellDisplay = (status: string) => {
    if (status === 'PRESENT') return { text: 'P', color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)' }
    if (status === 'HALF_DAY') return { text: 'H', color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.1)' }
    if (status === 'ABSENT') return { text: 'A', color: 'var(--danger)', bg: 'rgba(239, 68, 68, 0.1)' }
    return { text: '', color: 'transparent', bg: 'transparent' }
  }

  const handleSave = async () => {
    setLoading(true)
    const changesPayload: { workerId: string, date: string, status: string }[] = []

    // Compile payload of changes compared to original state
    workers.forEach(w => {
      for (let day = 1; day <= daysInMonth; day++) {
        const originalStatus = initialState[w.id]?.[day]
        const currentStatus = gridState[w.id]?.[day]
        
        if (originalStatus !== currentStatus) {
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            changesPayload.push({
               workerId: w.id,
               date: dateStr,
               status: currentStatus
            })
        }
      }
    })

    if (changesPayload.length > 0) {
      await bulkSubmitAttendance(changesPayload)
    }
    
    setHasChanges(false)
    setLoading(false)
  }

  return (
    <div className="panel" style={{ overflow: 'hidden' }}>
      <div className="panel-header" style={{ alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <form style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label className="label">Select Month</label>
            <select value={month} onChange={handleMonthChange} className="input">
              {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label className="label">Select Year</label>
            <select value={year} onChange={handleYearChange} className="input">
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {hasChanges && <span style={{ color: 'var(--warning)', fontWeight: 500, fontSize: '0.875rem' }}>● Unsaved changes</span>}
          <button 
            onClick={handleSave} 
            className="btn btn-primary" 
            disabled={!hasChanges || loading}
            style={{ minWidth: '150px', justifyContent: 'center' }}
          >
            {loading ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>
      </div>
      
      <div style={{ 
        overflowX: 'auto', 
        borderTop: '1px solid var(--border)', 
        margin: '0 -24px -24px -24px',
        padding: '0 24px 24px 24px' 
      }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', padding: '12px 0 4px 0', borderBottom: '1px solid var(--border)' }}>
          Click cells to toggle: <span style={{color: 'var(--success)', fontWeight: 'bold'}}>P (Present)</span> → <span style={{color: 'var(--warning)', fontWeight: 'bold'}}>H (Half)</span> → <span style={{color: 'var(--danger)', fontWeight: 'bold'}}>A (Absent)</span> → Empty
        </div>
        <table className="data-table" style={{ width: 'auto', minWidth: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
          <thead>
            <tr>
              <th style={{ position: 'sticky', left: 0, zIndex: 10, background: 'var(--panel-bg)', minWidth: '150px', borderRight: '1px solid var(--border)' }}>Worker Name</th>
              <th style={{ position: 'sticky', left: '150px', zIndex: 10, background: 'var(--panel-bg)', minWidth: '60px', textAlign: 'center', borderRight: '1px solid var(--border)' }}>Present</th>
              {Array.from({ length: daysInMonth }, (_, i) => (
                <th key={i + 1} style={{ textAlign: 'center', minWidth: '35px', padding: '12px 4px' }}>
                  {i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {workers.map(worker => {
              // Calculate total present days dynamically
              let presentCount = 0
              for (let d = 1; d <= daysInMonth; d++) {
                const s = gridState[worker.id]?.[d]
                if (s === 'PRESENT') presentCount += 1
                if (s === 'HALF_DAY') presentCount += 0.5
              }

              return (
              <tr key={worker.id}>
                <td style={{ position: 'sticky', left: 0, zIndex: 5, background: 'var(--panel-bg)', borderRight: '1px solid var(--border)', fontWeight: 500 }}>
                  <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '130px' }}>
                    {worker.name}
                  </div>
                </td>
                <td style={{ position: 'sticky', left: '150px', zIndex: 5, background: 'var(--panel-bg)', borderRight: '1px solid var(--border)', textAlign: 'center', fontWeight: 'bold', color: presentCount > 0 ? 'var(--success)' : 'inherit' }}>
                  {presentCount}
                </td>
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1
                  const status = gridState[worker.id]?.[day] || 'NOT MARKED'
                  const display = getCellDisplay(status)
                  
                  return (
                    <td 
                      key={day} 
                      onClick={() => handleCellClick(worker.id, day)}
                      style={{ 
                        textAlign: 'center', 
                        cursor: 'pointer', 
                        padding: 0, 
                        borderRight: '1px solid var(--border)',
                        height: '40px'
                      }}
                    >
                      <div style={{ 
                        width: '100%', 
                        height: '100%', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        background: display.bg,
                        color: display.color,
                        fontWeight: 'bold',
                        fontSize: '0.875rem'
                      }}>
                        {display.text}
                      </div>
                    </td>
                  )
                })}
              </tr>
            )})}
            {workers.length === 0 && (
               <tr>
                 <td colSpan={daysInMonth + 1} style={{ textAlign: 'center', padding: '32px' }}>
                   No active workers found.
                 </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

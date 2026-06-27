'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export default function WorkerPaymentFilter({ workers, currentWorkerId, currentMonth, currentYear }: { 
  workers: { id: string, name: string }[], 
  currentWorkerId?: string,
  currentMonth: number,
  currentYear: number
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleChange = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(name, value)
    } else {
      params.delete(name)
    }
    router.push(`/worker-payments?${params.toString()}`)
  }

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]
  const now = new Date()
  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i)

  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      <select 
        name="month" 
        className="input" 
        style={{ padding: '8px' }} 
        value={currentMonth}
        onChange={(e) => handleChange('month', e.target.value)}
      >
        {months.map((m, i) => (
          <option key={m} value={i + 1}>{m}</option>
        ))}
      </select>

      <select 
        name="year" 
        className="input" 
        style={{ padding: '8px' }} 
        value={currentYear}
        onChange={(e) => handleChange('year', e.target.value)}
      >
        {years.map(y => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>

      <select 
        name="workerId" 
        className="input" 
        style={{ width: '180px', padding: '8px' }} 
        value={currentWorkerId || ''}
        onChange={(e) => handleChange('workerId', e.target.value)}
      >
        <option value="">All Workers</option>
        {workers.map(w => (
          <option key={w.id} value={w.id}>{w.name}</option>
        ))}
      </select>
    </div>
  )
}

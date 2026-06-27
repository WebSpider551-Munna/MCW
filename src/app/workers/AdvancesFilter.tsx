'use client'

import { useRouter } from 'next/navigation'

export default function AdvancesFilter({ month, year, months, years }: { month: number, year: number, months: string[], years: number[] }) {
  const router = useRouter()

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.push(`/workers?month=${e.target.value}&year=${year}`)
  }

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.push(`/workers?month=${month}&year=${e.target.value}`)
  }

  return (
    <div style={{ display: 'flex', gap: '8px', zIndex: 10 }}>
      <select 
        value={month} 
        onChange={handleMonthChange} 
        className="input" 
        style={{ padding: '4px 8px', fontSize: '0.8rem', height: 'auto', backgroundColor: '#111827', borderColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
      >
        {months.map((m, i) => <option key={m} value={i + 1}>{m.substring(0,3)}</option>)}
      </select>
      <select 
        value={year} 
        onChange={handleYearChange} 
        className="input" 
        style={{ padding: '4px 8px', fontSize: '0.8rem', height: 'auto', backgroundColor: '#111827', borderColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
      >
        {years.map(y => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  )
}

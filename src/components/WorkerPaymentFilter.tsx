'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export default function WorkerPaymentFilter({ workers, currentWorkerId }: { 
  workers: { id: string, name: string }[], 
  currentWorkerId?: string 
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set('workerId', value)
    } else {
      params.delete('workerId')
    }
    router.push(`/worker-payments?${params.toString()}`)
  }

  return (
    <select 
      name="workerId" 
      className="input" 
      style={{ width: '180px', padding: '8px' }} 
      value={currentWorkerId || ''}
      onChange={handleChange}
    >
      <option value="">All Workers</option>
      {workers.map(w => (
        <option key={w.id} value={w.id}>{w.name}</option>
      ))}
    </select>
  )
}

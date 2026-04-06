'use client'

import { exportToCSV } from '../lib/csvExport'

export default function ExportCSVButton({ filename, headers, data }: { filename: string, headers: string[], data: any[] }) {
  const handleClick = () => {
    exportToCSV(filename, headers, data)
  }

  return (
    <button 
      onClick={handleClick}
      className="btn no-print" 
      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
    >
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      Download CSV
    </button>
  )
}

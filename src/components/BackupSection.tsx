'use client'

import { useState } from 'react'
import { generateSystemBackup } from '../app/actions/backup'

/**
 * Client component to handle system data backup as a JSON file download.
 */
export default function BackupSection() {
  const [loading, setLoading] = useState(false)

  const handleBackup = async () => {
    setLoading(true)
    try {
      const backupData = await generateSystemBackup()
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      
      link.href = url
      link.download = `MCW_System_Backup_${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Backup failed:', error)
      alert('Failed to generate system backup.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button 
      onClick={handleBackup}
      disabled={loading}
      className="btn btn-primary" 
      style={{ width: '100%', justifyContent: 'center', height: '48px', gap: '12px' }}
    >
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      {loading ? 'Generating Backup...' : 'Download Full System Backup'}
    </button>
  )
}

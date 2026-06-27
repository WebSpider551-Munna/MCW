import { PrismaClient } from '@prisma/client'
import { redirect } from 'next/navigation'
import { addWorkLog, deleteWorkLog } from '../../actions/worklogs'

const prisma = new PrismaClient()

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  // Await the params object before destructuring its properties.
  const { id } = await params

  const project = await prisma.project.findUnique({
    where: { id },
    include: { 
      client: true,
      workLogs: { orderBy: { date: 'desc' } }
    }
  })

  if (!project) return redirect('/projects')

  return (
    <>
      <div className="panel-header">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>{project.name}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Client: {project.client.name} | Contract Rate: ₹{project.ratePerUnit.toLocaleString()} / {project.unit}</p>
        </div>
        <a href="/projects" className="btn">← Back</a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        <div className="panel">
          <h3 style={{ marginBottom: '16px' }}>Log New Output</h3>
          <form action={async (formData) => {
            'use server'
            const quantity = parseFloat(formData.get('quantity') as string)
            const remarks = formData.get('remarks') as string
            const targetDate = formData.get('logDate') as string
            await addWorkLog(id, quantity, remarks, targetDate)
          }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>Log Date</label>
              <input 
                name="logDate" 
                type="date" 
                required 
                defaultValue={new Date().toISOString().split('T')[0]}
                style={{
                  padding: '12px',
                  background: 'var(--bg-color)',
                  border: '1px solid var(--panel-border)',
                  color: 'white',
                  borderRadius: '6px',
                  colorScheme: 'dark'
                }} 
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>Quantity Completed ({project.unit})</label>
              <input 
                name="quantity" 
                type="number" 
                step="0.01" 
                required 
                style={{
                  padding: '12px',
                  background: 'var(--bg-color)',
                  border: '1px solid var(--panel-border)',
                  color: 'white',
                  borderRadius: '6px'
                }} 
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.875rem' }}>Remarks / Area</label>
              <input 
                name="remarks" 
                type="text"
                placeholder="e.g. Unit 3 Silo Area"
                style={{
                  padding: '12px',
                  background: 'var(--bg-color)',
                  border: '1px solid var(--panel-border)',
                  color: 'white',
                  borderRadius: '6px'
                }} 
              />
            </div>

            {project.status === 'COMPLETED' ? (
              <div style={{ marginTop: '16px', padding: '16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '6px', textAlign: 'center', fontWeight: 'bold' }}>
                This project is COMPLETED and work logs are locked.
              </div>
            ) : (
              <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '8px' }}>
                Submit Daily Log
              </button>
            )}
          </form>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: '16px' }}>Recent Work Logs</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Quantity</th>
                <th>Remarks</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {project.workLogs.length === 0 ? (
                <tr><td colSpan={4}>No logs recorded yet.</td></tr>
              ) : project.workLogs.map((log: any) => (
                <tr key={log.id}>
                  <td>{log.date.toLocaleDateString()}</td>
                  <td style={{ fontWeight: 'bold' }}>{log.quantityCompleted} {project.unit}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{log.remarks || '-'}</td>
                  <td style={{ textAlign: 'right' }}>
                    {project.status !== 'COMPLETED' && (
                      <form action={async () => {
                        'use server'
                        await deleteWorkLog(id, log.id)
                      }}>
                        <button type="submit" className="btn-icon" style={{ color: 'var(--danger)', background: 'transparent', border: 'none', cursor: 'pointer' }} title="Delete Log">
                          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

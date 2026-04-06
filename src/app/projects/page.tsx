import { PrismaClient } from '@prisma/client'
import AddProjectButton from '../../components/AddProjectButton'
import ProjectTable from '../../components/ProjectTable'

const prisma = new PrismaClient()

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { status: 'asc' },
    include: {
      client: true,
      workLogs: true
    }
  })

  return (
    <>
      <div className="panel-header">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Works & Projects</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage ongoing erections, demolitions, and view work accomplished.</p>
        </div>
        <AddProjectButton />
      </div>

      <ProjectTable initialProjects={projects} />
    </>
  )
}

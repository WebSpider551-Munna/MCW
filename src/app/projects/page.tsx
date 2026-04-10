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
      <div className="welcome-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Works & Projects</h1>
            <p>Manage ongoing erections, demolitions, and view work accomplished.</p>
          </div>
          <AddProjectButton />
        </div>
      </div>

      <ProjectTable initialProjects={projects} />
    </>
  )
}

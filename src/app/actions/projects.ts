'use server'
import { PrismaClient } from '@prisma/client'
import { revalidatePath } from 'next/cache'

const prisma = new PrismaClient()

export async function updateProjectStatus(projectId: string, status: string) {
  await prisma.project.update({
    where: { id: projectId },
    data: { status }
  })
  revalidatePath('/projects')
}

export async function createProject(formData: FormData) {
  const name = formData.get('name') as string
  const clientName = formData.get('clientName') as string
  const ratePerUnit = parseFloat(formData.get('ratePerUnit') as string)
  const unit = formData.get('unit') as string || 'MT'

  // Find or create the client by name
  let client = await prisma.client.findFirst({
    where: { name: clientName }
  })

  if (!client) {
    client = await prisma.client.create({
      data: { name: clientName }
    })
  }

  await prisma.project.create({
    data: {
      name,
      clientId: client.id,
      ratePerUnit,
      unit,
      status: 'ACTIVE'
    }
  })
  revalidatePath('/projects')
  revalidatePath('/')
}

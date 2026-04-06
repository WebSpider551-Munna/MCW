import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting DB seed...')

  // Clean old data if any (optional, but good for fresh seeds)
  // Disable since it might crash on empty tables, we use upsert or just create
  
  // Create a default Client
  const clientVBC = await prisma.client.create({
    data: {
      name: 'VBC India Pvt. Ltd',
      contactDetails: 'operations@vbcindia.com | +91 9876543210',
      projects: {
        create: [
          {
            name: 'Old Power Plant Demolition',
            description: 'Tear down and clear scrap of old units 2 and 3.',
            ratePerUnit: 5000,
            unit: 'MT',
            status: 'ACTIVE'
          }
        ]
      }
    }
  })
  
  const clientLNT = await prisma.client.create({
    data: {
      name: 'L&T Constructions',
      contactDetails: 'hyderabad.ops@lntecc.com',
      projects: {
        create: [
          {
            name: 'Silo Erection Unit 4',
            ratePerUnit: 12000,
            unit: 'MT',
            status: 'ACTIVE'
          }
        ]
      }
    }
  })

  // Create some Workers
  const worker1 = await prisma.worker.create({
    data: {
      name: 'Ramesh Singh',
      phone: '9988776655',
      role: 'Supervisor',
      dailyWage: 1200
    }
  })

  const worker2 = await prisma.worker.create({
    data: {
      name: 'Prakash Rao',
      phone: '8877665544',
      role: 'Laborer',
      dailyWage: 800
    }
  })

  const worker3 = await prisma.worker.create({
    data: {
      name: 'Surya Kumar',
      role: 'Welder',
      dailyWage: 1000
    }
  })

  // Create an advance
  await prisma.workerAdvance.create({
    data: {
      workerId: worker1.id,
      amount: 5000,
      description: 'Medical Advance'
    }
  })

  console.log('Seeding finished successfully.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

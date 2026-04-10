
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const user = await prisma.user.update({
    where: { username: 'vijay' },
    data: { role: 'ADMIN' }
  })

  console.log(`Role for user ${user.username} updated to ${user.role} successfully.`)
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

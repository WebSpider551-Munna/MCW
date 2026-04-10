
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const salt = await bcrypt.genSalt(10)
  const hash = await bcrypt.hash("chinturc390", salt)

  const user = await prisma.user.upsert({
    where: { username: 'vijay' },
    update: { passwordHash: hash },
    create: {
      username: 'vijay',
      passwordHash: hash,
      role: 'ADMIN'
    }
  })

  console.log(`User ${user.username} created/updated successfully.`)
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

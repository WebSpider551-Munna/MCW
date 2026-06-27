import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  try {
    const count = await prisma.user.count()
    console.log('✅ Success! Database is reachable.')
    console.log('User count:', count)
  } catch (error: any) {
    if (error.message.includes('code: 40615')) {
      console.error('❌ Connection Blocked by Azure Firewall!')
      console.error(error.message)
    } else {
      console.error('❌ Unexpected DB Error:', error)
    }
  } finally {
    await prisma.$disconnect()
  }
}

main()

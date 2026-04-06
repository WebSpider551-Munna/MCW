import { PrismaClient } from '@prisma/client'

/**
 * Singleton Prisma Client for Next.js to ensure 
 * correct model loading and hot-reloading in development.
 */
const prismaClientSingleton = () => {
  return new PrismaClient()
}

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prisma ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma

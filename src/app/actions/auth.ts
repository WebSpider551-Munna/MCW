'use server'

import bcrypt from 'bcryptjs'
import prisma from '../../lib/prisma'
import { login_session, logout_session, getSession } from '../../lib/auth'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

/**
 * Basic login action. Validates credentials and sets a session cookie.
 */
export async function login(formData: FormData) {
  const username = formData.get('username') as string
  const password = formData.get('password') as string

  const user = await (prisma as any).user.findUnique({
    where: { username }
  })

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Invalid username or password." }
  }

  await login_session({
    id: user.id,
    username: user.username,
    role: user.role
  })

  redirect('/')
}

/**
 * Logout action. Clears session and redirects to login.
 */
export async function logout() {
  await logout_session()
  redirect('/login')
}

/**
 * Creates the first admin user if no users exist.
 */
export async function seedAdmin() {
  const userCount = await (prisma as any).user.count()
  if (userCount > 0) return { message: "Admin already exists." }

  const salt = await bcrypt.genSalt(10)
  const hash = await bcrypt.hash("admin123", salt)

  await (prisma as any).user.create({
    data: {
      username: "admin",
      passwordHash: hash,
      role: "ADMIN"
    }
  })

  return { message: "Admin seeded successfully. Username: admin, Password: admin123" }
}

/**
 * Updates password for the current user.
 */
export async function changePassword(oldPass: string, newPass: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const user = await (prisma as any).user.findUnique({
    where: { id: session.user.id }
  })

  if (!user || !(await bcrypt.compare(oldPass, user.passwordHash))) {
    return { error: "Incorrect current password." }
  }

  const salt = await bcrypt.genSalt(10)
  const hash = await bcrypt.hash(newPass, salt)

  await (prisma as any).user.update({
    where: { id: user.id },
    data: { passwordHash: hash }
  })

  return { success: true }
}


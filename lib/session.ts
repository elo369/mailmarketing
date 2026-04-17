import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import connectDB from '@/lib/db'
import User from '@/models/User'

export async function getSession() {
  return getServerSession(authOptions)
}

export async function requireAuth() {
  const session = await getSession()
  if (!session?.user?.id) {
    redirect('/login')
  }
  return session
}

export async function getUser() {
  const session = await requireAuth()
  await connectDB()
  const user = await User.findById(session.user.id)
  if (!user) redirect('/login')
  return user
}

export async function getUserId(): Promise<string> {
  const session = await requireAuth()
  return session.user.id
}

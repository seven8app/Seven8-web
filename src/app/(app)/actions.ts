'use server'

import { redirect } from 'next/navigation'
import { clearAuthCookies, getRefreshToken } from '@/lib/auth'

export async function logout() {
  const refreshToken = await getRefreshToken()

  if (refreshToken) {
    await fetch(
      `${process.env.API_URL ?? 'https://seven8-api.vercel.app'}/auth/logout`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      },
    ).catch(() => {})
  }

  await clearAuthCookies()
  redirect('/entrar')
}

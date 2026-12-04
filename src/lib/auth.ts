import { cookies } from 'next/headers'

const ACCESS = 's8_access'
const REFRESH = 's8_refresh'

export async function getAccessToken() {
  return (await cookies()).get(ACCESS)?.value ?? null
}

export async function getRefreshToken() {
  return (await cookies()).get(REFRESH)?.value ?? null
}

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const jar = await cookies()
  const base = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  }
  jar.set(ACCESS, accessToken, { ...base, maxAge: 60 * 15 })
  jar.set(REFRESH, refreshToken, { ...base, maxAge: 60 * 60 * 24 * 7 })
}

export async function clearAuthCookies() {
  const jar = await cookies()
  jar.delete(ACCESS)
  jar.delete(REFRESH)
}

export async function getCurrentUser(): Promise<{ id: string; email: string } | null> {
  const token = await getAccessToken()
  if (!token) return null
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString())
    return { id: decoded.sub as string, email: decoded.email as string }
  } catch {
    return null
  }
}

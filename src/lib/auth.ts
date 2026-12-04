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

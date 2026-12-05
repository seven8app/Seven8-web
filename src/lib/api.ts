import { redirect } from 'next/navigation'
import { getAccessToken, getRefreshToken } from './auth'

const BASE = process.env.API_URL ?? 'https://seven8-api.vercel.app'

async function tryRefresh(): Promise<string | null> {
  const refreshToken = await getRefreshToken()
  if (!refreshToken) return null

  const res = await fetch(`${BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })

  if (!res.ok) return null
  const { accessToken } = await res.json()
  // Não seta cookie aqui — proxy.ts cuida do refresh proativo antes do render
  return accessToken
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  let token = await getAccessToken()

  const request = (t: string | null) =>
    fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(t ? { Authorization: `Bearer ${t}` } : {}),
        ...(init.headers ?? {}),
      },
    })

  let res = await request(token)

  if (res.status === 401) {
    token = await tryRefresh()
    if (!token) redirect('/entrar')
    res = await request(token)
  }

  return res
}

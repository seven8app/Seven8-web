import { NextRequest, NextResponse } from 'next/server'

const PROTECTED = ['/biblioteca', '/palco']
const AUTH_PAGES = ['/entrar', '/cadastro']
const BASE = process.env.API_URL ?? 'https://seven8-api.vercel.app'

function isExpired(token: string): boolean {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString())
    return Date.now() / 1000 >= payload.exp - 30
  } catch {
    return true
  }
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const refreshToken = request.cookies.get('s8_refresh')?.value
  const accessToken = request.cookies.get('s8_access')?.value

  const hasSession = !!refreshToken
  const isProtected = PROTECTED.some((p) => pathname.startsWith(p))
  const isAuthPage = AUTH_PAGES.some((p) => pathname.startsWith(p))

  if (isProtected && !hasSession) return NextResponse.redirect(new URL('/entrar', request.url))
  if (isAuthPage && hasSession) return NextResponse.redirect(new URL('/biblioteca', request.url))

  // Refresh proativo: access token ausente ou expirando
  if (hasSession && (!accessToken || isExpired(accessToken))) {
    try {
      const r = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })
      if (!r.ok) throw new Error('refresh failed')

      const { accessToken: newAccess, refreshToken: newRefresh } = await r.json()
      const res = NextResponse.next()
      const base = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
      }
      res.cookies.set('s8_access', newAccess, { ...base, maxAge: 60 * 15 })
      res.cookies.set('s8_refresh', newRefresh ?? refreshToken, { ...base, maxAge: 60 * 60 * 24 * 7 })
      return res
    } catch {
      const res = NextResponse.redirect(new URL('/entrar', request.url))
      res.cookies.delete('s8_access')
      res.cookies.delete('s8_refresh')
      return res
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/biblioteca/:path*', '/palco/:path*', '/entrar', '/cadastro'],
}

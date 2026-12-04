import { NextRequest, NextResponse } from 'next/server'

const PROTECTED = ['/biblioteca', '/palco']
const AUTH_PAGES = ['/entrar', '/cadastro']

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hasSession = request.cookies.has('s8_refresh')
  const isProtected = PROTECTED.some((p) => pathname.startsWith(p))
  const isAuthPage = AUTH_PAGES.some((p) => pathname.startsWith(p))

  if (isProtected && !hasSession) {
    return NextResponse.redirect(new URL('/entrar', request.url))
  }

  if (isAuthPage && hasSession) {
    return NextResponse.redirect(new URL('/biblioteca', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/biblioteca/:path*', '/palco/:path*', '/entrar', '/cadastro'],
}

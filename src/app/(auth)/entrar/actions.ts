'use server'

import { setAuthCookies } from '@/lib/auth'

type LoginInput = { email: string; senha: string }

export async function login(
  data: LoginInput,
): Promise<{ erro: string } | undefined> {
  const res = await fetch(
    `${process.env.API_URL ?? 'https://seven8-api.vercel.app'}/auth/login`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: data.email, senha: data.senha }),
    },
  )

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { erro: body.erro ?? 'Erro ao fazer login' }
  }

  const { accessToken, refreshToken } = await res.json()
  await setAuthCookies(accessToken, refreshToken)
}

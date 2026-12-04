'use server'

import { setAuthCookies } from '@/lib/auth'

type SignupInput = { nome: string; email: string; senha: string }

export async function signup(
  data: SignupInput,
): Promise<{ erro: string } | undefined> {
  const base = process.env.API_URL ?? 'https://seven8-api.vercel.app'

  const signupRes = await fetch(`${base}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!signupRes.ok) {
    const body = await signupRes.json().catch(() => ({}))
    return { erro: body.erro ?? 'Erro ao criar conta' }
  }

  const loginRes = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: data.email, senha: data.senha }),
  })

  if (!loginRes.ok) return { erro: 'Conta criada. Faça login para continuar.' }

  const { accessToken, refreshToken } = await loginRes.json()
  await setAuthCookies(accessToken, refreshToken)
}

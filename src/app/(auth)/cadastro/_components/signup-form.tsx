'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signup } from '../actions'

const schema = z.object({
  nome: z.string().min(2, 'Nome muito curto'),
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(8, 'Mínimo 8 caracteres'),
})

type FormData = z.infer<typeof schema>

export function SignupForm() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(data: FormData) {
    const result = await signup(data)
    if (result?.erro) {
      if (result.erro.toLowerCase().includes('e-mail')) {
        setError('email', { message: result.erro })
      } else {
        setError('root', { message: result.erro })
      }
      return
    }
    router.push('/biblioteca')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="nome" className="text-sm text-ink2">
          Nome
        </label>
        <input
          id="nome"
          type="text"
          autoComplete="name"
          placeholder="Seu nome"
          className="rounded-lg border border-ink/20 bg-chrome px-4 py-3 text-ink placeholder:text-ink3 outline-none focus:border-ink/50 transition-colors"
          {...register('nome')}
        />
        {errors.nome && (
          <span className="text-xs text-red-400">{errors.nome.message}</span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm text-ink2">
          E-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="seu@email.com"
          className="rounded-lg border border-ink/20 bg-chrome px-4 py-3 text-ink placeholder:text-ink3 outline-none focus:border-ink/50 transition-colors"
          {...register('email')}
        />
        {errors.email && (
          <span className="text-xs text-red-400">{errors.email.message}</span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="senha" className="text-sm text-ink2">
          Senha
        </label>
        <input
          id="senha"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          className="rounded-lg border border-ink/20 bg-chrome px-4 py-3 text-ink placeholder:text-ink3 outline-none focus:border-ink/50 transition-colors"
          {...register('senha')}
        />
        {errors.senha && (
          <span className="text-xs text-red-400">{errors.senha.message}</span>
        )}
      </div>

      {errors.root && (
        <p className="rounded-lg border border-red-800/50 bg-red-900/20 px-4 py-3 text-sm text-red-400">
          {errors.root.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-1 rounded-full bg-ink px-6 py-3 text-sm font-medium text-palco transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
      >
        {isSubmitting ? 'Criando conta…' : 'Criar conta'}
      </button>

      <p className="text-center text-sm text-ink3">
        Já tem conta?{' '}
        <Link href="/entrar" className="text-ink2 hover:text-ink transition-colors">
          Entrar
        </Link>
      </p>
    </form>
  )
}

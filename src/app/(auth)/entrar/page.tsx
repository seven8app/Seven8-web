import { LoginForm } from './_components/login-form'

export default function EntrarPage() {
  return (
    <div className="w-full max-w-sm">
      <div className="mb-10 text-center">
        <span className="text-2xl font-semibold tracking-tight text-ink">seven8</span>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-eleva p-8">
        <h1 className="mb-6 text-xl font-semibold text-ink">Entrar na sua conta</h1>
        <LoginForm />
      </div>
    </div>
  )
}

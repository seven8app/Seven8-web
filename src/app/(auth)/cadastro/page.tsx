import { SignupForm } from './_components/signup-form'

export default function CadastroPage() {
  return (
    <div className="w-full max-w-sm">
      <div className="mb-10 text-center">
        <span className="text-2xl font-semibold tracking-tight text-ink">seven8</span>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-eleva p-8">
        <h1 className="mb-6 text-xl font-semibold text-ink">Criar conta</h1>
        <SignupForm />
      </div>
    </div>
  )
}

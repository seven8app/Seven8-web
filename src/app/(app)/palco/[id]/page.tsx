import Link from 'next/link'

export default function PalcoPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-palco flex flex-col items-center justify-center gap-4">
      <p className="text-ink2 text-sm">Editor em construção — Fase 3</p>
      <p className="text-ink3 text-xs font-mono">{params.id}</p>
      <Link
        href="/biblioteca"
        className="text-sm text-ink2 hover:text-ink transition-colors underline underline-offset-4"
      >
        Voltar para a biblioteca
      </Link>
    </div>
  )
}

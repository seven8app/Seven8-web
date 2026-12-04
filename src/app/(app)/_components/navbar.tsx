import { getCurrentUser } from '@/lib/auth'
import { logout } from '../actions'

export async function Navbar() {
  const user = await getCurrentUser()

  return (
    <header className="border-b border-ink/10 bg-piso">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <span className="text-sm font-semibold tracking-tight text-ink">seven8</span>
        <div className="flex items-center gap-4">
          {user && (
            <span className="hidden sm:block text-sm text-ink3">{user.email}</span>
          )}
          <form action={logout}>
            <button
              type="submit"
              className="text-sm text-ink2 hover:text-ink transition-colors cursor-pointer"
            >
              Sair
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}

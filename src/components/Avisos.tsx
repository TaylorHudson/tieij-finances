import { Link } from 'react-router-dom'
import { LogIn, WifiOff } from 'lucide-react'
import { useOnlineStatus } from '../lib/hooks'
import { usarMocks } from '../lib/env'
import { storage } from '../lib/storage'

export function Avisos() {
  const online = useOnlineStatus()
  const jwt = storage.lerJwt()

  if (usarMocks) return null

  if (!online) {
    return (
      <div className="bg-ink px-5 py-2 text-center text-xs font-medium text-surface">
        <span className="inline-flex items-center gap-1.5">
          <WifiOff className="size-3.5" /> Offline: você pode consultar dados salvos. Escritas estão desativadas.
        </span>
      </div>
    )
  }

  if (!jwt) {
    return (
      <Link
        to="/login"
        onClick={() => storage.encerrarSessao()}
        className="flex items-center justify-center gap-1.5 bg-brand-soft px-5 py-2 text-center text-xs font-semibold text-brand-dark"
      >
        <LogIn className="size-3.5" /> Entre novamente para continuar
      </Link>
    )
  }

  return null
}

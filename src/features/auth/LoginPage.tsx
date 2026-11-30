import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { StatusBar } from '../../components/StatusBar'
import { useAutenticar } from '../../lib/hooks'
import { usarMocks } from '../../lib/env'
import { storage } from '../../lib/storage'
import { tentarLogin } from './login'

export function LoginPage() {
  const navigate = useNavigate()
  const autenticar = useAutenticar()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  if (storage.temSessao()) return <Navigate to="/" replace />

  const entrar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setErro('')
    const resultado = await tentarLogin(
      (valores) => autenticar.mutateAsync(valores),
      { email, senha },
    )
    if (!resultado.ok) {
      setErro(resultado.erro)
      return
    }
    if (!usarMocks && !storage.lerJwt()) {
      setErro('Faça login novamente.')
      return
    }
    storage.salvarSessao()
    navigate('/', { replace: true })
  }

  return (
    <main className="gradiente-login mx-auto flex min-h-screen w-full max-w-[390px] flex-col text-white">
      <StatusBar claro />
      <div className="flex flex-1 flex-col gap-5 px-5 pt-2 pb-6">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-[11px] bg-white/[0.12] font-display text-[22px] font-bold">
            t
          </span>
          <span className="font-display text-[22px] font-bold tracking-[-0.5px]">tieij.cash</span>
        </div>

        <div className="relative h-[300px] w-full overflow-hidden rounded-[28px] border border-white/[0.15] gradiente-principal">
          <svg className="absolute inset-0 size-full" aria-hidden="true">
            <defs>
              <pattern id="padrao-hero" width="16" height="16" patternUnits="userSpaceOnUse">
                <rect width="16" height="16" fill="#059669" />
                <path d="M0 0 8 8H0Z" fill="#047857" fillOpacity="0.35" />
                <path d="M8 8 16 0V8Z" fill="#6ee7b7" fillOpacity="0.18" />
                <path d="M0 16 8 8V16Z" fill="#6ee7b7" fillOpacity="0.12" />
                <path d="M16 16 8 8H16Z" fill="#047857" fillOpacity="0.28" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#padrao-hero)" />
          </svg>
          <div
            className="absolute inset-0"
            style={{ backgroundImage: 'linear-gradient(180deg, #04785700 0%, #04785780 100%)' }}
          />
        </div>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">BEM-VINDO</p>
          <h1 className="mt-2 font-display text-[30px] font-bold leading-[1.15] tracking-[-0.8px]">
            Sua quinzena, no controle.
          </h1>
          <p className="mt-2 text-[14px] leading-[1.45] text-white/75">
            Despesas, receitas e orçamentos organizados a cada 15 dias.
          </p>

          <form onSubmit={entrar} className="mt-5 flex flex-col gap-3">
            <label className="block space-y-[6px]">
              <span className="block text-[11px] font-semibold text-[#FFFFFFCC]">E-mail</span>
              <span className="flex h-[48px] items-center gap-2 rounded-[14px] bg-white px-[14px] text-ink">
                <Mail aria-hidden className="size-4 shrink-0 text-brand-dark" />
                <input
                  type="email"
                  name="email"
                  autoComplete="username"
                  placeholder="taylor@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-ink placeholder:text-faint focus:outline-none"
                />
              </span>
            </label>

            <label className="block space-y-[6px]">
              <span className="block text-[11px] font-semibold text-[#FFFFFFCC]">Senha</span>
              <span className="flex h-[48px] items-center gap-2 rounded-[14px] bg-white px-[14px] text-ink">
                <Lock aria-hidden className="size-4 shrink-0 text-brand-dark" />
                <input
                  type="password"
                  name="senha"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={senha}
                  onChange={(event) => setSenha(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-ink placeholder:text-faint focus:outline-none"
                />
              </span>
            </label>

            {erro ? <p role="alert" className="text-[12px] font-semibold text-white">{erro}</p> : null}

            <button
              type="submit"
              disabled={autenticar.isPending}
              className="h-[54px] w-full rounded-[16px] bg-white font-display text-[15px] font-bold text-brand-dark sombra-botao-claro disabled:opacity-70"
            >
              Entrar
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}

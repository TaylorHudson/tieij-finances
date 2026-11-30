import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { House, ReceiptText, Target, Settings2, Plus, ChevronRight, type LucideIcon } from 'lucide-react'

const abas = [
  { to: '/', rotulo: 'Início', Icone: House, fim: true },
  { to: '/extrato', rotulo: 'Extrato', Icone: ReceiptText, fim: false },
  { to: '/planejar', rotulo: 'Planejar', Icone: Target, fim: false },
  { to: '/ajustes', rotulo: 'Ajustes', Icone: Settings2, fim: false },
]

function Aba({
  to,
  rotulo,
  Icone,
  fim,
}: {
  to: string
  rotulo: string
  Icone: LucideIcon
  fim: boolean
}) {
  return (
    <NavLink
      to={to}
      end={fim}
      className={({ isActive }) =>
        `flex h-11 min-w-[62px] flex-col items-center gap-1 rounded-[22px] px-2 text-[9px] transition-colors ${
          isActive ? 'bg-brand-soft font-semibold text-brand' : 'font-medium text-faint'
        }`
      }
    >
      <Icone className="size-[19px]" aria-hidden />
      {rotulo}
    </NavLink>
  )
}

export function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const comCTA = pathname === '/planejar'

  return (
    <nav
      className={`safe-bottom fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[390px] bg-gradient-to-b from-app/0 via-app to-app px-5 ${comCTA ? 'h-[176px]' : 'h-[88px] pt-5 pb-3'}`}
    >
      {comCTA ? (
        <div className="absolute inset-x-5 top-5">
          <button
            type="button"
            onClick={() => navigate('/orcamentos/novo')}
            className="flex h-[52px] w-full items-center rounded-[16px] border border-line bg-surface pl-[14px] pr-[14px] sombra-cta"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-brand-soft">
              <Plus className="size-4 text-brand" aria-hidden />
            </span>
            <span className="ml-3 flex-1 text-left text-[13px] font-semibold text-brand-dark">Novo orçamento</span>
            <ChevronRight className="size-4 text-faint" aria-hidden />
          </button>
        </div>
      ) : null}

      <div className={`mx-auto w-full max-w-[350px] ${comCTA ? 'absolute inset-x-5 top-[100px]' : ''}`}>
        <div className="relative flex h-14 items-center justify-between rounded-[28px] bg-surface px-2 sombra-tabbar">
          <div className="flex flex-1 items-center justify-around">
            {abas.slice(0, 2).map((aba) => (
              <Aba key={aba.to} {...aba} />
            ))}
          </div>
          <div className="w-[60px] shrink-0" aria-hidden />
          <div className="flex flex-1 items-center justify-around">
            {abas.slice(2).map((aba) => (
              <Aba key={aba.to} {...aba} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => navigate('/lancamentos/novo')}
            aria-label="Novo"
            className="gradiente-principal absolute -top-5 left-1/2 flex size-14 -translate-x-1/2 items-center justify-center rounded-full text-white sombra-fab"
          >
            <Plus className="size-6" />
          </button>
        </div>
      </div>
    </nav>
  )
}

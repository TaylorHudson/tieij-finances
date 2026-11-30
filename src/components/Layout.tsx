import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { Avisos } from './Avisos'

const ROTAS_FORMULARIO = ['/lancamentos/novo', '/receitas/nova', '/orcamentos/novo']

const ROTA_EDICAO_ORCAMENTO = /^\/orcamentos\/[^/]+\/editar$/

const ROTAS_SEM_NAV = [
  /^\/perfil$/,
  /^\/ajustes\/(aparencia|icones|categorias)$/,
  /^\/categorias\/(nova|[^/]+(\/icone)?)$/,
]

export function Layout({ semNav }: { semNav?: boolean } = {}) {
  const { pathname } = useLocation()
  const comCTA = pathname === '/planejar'
  const inicio = pathname === '/'
  const semBarraInferior =
    ROTAS_FORMULARIO.includes(pathname) ||
    ROTA_EDICAO_ORCAMENTO.test(pathname) ||
    ROTAS_SEM_NAV.some((padrao) => padrao.test(pathname))
  const ocultarNav = semNav ?? semBarraInferior

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col bg-app text-ink">
      <Avisos />
      <main
        className={`flex-1 px-5 pt-2 ${
          semBarraInferior ? 'pb-6' : inicio ? 'pb-[88px]' : comCTA ? 'pb-[216px]' : 'pb-[112px]'
        }`}
      >
        <Outlet />
      </main>
      {ocultarNav ? null : <BottomNav />}
    </div>
  )
}

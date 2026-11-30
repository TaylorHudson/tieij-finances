import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, LogOut, Sparkles, Sun, Tags, User } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { limparSessao } from '../../lib/storage'
import { ROTULO_VERSAO } from '../../lib/versao'

const links = [
  { to: '/ajustes/aparencia', rotulo: 'Aparência', descricao: 'Tema, cores e densidade', Icone: Sun },
  { to: '/ajustes/categorias', rotulo: 'Categorias', descricao: 'Criar, editar e excluir', Icone: Tags },
  { to: '/ajustes/icones', rotulo: 'Ícones', descricao: 'Escolha os símbolos dos cartões', Icone: Sparkles },
]

export function AjustesPage() {
  const navigate = useNavigate()

  const sair = () => {
    limparSessao()
    navigate('/login', { replace: true })
  }

  return (
    <div className="space-y-[18px]">
      <PageHeader modo="ajustes" titulo="Ajustes" descricao="Aparência, categorias e ícones do app." />

      <Link to="/perfil" className="block">
        <Card variante="linha" className="flex h-14 items-center gap-3 px-[14px]">
          <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[11px] bg-brand-soft">
            <User className="size-[17px] text-brand" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold leading-4 text-ink">Perfil</span>
            <span className="block text-[10px] leading-3 text-faint">Nome, e-mail e senha</span>
          </span>
          <ChevronRight className="size-4 text-faint" />
        </Card>
      </Link>

      <section>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.8px] text-faint">PERSONALIZAÇÃO</p>
        <Card className="px-[14px] py-1">
          {links.map(({ to, rotulo, descricao, Icone }, indice) => (
            <div key={to}>
              {indice > 0 ? <div className="h-px w-full bg-line" /> : null}
              <Link to={to} className="flex h-[58px] items-center gap-3">
                <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[11px] bg-brand-soft">
                  <Icone className="size-[17px] text-brand" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold leading-4 text-ink">{rotulo}</span>
                  <span className="block text-[10px] leading-3 text-faint">{descricao}</span>
                </span>
                <ChevronRight className="size-4 text-faint" />
              </Link>
            </div>
          ))}
        </Card>
      </section>

      <button
        type="button"
        onClick={sair}
        className="flex h-14 w-full items-center gap-3 rounded-[16px] border border-line bg-surface px-[14px]"
      >
        <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[11px] bg-vermelho-soft">
          <LogOut className="size-[17px] text-vermelho" />
        </span>
        <span className="text-[13px] font-semibold text-vermelho">Sair</span>
      </button>

      <p className="pt-3 text-center text-[10px] text-faint">{ROTULO_VERSAO}</p>
    </div>
  )
}

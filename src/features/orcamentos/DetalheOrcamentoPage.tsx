import { useNavigate, useParams } from 'react-router-dom'
import { CalendarDays, Pencil } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { IconBox } from '../../components/ui/IconBox'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { LancamentoItem } from '../../components/LancamentoItem'
import { Carregando, Vazio } from '../../components/ui/Feedback'
import { useDados } from '../../lib/hooks'
import { progressoOrcamento } from '../../lib/calc'
import { formatarMoeda } from '../../lib/money'
import { formatarDiaMesCurto, hojeISO, rotuloDiaRelativo, rotuloQuinzena } from '../../lib/date'
import { usarMocks } from '../../lib/env'
import { DATA_REFERENCIA_MOCK } from '../../lib/mocks/cliente'

const ICONES_COMPRA: Record<string, string> = {
  lan_acougue: 'beef',
  lan_extra: 'shopping-basket',
}

export function DetalheOrcamentoPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { dados, isPending } = useDados()

  const orcamento = dados.orcamentos.find((item) => item.id === id)
  const vinculados = orcamento
    ? dados.lancamentos.filter((item) => item.orcamentoId === orcamento.id).sort((a, b) => b.data.localeCompare(a.data))
    : []
  const progresso = orcamento ? progressoOrcamento(orcamento, dados.lancamentos) : null
  const referencia = usarMocks ? DATA_REFERENCIA_MOCK : hojeISO()

  if (isPending && !orcamento) return <Carregando />

  if (!orcamento || !progresso) {
    return (
      <div>
        <PageHeader titulo="Orçamento" modo="detalhe" />
        <Vazio titulo="Orçamento não encontrado" descricao="Ele pode ter sido excluído ou não sincronizou." />
      </div>
    )
  }

  const restante = progresso.meta - progresso.gasto
  const porDia = Math.floor(Math.max(restante, 0) / 4)
  const periodo = orcamento.quinzena === 1 ? '01–15 nov' : '16–30 nov'

  return (
    <div>
      <PageHeader
        titulo={orcamento.nome}
        modo="detalhe"
        acao={
          <button
            type="button"
            onClick={() => navigate(`/orcamentos/${orcamento.id}/editar`)}
            aria-label="Editar orçamento"
            className="flex size-10 items-center justify-center rounded-[20px] border border-line bg-surface text-ink"
          >
            <Pencil className="size-4" />
          </button>
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-[27px] w-[165px] items-center gap-1 rounded-[20px] bg-brand-soft px-[12px]">
          <CalendarDays className="size-[13px] text-brand" />
          <span className="text-[11px] font-semibold leading-[13px] text-brand-dark">
            {rotuloQuinzena(orcamento.quinzena)} · {periodo}
          </span>
        </span>
        <span className="flex h-[27px] w-[80px] shrink-0 items-center justify-center rounded-[20px] border border-line bg-surface px-[12px]">
          <span className="whitespace-nowrap text-[11px] font-medium leading-[13px] text-muted">{vinculados.length} compras</span>
        </span>
      </div>

      <Card variante="gradiente" className="flex flex-col gap-3 p-5 sombra-verde">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-medium leading-[15px] text-[#FFFFFFCC]">Restante do planejamento</p>
          <IconBox nome={orcamento.icone} tom="claro" tamanhoIcone={17} tamanhoCaixa={34} className="size-[34px]" />
        </div>
        <p className={`font-display text-[34px] font-bold leading-[43px] ${restante < 0 ? 'text-red-200' : 'text-white'}`}>
          {formatarMoeda(restante)}
        </p>
        <p className="text-[11px] leading-[13px] text-[#FFFFFFB8]">de {formatarMoeda(progresso.meta)} planejados</p>
        <ProgressBar valor={progresso.gasto} total={progresso.meta} claro />
        <div className="flex items-center justify-between">
          <p className="text-[10px] leading-3 text-[#FFFFFFC7]">{formatarMoeda(progresso.gasto)} gastos</p>
          <p className="text-[10px] font-semibold leading-3 text-white">{progresso.percentual}% utilizado</p>
        </div>
        <div className="h-px w-full bg-white/[0.15]" />
        <div className="grid grid-cols-[1fr_1px_1fr_1px_1fr]">
          <div className="flex flex-col gap-[2px]">
            <span className="text-[10px] leading-3 text-[#FFFFFFB3]">Gasto</span>
            <span className="text-[13px] font-bold leading-4 text-white">{formatarMoeda(progresso.gasto)}</span>
          </div>
          <span className="h-6 w-px self-center bg-white/[0.2]" />
          <div className="flex flex-col gap-[2px] pl-[14px]">
            <span className="text-[10px] leading-3 text-[#FFFFFFB3]">Restam</span>
            <span className="text-[13px] font-bold leading-4 text-white">4 dias</span>
          </div>
          <span className="h-6 w-px self-center bg-white/[0.2]" />
          <div className="flex flex-col gap-[2px] pl-[14px]">
            <span className="text-[10px] leading-3 text-[#FFFFFFB3]">Por dia</span>
            <span className="text-[13px] font-bold leading-4 text-white">{formatarMoeda(porDia)}</span>
          </div>
        </div>
      </Card>

      <section className="mt-4">
        <div className="flex h-[25px] items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[16px] font-bold text-ink">Compras</h2>
            <span className="flex h-4 min-w-[21px] items-center justify-center rounded-[8px] bg-faixa px-[7px] text-[10px] font-semibold leading-4 text-muted">
              {vinculados.length}
            </span>
          </div>
        </div>
        {vinculados.length === 0 ? (
          <Vazio titulo="Sem compras ainda" descricao="Vincule um gasto ao criar um novo lançamento." />
        ) : (
          <Card variante="compras" className="mt-3">
            {vinculados.map((item) => (
              <LancamentoItem
                key={item.id}
                lancamento={item}
                icone={ICONES_COMPRA[item.id]}
                iconeClasse="bg-brand-soft text-brand"
                valorClasse={item.tipo === 'despesa' ? 'text-vermelho' : undefined}
                meta={`${rotuloDiaRelativo(item.data, referencia)} · ${formatarDiaMesCurto(item.data)}`}
                metaClasse="text-[11px]"
                alturaLinha={60}
              />
            ))}
          </Card>
        )}
      </section>
    </div>
  )
}

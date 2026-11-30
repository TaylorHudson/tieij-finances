import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { EnvelopeCard } from '../../components/ui/EnvelopeCard'
import { Carregando, ErroState } from '../../components/ui/Feedback'
import { useDados } from '../../lib/hooks'
import { usarMocks } from '../../lib/env'
import { dataNoMes, progressoOrcamento, saldoCentavos } from '../../lib/calc'
import { hojeISO, rotuloQuinzena } from '../../lib/date'
import { formatarMoeda } from '../../lib/money'
import { DATA_REFERENCIA_MOCK } from '../../lib/mocks/cliente'

interface EnvelopeVisual {
  id: string
  nome: string
  icone: string
  meta: string
  restante: number
  gasto: number
  limite: number
  percentual: number
  iconeClasse?: string
  barraClasse?: string
  barra?: number
  rotuloRestante?: string
  percentualClasse?: string
}

const ENVELOPES_DESIGN: EnvelopeVisual[] = [
  {
    id: 'orc_carnes',
    nome: 'Carnes',
    icone: 'utensils',
    meta: '1ª quinzena · 4 compras',
    restante: 7850,
    gasto: 4650,
    limite: 12500,
    percentual: 37,
    barra: 106,
    iconeClasse: 'bg-brand-soft text-brand',
    barraClasse: 'bg-brand',
    percentualClasse: 'text-brand',
  },
  {
    id: 'orc_mercado',
    nome: 'Mercado',
    icone: 'shopping-cart',
    meta: '1ª quinzena · 6 compras',
    restante: 19000,
    gasto: 21000,
    limite: 40000,
    percentual: 53,
    barra: 151,
    iconeClasse: 'bg-brand-soft text-brand',
    barraClasse: 'bg-brand',
    percentualClasse: 'text-brand',
  },
  {
    id: 'orc_transporte',
    nome: 'Transporte',
    icone: 'car-front',
    meta: '1ª quinzena · 8 corridas',
    restante: 6600,
    gasto: 8400,
    limite: 15000,
    percentual: 56,
    barra: 160,
    iconeClasse: 'bg-ambar-soft text-ambar',
    barraClasse: 'bg-ambar',
    percentualClasse: 'text-ambar',
  },
  {
    id: 'orc_contas',
    nome: 'Contas fixas',
    icone: 'zap',
    meta: '1ª quinzena · 3 contas',
    restante: 0,
    gasto: 35000,
    limite: 35000,
    percentual: 100,
    barra: 286,
    rotuloRestante: 'pago',
    iconeClasse: 'bg-vermelho-soft text-vermelho',
    barraClasse: 'bg-vermelho',
    percentualClasse: 'text-vermelho',
  },
]

export function PlanejarPage() {
  const { dados, isPending, isError, error, refetch } = useDados()
  const [quinzena, setQuinzena] = useState<1 | 2>(1)
  const referencia = usarMocks ? DATA_REFERENCIA_MOCK : hojeISO()
  const [ano, mes] = referencia.split('-').map(Number)
  const doMes = dados.lancamentos.filter((item) => dataNoMes(item.data, ano, mes))
  const saldo = saldoCentavos(doMes)
  const daQuinzena = dados.orcamentos.filter((orcamento) => orcamento.quinzena === quinzena)
  const planejado = daQuinzena.reduce((total, orcamento) => total + orcamento.valorCentavos, 0)
  const livre = saldo - planejado
  const percentual = saldo > 0 ? Math.round((planejado / saldo) * 100) : 0

  const envelopes: EnvelopeVisual[] = usarMocks
    ? quinzena === 1
      ? ENVELOPES_DESIGN
      : []
    : daQuinzena.map((orcamento) => {
        const { gasto, meta, percentual: usado } = progressoOrcamento(orcamento, dados.lancamentos)
        const compras = dados.lancamentos.filter((item) => item.orcamentoId === orcamento.id).length
        return {
          id: orcamento.id,
          nome: orcamento.nome,
          icone: orcamento.icone,
          meta: `${rotuloQuinzena(orcamento.quinzena)} · ${compras} compras`,
          restante: meta - gasto,
          gasto,
          limite: meta,
          percentual: usado,
        }
      })

  return (
    <div className="space-y-[18px]">
      <PageHeader
        titulo="Planejar"
        descricao="Distribua seu salário entre as quinzenas."
        voltar={false}
        variante="painel"
        acao={
          <button
            type="button"
            aria-label="Calendário"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink"
          >
            <CalendarDays className="size-[18px]" aria-hidden />
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setQuinzena(1)}
          aria-pressed={quinzena === 1}
          className="gradiente-principal flex h-[150px] w-full flex-col justify-between rounded-[18px] p-[14px] text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#FFFFFFCC]">1ª quinzena</span>
            <span className="rounded-[6px] bg-[#FFFFFF29] px-[6px] py-[2px] text-[9px] font-semibold text-white">
              Atual
            </span>
          </div>
          <p className="text-[10px] text-[#FFFFFFA8]">01–15 nov</p>
          <div>
            <p className="font-display text-[20px] font-bold tracking-[-0.5px] text-white">{formatarMoeda(saldo)}</p>
            <p className="text-[10px] text-[#FFFFFFB8]">disponível</p>
          </div>
          <div>
            <div className="h-[5px] w-full overflow-hidden rounded-full bg-[#FFFFFF2E]">
              <div
                className="h-full rounded-full bg-white"
                style={{ width: usarMocks ? '46px' : `${percentual}%`, maxWidth: '100%' }}
              />
            </div>
            <p className="mt-[6px] text-[9px] text-[#FFFFFFB8]">{usarMocks ? 33 : percentual}% usado</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setQuinzena(2)}
          aria-pressed={quinzena === 2}
          className="flex h-[150px] w-full flex-col justify-between rounded-[18px] border border-line bg-surface p-[14px] text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-muted">2ª quinzena</span>
            <CalendarDays className="size-[14px] text-faint" aria-hidden />
          </div>
          <p className="text-[10px] text-faint">16–30 nov</p>
          <div>
            <p className="font-display text-[20px] font-bold tracking-[-0.5px] text-ink">{formatarMoeda(0)}</p>
            <p className="text-[10px] text-muted">aguardando salário</p>
          </div>
          <div>
            <div className="h-[5px] w-full overflow-hidden rounded-full bg-faixa" />
            <p className="mt-[6px] text-[9px] text-faint">Ainda não iniciada</p>
          </div>
        </button>
      </div>

      <section>
        <h2 className="font-display text-[16px] font-bold text-ink">Orçamentos</h2>
        <section className="mt-3 rounded-[18px] border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted">Planejado na quinzena</span>
            <span className="font-display text-[14px] font-bold text-ink">{formatarMoeda(planejado)}</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-faixa">
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: usarMocks ? '258px' : `${percentual}%`, maxWidth: '100%' }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-[10px] text-muted">{percentual}% do salário</span>
            <span className="text-[10px] font-semibold text-brand">{formatarMoeda(livre)} livre</span>
          </div>
        </section>

        <div className="mt-3 space-y-3">
          {envelopes.map((envelope) => (
            <Link key={envelope.id} to={`/orcamentos/${envelope.id}`} className="block">
              <EnvelopeCard
                nome={envelope.nome}
                icone={envelope.icone}
                meta={envelope.meta}
                restante={envelope.restante}
                gasto={envelope.gasto}
                limite={envelope.limite}
                percentual={envelope.percentual}
                iconeClasse={envelope.iconeClasse}
                barraClasse={envelope.barraClasse}
                barraLargura={envelope.barra}
                rotuloRestante={envelope.rotuloRestante}
                percentualClasse={envelope.percentualClasse}
              />
            </Link>
          ))}
        </div>
      </section>

      {isError ? (
        <ErroState mensagem={error?.message ?? 'Não foi possível carregar os orçamentos.'} aoTentar={() => void refetch()} />
      ) : null}
      {isPending && !dados.orcamentos.length ? <Carregando /> : null}
    </div>
  )
}

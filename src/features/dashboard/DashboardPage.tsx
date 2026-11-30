import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Check, Wallet } from 'lucide-react'
import { Carregando, ErroState, Vazio } from '../../components/ui/Feedback'
import { Card } from '../../components/ui/Card'
import { EnvelopeCard } from '../../components/ui/EnvelopeCard'
import { LancamentoItem } from '../../components/LancamentoItem'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { useDados } from '../../lib/hooks'
import { usarMocks } from '../../lib/env'
import { DATA_REFERENCIA_MOCK } from '../../lib/mocks/cliente'
import { formatarDiaMesCurto, hojeISO, mesAtual, rotuloDiaRelativo, rotuloQuinzena } from '../../lib/date'
import { dataNoMes, ordenarLancamentos, progressoOrcamento, saldoCentavos, totalPorTipo } from '../../lib/calc'
import { formatarMoeda } from '../../lib/money'
import type { Categoria, Lancamento } from '../../lib/schemas'

const IDS_DESTAQUE = ['lan_pao', 'lan_salario', 'lan_uber']
const ESTILOS_DESTAQUE: Record<string, { icone: string; tom: 'verde' | 'ambar' }> = {
  lan_pao: { icone: 'cart', tom: 'verde' },
  lan_salario: { icone: 'wallet', tom: 'verde' },
  lan_uber: { icone: 'car', tom: 'ambar' },
}
const ENVELOPES_INICIO = [
  { id: 'orc_carnes', compras: 4 },
  { id: 'orc_mercado', compras: 6 },
]

function metaDoLancamento(item: Lancamento, categoriasPorId: Map<string, Categoria>, referencia: string) {
  const categoria = item.categoriaId ? categoriasPorId.get(item.categoriaId) : undefined
  if (item.tipo === 'receita') return `Recebido · ${formatarDiaMesCurto(item.data)}`
  return `${rotuloDiaRelativo(item.data, referencia)} · ${categoria?.nome ?? 'Sem categoria'}`
}

export function DashboardPage() {
  const { dados, isPending, isError, error, refetch } = useDados()
  const [quinzena, setQuinzena] = useState<1 | 2>(1)
  const { ano, mes } = mesAtual()
  const todos = ordenarLancamentos(dados.lancamentos)
  const doMes = todos.filter((item) => dataNoMes(item.data, ano, mes))
  const receitas = totalPorTipo(doMes, 'receita')
  const despesas = totalPorTipo(doMes, 'despesa')
  const saldo = saldoCentavos(doMes)
  const percentual = receitas > 0 ? Math.round((despesas / receitas) * 100) : 0
  const categoriasPorId = new Map(dados.categorias.map((categoria) => [categoria.id, categoria]))
  const referencia = usarMocks ? DATA_REFERENCIA_MOCK : hojeISO()

  const porId = new Map(dados.lancamentos.map((item) => [item.id, item]))
  const recentes = usarMocks
    ? IDS_DESTAQUE.map((id) => porId.get(id)).filter((item): item is Lancamento => Boolean(item))
    : todos.slice(0, 3)

  const configuracaoEnvelopes = usarMocks
    ? ENVELOPES_INICIO
    : dados.orcamentos.slice(0, 2).map((orcamento) => ({
        id: orcamento.id,
        compras: dados.lancamentos.filter((item) => item.orcamentoId === orcamento.id).length,
      }))
  const envelopes = configuracaoEnvelopes.flatMap(({ id, compras }) => {
    const orcamento = dados.orcamentos.find((item) => item.id === id)
    if (!orcamento) return []
    const { gasto, meta, percentual: usada } = progressoOrcamento(orcamento, dados.lancamentos)
    return [{ orcamento, compras, gasto, meta, percentual: usada }]
  })

  return (
    <div className="space-y-[18px]">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex size-[30px] items-center justify-center rounded-[9px] bg-brand font-display text-[18px] font-bold text-white">
            t
          </span>
          <span className="font-display text-[20px] font-bold tracking-[-0.5px] text-ink">tieij.cash</span>
        </div>
        <button
          type="button"
          aria-label="Notificações"
          className="flex size-10 items-center justify-center rounded-full border border-line bg-surface text-ink"
        >
          <Bell className="size-[18px]" aria-hidden />
        </button>
      </header>

      <div>
        <h1 className="font-display text-[24px] font-bold leading-tight tracking-[-0.5px] text-ink">
          Olá, {dados.usuario?.nome ?? 'você'}
        </h1>
        <p className="mt-1 text-[13px] text-muted">Sua 1ª quinzena termina em 3 dias.</p>
      </div>

      <div className="grid h-11 grid-cols-2 gap-1 rounded-[14px] bg-surface p-1">
        {([1, 2] as const).map((opcao) => (
          <button
            key={opcao}
            type="button"
            onClick={() => setQuinzena(opcao)}
            aria-pressed={quinzena === opcao}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-[10px] text-[13px] font-bold transition-colors ${
              quinzena === opcao ? 'bg-brand text-white' : 'text-muted'
            }`}
          >
            {quinzena === opcao ? <Check className="size-3.5" aria-hidden /> : null}
            {opcao}ª quinzena
          </button>
        ))}
      </div>

      {isError ? (
        <ErroState mensagem={error?.message ?? 'Não foi possível carregar seus dados.'} aoTentar={() => void refetch()} />
      ) : null}
      {isPending && !dados.lancamentos.length ? <Carregando texto="Carregando seus dados..." /> : null}

      <section className="gradiente-principal flex flex-col gap-[14px] rounded-[24px] p-5 text-white">
        <div className="flex items-start justify-between">
          <p className="text-[12px] font-medium text-white/80">Saldo disponível</p>
          <span className="flex size-[34px] items-center justify-center rounded-full bg-white/[0.12]">
            <Wallet className="size-[17px]" aria-hidden />
          </span>
        </div>
        <p className="font-display text-[34px] font-bold tracking-[-1px]">{formatarMoeda(saldo)}</p>
        <ProgressBar valor={despesas} total={receitas} claro />
        <div className="flex items-center justify-between text-[10.5px]">
          <span className="text-white/[0.78]">
            {quinzena}ª quinzena · {quinzena === 1 ? '01–15 nov' : '16–30 nov'}
          </span>
          <span className="font-semibold">{percentual}% utilizada</span>
        </div>
        <div className="h-px bg-white/[0.15]" />
        <div className="flex items-center gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-white/70">Receitas</span>
            <span className="font-display text-[13px] font-bold">+ {formatarMoeda(receitas)}</span>
          </div>
          <span className="h-6 w-px bg-white/20" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-white/70">Despesas</span>
            <span className="font-display text-[13px] font-bold">- {formatarMoeda(despesas)}</span>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold text-ink">Planejamento</h2>
          <Link to="/planejar" className="text-[12px] font-semibold text-brand">
            Ver tudo
          </Link>
        </div>
        <div className="space-y-3">
          {envelopes.length === 0 ? (
            <p className="rounded-[18px] border border-line bg-surface px-4 py-5 text-center text-sm text-muted">
              Nenhum orçamento criado.
            </p>
          ) : (
            envelopes.map(({ orcamento, compras, gasto, meta, percentual: usada }) => (
              <EnvelopeCard
                key={orcamento.id}
                nome={orcamento.nome}
                icone={orcamento.icone}
                meta={`${rotuloQuinzena(orcamento.quinzena)} · ${compras} compras`}
                restante={meta - gasto}
                gasto={gasto}
                limite={meta}
                percentual={usada}
              />
            ))
          )}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold text-ink">Últimos lançamentos</h2>
          <Link to="/extrato" className="text-[12px] font-semibold text-brand">
            Ver tudo
          </Link>
        </div>
        {recentes.length === 0 ? (
          <Vazio titulo="Nada registrado ainda" descricao="Use o botão + para criar seu primeiro lançamento." />
        ) : (
          <Card className="px-[14px] py-1">
            {recentes.map((item) => {
              const estilo = ESTILOS_DESTAQUE[item.id]
              const categoria = item.categoriaId ? categoriasPorId.get(item.categoriaId) : undefined
              return (
                <LancamentoItem
                  key={item.id}
                  lancamento={item}
                  icone={estilo?.icone ?? categoria?.icone}
                  tom={estilo?.tom}
                  meta={metaDoLancamento(item, categoriasPorId, referencia)}
                />
              )
            })}
          </Card>
        )}
      </section>
    </div>
  )
}

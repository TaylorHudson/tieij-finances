import { useMemo, useState } from 'react'
import { Check, SlidersHorizontal } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { LancamentoItem } from '../../components/LancamentoItem'
import { Carregando, ErroState } from '../../components/ui/Feedback'
import { useDados } from '../../lib/hooks'
import { usarMocks } from '../../lib/env'
import { dataNoMes, ordenarLancamentos, totalPorTipo } from '../../lib/calc'
import { DATA_REFERENCIA_MOCK } from '../../lib/mocks/cliente'
import { formatarDiaMesCurto, hojeISO, rotuloDiaRelativo, rotuloMes } from '../../lib/date'
import { formatarMoeda } from '../../lib/money'
import type { Lancamento } from '../../lib/schemas'

type FiltroTipo = 'todos' | 'despesa' | 'receita'

const filtros: { valor: FiltroTipo; rotulo: string }[] = [
  { valor: 'todos', rotulo: 'Tudo' },
  { valor: 'despesa', rotulo: 'Despesas' },
  { valor: 'receita', rotulo: 'Receitas' },
]

const IDS_DESIGN = ['lan_pao', 'lan_uber', 'lan_cafe', 'lan_salario', 'lan_farmacia'] as const

const ESTILOS_DESIGN: Record<string, { icone: string; meta: string; iconeClasse: string; valorClasse: string }> = {
  lan_pao: {
    icone: 'shopping-cart',
    meta: 'Carnes',
    iconeClasse: 'bg-brand-soft text-brand',
    valorClasse: 'text-vermelho',
  },
  lan_uber: {
    icone: 'car-front',
    meta: 'Transporte',
    iconeClasse: 'bg-ambar-soft text-ambar',
    valorClasse: 'text-vermelho',
  },
  lan_cafe: {
    icone: 'coffee',
    meta: 'Alimentação',
    iconeClasse: 'bg-vermelho-soft text-vermelho',
    valorClasse: 'text-vermelho',
  },
  lan_salario: {
    icone: 'wallet',
    meta: 'Recebido',
    iconeClasse: 'bg-brand-soft text-brand',
    valorClasse: 'text-brand',
  },
  lan_farmacia: {
    icone: 'pill',
    meta: 'Saúde',
    iconeClasse: 'bg-brand-soft text-brand',
    valorClasse: 'text-vermelho',
  },
}

export function ExtratoPage() {
  const { dados, isPending, isError, error, refetch } = useDados()
  const [tipo, setTipo] = useState<FiltroTipo>('todos')
  const [quinzena, setQuinzena] = useState<1 | 2 | null>(1)
  const referencia = usarMocks ? DATA_REFERENCIA_MOCK : hojeISO()
  const [ano, mes] = referencia.split('-').map(Number)

  const doMes = useMemo(
    () => dados.lancamentos.filter((item) => dataNoMes(item.data, ano, mes)),
    [dados.lancamentos, ano, mes],
  )

  const linhas = useMemo(() => {
    const base = usarMocks
      ? IDS_DESIGN.map((id) => dados.lancamentos.find((item) => item.id === id)).filter(
          (item): item is Lancamento => Boolean(item),
        )
      : ordenarLancamentos(dados.lancamentos)
    return base.filter((item) => {
      if (tipo !== 'todos' && item.tipo !== tipo) return false
      if (quinzena !== null && item.quinzena !== quinzena) return false
      return true
    })
  }, [dados.lancamentos, tipo, quinzena])

  const grupos = useMemo(() => {
    const mapa = new Map<string, Lancamento[]>()
    for (const item of linhas) {
      const lista = mapa.get(item.data) ?? []
      lista.push(item)
      mapa.set(item.data, lista)
    }
    return Array.from(mapa.entries())
  }, [linhas])

  const categoriasPorId = new Map(dados.categorias.map((categoria) => [categoria.id, categoria]))
  const tituloMes = rotuloMes(ano, mes).replace(/^./, (letra) => letra.toUpperCase())

  return (
    <div className="space-y-[18px]">
      <PageHeader
        titulo="Extrato"
        descricao={tituloMes}
        voltar={false}
        variante="painel"
        acao={
          <button
            type="button"
            aria-label="Ajustar extrato"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink"
          >
            <SlidersHorizontal className="size-[18px]" aria-hidden />
          </button>
        }
      />

      <div className="grid h-11 grid-cols-2 gap-1 rounded-[14px] border border-line bg-surface p-1">
        {([1, 2] as const).map((opcao) => (
          <button
            key={opcao}
            type="button"
            onClick={() => setQuinzena(quinzena === opcao ? null : opcao)}
            aria-pressed={quinzena === opcao}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-[10px] text-[12px] font-semibold transition-colors ${
              quinzena === opcao ? 'bg-brand text-white' : 'text-muted'
            }`}
          >
            {quinzena === opcao ? <Check className="size-3.5" aria-hidden /> : null}
            {opcao}ª quinzena
          </button>
        ))}
      </div>

      <section className="h-[71px] rounded-[18px] border border-line bg-surface p-4">
        <div className="flex h-full items-center">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-muted">Entradas</p>
            <p className="mt-1 font-display text-[18px] font-bold tracking-[-0.3px] text-brand">
              + {formatarMoeda(totalPorTipo(doMes, 'receita'))}
            </p>
          </div>
          <span className="h-[38px] w-px shrink-0 bg-line" />
          <div className="min-w-0 flex-1 pl-4">
            <p className="text-[11px] text-muted">Saídas</p>
            <p className="mt-1 font-display text-[18px] font-bold tracking-[-0.3px] text-vermelho">
              - {formatarMoeda(totalPorTipo(doMes, 'despesa'))}
            </p>
          </div>
        </div>
      </section>

      <div className="flex gap-2">
        {filtros.map((filtro) => (
          <button
            key={filtro.valor}
            type="button"
            onClick={() => setTipo(filtro.valor)}
            aria-pressed={tipo === filtro.valor}
            className={`h-[31px] rounded-[20px] px-[14px] text-[12px] font-semibold transition-colors ${
              tipo === filtro.valor ? 'bg-brand text-white' : 'border border-line bg-surface text-muted'
            }`}
          >
            {filtro.rotulo}
          </button>
        ))}
      </div>

      {isError ? (
        <ErroState mensagem={error?.message ?? 'Não foi possível carregar o extrato.'} aoTentar={() => void refetch()} />
      ) : null}
      {isPending && !dados.lancamentos.length ? <Carregando /> : null}

      <div className="space-y-[18px]">
        {grupos.map(([data, itens]) => (
          <section key={data}>
            <div className="mb-[10px] flex items-center gap-1.5">
              <h2 className="text-[13px] font-bold text-ink">{rotuloDiaRelativo(data, referencia)}</h2>
              <span className="text-[12px] text-muted">· {formatarDiaMesCurto(data)}</span>
            </div>
            <div className="rounded-[18px] border border-line bg-surface px-[14px] py-1">
              {itens.map((item) => {
                const estilo = usarMocks ? ESTILOS_DESIGN[item.id] : undefined
                const categoria = item.categoriaId ? categoriasPorId.get(item.categoriaId) : undefined
                return (
                  <LancamentoItem
                    key={item.id}
                    lancamento={item}
                    icone={estilo?.icone ?? categoria?.icone}
                    iconeClasse={estilo?.iconeClasse}
                    valorClasse={estilo?.valorClasse}
                    meta={estilo?.meta}
                    metaClasse={estilo ? 'text-[11px]' : undefined}
                  />
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

import { ChevronRight } from 'lucide-react'
import { formatarMoeda } from '../lib/money'
import { formatarDataCurta, rotuloQuinzena } from '../lib/date'
import { iconePorNome, rotuloIcone } from '../lib/icons'
import type { Lancamento } from '../lib/schemas'

type Tom = 'verde' | 'ambar'

export function LancamentoItem({
  lancamento,
  categoriaIcone,
  onClick,
  icone,
  meta,
  tom,
  iconeClasse,
  valorClasse,
  metaClasse,
  alturaLinha,
}: {
  lancamento: Lancamento
  categoriaIcone?: string
  onClick?: () => void
  icone?: string
  meta?: string
  tom?: Tom
  iconeClasse?: string
  valorClasse?: string
  metaClasse?: string
  alturaLinha?: number
}) {
  const Icone = iconePorNome(icone ?? categoriaIcone ?? 'wallet')
  const despesa = lancamento.tipo === 'despesa'
  const fundo = tom === 'ambar'
    ? 'bg-ambar-soft text-ambar'
    : tom === 'verde' || !despesa
      ? 'bg-brand-soft text-brand-dark'
      : 'bg-app text-ink'
  const valorCor = tom ? (despesa ? 'text-vermelho' : 'text-brand-dark') : despesa ? 'text-ink' : 'text-brand-dark'
  const rodape = meta ?? `${formatarDataCurta(lancamento.data)} · ${rotuloQuinzena(lancamento.quinzena)}${categoriaIcone ? ` · ${rotuloIcone(categoriaIcone)}` : ''}`

  const classes = 'flex w-full items-center gap-3 border-b border-line py-2.5 text-left last:border-b-0'
  const estiloLinha = alturaLinha ? { minHeight: alturaLinha } : undefined
  const conteudo = (
    <>
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-[12px] ${iconeClasse ?? fundo}`}>
        <Icone className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">{lancamento.nome}</span>
        <span className={`block truncate ${metaClasse ?? 'text-xs'} text-muted`}>{rodape}</span>
      </span>
      <span className={`shrink-0 text-sm font-bold ${valorClasse ?? valorCor}`}>
        {despesa ? '- ' : '+ '}{formatarMoeda(lancamento.valorCentavos)}
      </span>
      {onClick ? <ChevronRight className="size-4 text-faint" /> : null}
    </>
  )

  if (!onClick) return <div className={classes} style={estiloLinha}>{conteudo}</div>
  return (
    <button type="button" onClick={onClick} className={classes} style={estiloLinha}>
      {conteudo}
    </button>
  )
}

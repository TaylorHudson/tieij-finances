import { iconePorNome } from '../../lib/icons'
import { formatarMoeda } from '../../lib/money'

export function EnvelopeCard({
  nome,
  icone,
  meta,
  restante,
  gasto,
  limite,
  percentual,
  iconeClasse,
  barraClasse,
  barraLargura,
  rotuloRestante = 'restante',
  percentualClasse,
}: {
  nome: string
  icone: string
  meta: string
  restante: number
  gasto: number
  limite: number
  percentual: number
  iconeClasse?: string
  barraClasse?: string
  barraLargura?: number
  rotuloRestante?: string
  percentualClasse?: string
}) {
  const Icone = iconePorNome(icone)

  return (
    <section className="rounded-[18px] border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-[12px] ${iconeClasse ?? 'bg-brand-soft text-brand-dark'}`}>
          <Icone className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold text-ink">{nome}</p>
          <p className="truncate text-[11px] text-muted">{meta}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-[14px] font-bold text-ink">{formatarMoeda(restante)}</p>
          <p className="text-[10px] text-muted">{rotuloRestante}</p>
        </div>
      </div>
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-faixa">
        <div
          className={`h-full rounded-full ${barraClasse ?? 'bg-brand'}`}
          style={{ width: barraLargura !== undefined ? `${barraLargura}px` : `${percentual}%`, maxWidth: '100%' }}
        />
      </div>
      <div className="mt-2.5 flex items-center justify-between text-[11px]">
        <span className="text-muted">{formatarMoeda(gasto)} de {formatarMoeda(limite)}</span>
        <span className={`font-semibold ${percentualClasse ?? 'text-brand'}`}>{percentual}%</span>
      </div>
    </section>
  )
}

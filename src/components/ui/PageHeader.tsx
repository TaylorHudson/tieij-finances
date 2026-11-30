import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'

type Modo = 'detalhe' | 'perfil' | 'ajustes' | 'interno' | 'formulario'

export function PageHeader({
  titulo,
  descricao,
  acao,
  voltar = true,
  centralizado = false,
  variante = 'padrao',
  formulario = false,
  semMargem = false,
  modo,
}: {
  titulo: string
  descricao?: string
  acao?: ReactNode
  voltar?: boolean
  centralizado?: boolean
  variante?: 'padrao' | 'painel'
  formulario?: boolean
  semMargem?: boolean
  modo?: Modo
}) {
  const navigate = useNavigate()
  const margem = semMargem ? '' : 'mb-4'

  if (modo === 'ajustes') {
    return (
      <header className="flex flex-col gap-[3px]">
        <h1 className="font-display text-[27px] font-bold leading-[34px] tracking-[-0.5px] text-ink">{titulo}</h1>
        {descricao ? <p className="text-[12px] leading-[15px] text-muted">{descricao}</p> : null}
      </header>
    )
  }

  if (modo === 'perfil' || modo === 'interno') {
    return (
      <header className={`flex h-10 items-center gap-3 ${margem}`}>
        {voltar ? (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Voltar"
            className="flex size-10 shrink-0 items-center justify-center rounded-[20px] border border-line bg-surface text-ink"
          >
            <ChevronLeft className="size-[18px]" />
          </button>
        ) : (
          <span className="size-10 shrink-0" />
        )}
        <h1 className="font-display text-[20px] font-bold text-ink">{titulo}</h1>
        {acao ?? <span className="size-10 shrink-0" />}
      </header>
    )
  }

  if (modo === 'formulario') {
    return (
      <header className={`grid h-10 grid-cols-[40px_1fr_40px] items-center gap-[10px] ${margem}`}>
        {voltar ? (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Voltar"
            className="flex size-10 items-center justify-center rounded-[20px] border border-line bg-surface text-ink"
          >
            <ChevronLeft className="size-[18px]" />
          </button>
        ) : (
          <span className="size-10" />
        )}
        <h1 className="text-center font-display text-[17px] font-bold text-ink">{titulo}</h1>
        {acao ?? <span className="size-10" />}
      </header>
    )
  }

  if (modo === 'detalhe') {
    return (
      <header className={`grid h-10 grid-cols-[40px_1fr_40px] items-center ${margem}`}>
        {voltar ? (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Voltar"
            className="flex size-10 items-center justify-center rounded-[20px] border border-line bg-surface text-ink"
          >
            <ArrowLeft className="size-[18px]" />
          </button>
        ) : (
          <span className="size-10" />
        )}
        <h1 className="pl-[10px] font-display text-[17px] font-bold text-ink">{titulo}</h1>
        {acao ?? <span className="size-10" />}
      </header>
    )
  }

  if (centralizado) {
    return (
      <header
        className={
          formulario
            ? `mb-4 grid h-10 grid-cols-[40px_1fr_40px] items-center`
            : `mb-6 flex h-10 items-center justify-between gap-3`
        }
      >
        {voltar ? (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Voltar"
            className={
              formulario
                ? 'flex size-10 shrink-0 items-center justify-center rounded-[20px] border border-line bg-surface text-ink'
                : 'flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-surface text-ink shadow-sm'
            }
          >
            <ArrowLeft className={formulario ? 'size-[18px]' : 'size-5'} />
          </button>
        ) : (
          <span className="size-10" />
        )}
        <h1
          className={
            formulario
              ? 'text-center font-display text-[17px] font-bold text-ink'
              : 'font-display text-lg font-bold tracking-tight text-ink'
          }
        >
          {titulo}
        </h1>
        {acao ?? <span className="size-10" />}
      </header>
    )
  }

  return (
    <header className={`flex items-start justify-between gap-3 ${variante === 'painel' ? 'items-center' : 'mb-5'}`}>
      <div className="min-w-0 flex-1">
        <h1
          className={
            variante === 'painel'
              ? 'font-display text-[24px] font-bold leading-tight tracking-[-0.5px] text-ink'
              : 'font-display text-[26px] font-extrabold leading-tight tracking-tight text-ink'
          }
        >
          {titulo}
        </h1>
        {descricao ? (
          <p className={variante === 'painel' ? 'mt-[2px] text-[12px] leading-snug text-muted' : 'mt-1 text-[13px] leading-snug text-muted'}>
            {descricao}
          </p>
        ) : null}
      </div>
      {acao}
    </header>
  )
}

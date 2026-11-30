import type { ReactNode } from 'react'

interface Props {
  label: string
  erro?: string
  ajuda?: string
  formulario?: boolean
  rotuloCompacto?: boolean
  children: ReactNode
}

export function Field({ label, erro, ajuda, formulario = false, rotuloCompacto = false, children }: Props) {
  return (
    <label className={formulario ? 'block space-y-[6px]' : 'block space-y-2'}>
      <span
        className={
          (formulario ? 'block text-[11px] font-semibold text-muted' : 'block text-[11px] font-bold uppercase tracking-[0.08em] text-muted') +
          (rotuloCompacto ? ' leading-none' : '')
        }
      >
        {label}
      </span>
      {children}
      {ajuda && !erro ? <span className="block text-xs text-faint">{ajuda}</span> : null}
      {erro ? <span className="block text-xs font-semibold text-red-600">{erro}</span> : null}
    </label>
  )
}

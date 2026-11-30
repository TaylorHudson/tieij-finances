import type { ReactNode } from 'react'

type Variante = 'padrao' | 'gradiente' | 'compras' | 'linha' | 'opcoes' | 'icone'

const estilos: Record<Variante, string> = {
  padrao: 'rounded-[20px] border border-line bg-surface p-4',
  gradiente: 'gradiente-principal rounded-[24px] border-0 text-white',
  compras: 'rounded-[18px] border border-line bg-surface px-[14px] py-1',
  linha: 'rounded-[16px] border border-line bg-surface',
  opcoes: 'rounded-[20px] bg-surface px-[14px] py-[6px] ring-1 ring-inset ring-line',
  icone: 'rounded-[20px] border border-line bg-surface p-[14px]',
}

export function Card({
  children,
  className = '',
  variante = 'padrao',
}: {
  children: ReactNode
  className?: string
  variante?: Variante
}) {
  return <section className={`${estilos[variante]} ${className}`}>{children}</section>
}

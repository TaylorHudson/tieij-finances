import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'

type Variante = 'principal' | 'outline' | 'ghost' | 'text' | 'danger'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  bloco?: boolean
  carregando?: boolean
  sombra?: 'verde' | 'receita'
  children: ReactNode
}

const base = 'inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50'

const estilos: Record<Variante, string> = {
  principal:
    'h-[54px] rounded-[16px] bg-brand font-display text-[15px] font-bold text-white hover:bg-brand-dark',
  outline:
    'min-h-11 rounded-[14px] border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand-dark',
  ghost: 'min-h-11 rounded-[14px] bg-app px-4 text-sm font-semibold text-ink',
  text: 'text-sm font-bold text-brand underline-offset-4 hover:text-brand-dark hover:underline',
  danger:
    'min-h-11 rounded-[14px] border border-red-200 bg-surface px-4 text-sm font-semibold text-red-600 hover:bg-red-50',
}

export function Button({
  variante = 'outline',
  bloco = false,
  carregando = false,
  sombra = 'verde',
  className = '',
  children,
  disabled,
  ...props
}: Props) {
  const sombraPrincipal =
    variante === 'principal' ? (sombra === 'receita' ? 'sombra-cta-receita' : 'sombra-cta-verde') : ''
  return (
    <button
      {...props}
      disabled={disabled || carregando}
      className={`${base} ${estilos[variante]} ${sombraPrincipal} ${bloco ? 'w-full' : ''} ${className}`}
    >
      {carregando && variante !== 'principal' ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  )
}

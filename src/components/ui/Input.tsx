import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  invalido?: boolean
  formulario?: boolean
  iconeFim?: ReactNode
  tamanho?: 'padrao' | 'compacto'
  tom?: 'padrao' | 'campo'
  raio?: 'padrao' | 'perfil'
  marcado?: boolean
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  {
    invalido = false,
    formulario = false,
    iconeFim,
    tamanho = 'padrao',
    tom = 'padrao',
    raio = 'padrao',
    marcado = false,
    className = '',
    ...props
  },
  ref,
) {
  const altura = tamanho === 'compacto' ? 'h-[48px]' : 'h-[52px]'
  const borda = marcado
    ? 'border-brand focus:border-brand'
    : invalido
      ? 'border-red-400'
      : 'border-line focus-within:border-brand focus:border-brand'
  const tipografia =
    tamanho === 'compacto' ? 'text-[13px] font-normal' : formulario ? 'text-[14px] font-medium' : 'text-[15px]'
  const lateral = tamanho === 'compacto' || formulario ? 'px-[14px]' : 'px-4'
  const corTexto = tom === 'campo' ? 'text-faint' : 'text-ink'
  const raioClasse = raio === 'perfil' ? 'rounded-[12px]' : 'rounded-[14px]'
  const campo = (
    <input
      ref={ref}
      {...props}
      className={
        iconeFim
          ? `${altura} min-w-0 flex-1 bg-transparent ${corTexto} placeholder:text-faint focus:outline-none ${tipografia} ${className}`
          : `${altura} w-full ${raioClasse} border ${tom === 'campo' ? 'bg-campo' : 'bg-surface'} ${lateral} ${tipografia} ${corTexto} placeholder:text-faint focus:outline-none focus:ring-2 focus:ring-brand/15 ${borda} ${className}`
      }
    />
  )

  if (iconeFim) {
    return (
      <span
        className={`flex ${altura} w-full items-center justify-between gap-2 ${raioClasse} border ${
          tom === 'campo' ? 'bg-campo' : 'bg-surface'
        } px-[14px] ${borda}`}
      >
        {campo}
        <span aria-hidden className="flex shrink-0 items-center text-faint">
          {iconeFim}
        </span>
      </span>
    )
  }

  return campo
})

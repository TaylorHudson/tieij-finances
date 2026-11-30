import type { ReactNode } from 'react'
import { iconePorNome } from '../../lib/icons'

type Cor = 'brand' | 'muted' | 'ink' | 'branco'
type Fundo = 'soft' | 'app' | 'transparente'

const cores: Record<Cor, string> = {
  brand: 'text-brand',
  muted: 'text-muted',
  ink: 'text-ink',
  branco: 'text-white',
}

const fundos: Record<Fundo, string> = {
  soft: 'bg-brand-soft',
  app: 'bg-app',
  transparente: 'bg-transparent',
}

function classeRaio(raio?: number): string {
  if (raio === 11) return 'rounded-[11px]'
  if (raio === 12) return 'rounded-[12px]'
  if (raio === 13) return 'rounded-[13px]'
  if (raio === 14) return 'rounded-[14px]'
  return ''
}

export function IconBox({
  nome,
  className = '',
  children,
  tom = 'padrao',
  tamanhoIcone,
  tamanhoCaixa,
  raio,
  cor,
  fundo,
}: {
  nome?: string
  className?: string
  children?: ReactNode
  tom?: 'padrao' | 'claro'
  tamanhoIcone?: number
  tamanhoCaixa?: number
  raio?: number
  cor?: Cor
  fundo?: Fundo
}) {
  const Icone = nome ? iconePorNome(nome) : null
  const corFinal = cor ?? (tom === 'claro' ? 'branco' : 'brand')
  const fundoFinal = fundo ?? (tom === 'claro' ? 'transparente' : 'soft')

  return (
    <span
      style={{
        width: tamanhoCaixa,
        height: tamanhoCaixa,
        borderRadius: raio && !classeRaio(raio) ? raio : undefined,
      }}
      className={`flex size-10 shrink-0 items-center justify-center ${cores[corFinal]} ${fundos[fundoFinal]} ${classeRaio(raio)} ${className}`}
    >
      {Icone ? (
        <Icone
          className="size-5"
          style={tamanhoIcone ? { width: tamanhoIcone, height: tamanhoIcone } : undefined}
          aria-hidden
        />
      ) : (
        children
      )}
    </span>
  )
}

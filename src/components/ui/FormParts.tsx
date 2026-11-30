import type { ChangeEvent, FocusEvent, ReactNode } from 'react'
import { Check } from 'lucide-react'
import { centavosDeDigitacao, mascaraDeCentavos } from '../../lib/money'

export function SecaoLabel({
  children,
  acao,
  formulario = false,
}: {
  children: string
  acao?: ReactNode
  formulario?: boolean
}) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <span
        className={
          formulario ? 'text-[11px] font-semibold text-muted' : 'text-[11px] font-bold uppercase tracking-[0.08em] text-muted'
        }
      >
        {children}
      </span>
      {acao}
    </div>
  )
}

export function ValorField({
  label,
  centavos,
  aoAlterarCentavos,
  formulario = false,
  tamanho = 34,
  alturaCaret = 34,
  alturaLinha = 50,
}: {
  label: string
  centavos: number
  aoAlterarCentavos: (centavos: number) => void
  formulario?: boolean
  tamanho?: number
  alturaCaret?: number
  alturaLinha?: number
}) {
  const valor = mascaraDeCentavos(centavos)
  const aoDigit = (evento: ChangeEvent<HTMLInputElement>) => {
    aoAlterarCentavos(centavosDeDigitacao(evento.target.value))
  }
  const aoFocar = (evento: FocusEvent<HTMLInputElement>) => evento.target.select()

  if (!formulario) {
    return (
      <div>
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</span>
        <div className="mt-2 border-b border-line pb-2">
          <input
            value={valor}
            onChange={aoDigit}
            onFocus={aoFocar}
            inputMode="numeric"
            autoComplete="off"
            placeholder="R$ 0,00"
            aria-label={label}
            className="w-full bg-transparent text-center font-display text-[34px] font-extrabold tracking-tight text-ink outline-none placeholder:text-faint caret-brand"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-1 pb-[6px] pt-[6px]">
      <span className="text-[11px] font-semibold text-muted">{label}</span>
      <div
        className="relative flex w-full items-center justify-center"
        style={{ height: alturaLinha }}
      >
        <span
          aria-hidden
          className="flex items-center font-display font-bold tracking-[-1.2px] text-ink"
          style={{ fontSize: tamanho }}
        >
          <span>{valor}</span>
          <span className="ml-[2px] inline-block w-[2px] bg-brand" style={{ height: alturaCaret }} />
        </span>
        <input
          value={valor}
          onChange={aoDigit}
          onFocus={aoFocar}
          inputMode="numeric"
          autoComplete="off"
          aria-label={label}
          className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent outline-none"
        />
      </div>
    </div>
  )
}

export function QuinzenaOptions({
  valor,
  aoAlterar,
  formulario = false,
  variante = 'padrao',
}: {
  valor: '1' | '2'
  aoAlterar: (quinzena: '1' | '2') => void
  formulario?: boolean
  variante?: 'padrao' | 'receita'
}) {
  const opcoes = [
    { chave: '1' as const, titulo: '1ª quinzena', periodo: '01–15 nov' },
    { chave: '2' as const, titulo: '2ª quinzena', periodo: '16–30 nov' },
  ]
  const tituloAtivo = variante === 'receita' ? 'text-[#0B7A55]' : 'text-brand-dark'

  if (!formulario) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {opcoes.map((opcao) => {
          const ativa = valor === opcao.chave
          return (
            <button
              key={opcao.chave}
              type="button"
              onClick={() => aoAlterar(opcao.chave)}
              aria-pressed={ativa}
              className={`flex items-center justify-between rounded-[14px] border p-3 text-left transition-colors ${
                ativa ? 'border-brand bg-brand-soft' : 'border-line bg-surface'
              }`}
            >
              <span>
                <span className={`block text-[13px] font-bold ${ativa ? tituloAtivo : 'text-ink'}`}>
                  {opcao.titulo}
                </span>
                <span className="block text-[11px] text-muted">{opcao.periodo}</span>
              </span>
              <span
                className={`flex size-[18px] items-center justify-center rounded-full border ${
                  ativa ? 'border-brand bg-brand text-white' : 'border-line bg-surface'
                }`}
              >
                {ativa ? <Check className="size-3" /> : null}
              </span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-[10px]">
      {opcoes.map((opcao) => {
        const ativa = valor === opcao.chave
        return (
          <button
            key={opcao.chave}
            type="button"
            onClick={() => aoAlterar(opcao.chave)}
            aria-pressed={ativa}
            className={`flex h-[52px] items-center justify-between rounded-[14px] border p-3 text-left transition-colors ${
              ativa ? 'border-[1.5px] border-brand bg-brand-soft' : 'border border-line bg-surface'
            }`}
          >
            <span className="flex flex-col gap-[1px]">
              <span className={`block text-[12px] font-semibold ${ativa ? tituloAtivo : 'text-ink'}`}>
                {opcao.titulo}
              </span>
              <span className={`block text-[10px] ${ativa ? 'text-brand' : 'text-muted'}`}>{opcao.periodo}</span>
            </span>
            <span
              className={`flex size-[18px] shrink-0 items-center justify-center rounded-full ${
                ativa ? 'bg-brand text-white' : 'border border-line bg-surface'
              }`}
            >
              {ativa ? <Check className="size-[11px]" /> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function Chips({
  opcoes,
  selecionado,
  aoSelecionar,
  formulario = false,
}: {
  opcoes: { valor: string; rotulo: string }[]
  selecionado: string | null
  aoSelecionar: (valor: string) => void
  formulario?: boolean
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {opcoes.map((opcao) => {
        const ativo = selecionado === opcao.valor
        return (
          <button
            key={opcao.valor}
            type="button"
            onClick={() => aoSelecionar(opcao.valor)}
            aria-pressed={ativo}
            className={
              formulario
                ? `flex h-[31px] items-center rounded-[20px] px-[14px] text-[12px] font-semibold transition-colors ${
                    ativo ? 'border border-brand bg-brand text-white' : 'border border-line bg-surface text-muted'
                  }`
                : `rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                    ativo
                      ? 'gradiente-principal border-transparent text-white sombra-verde'
                      : 'border-line bg-surface text-muted hover:border-brand'
                  }`
            }
          >
            {opcao.rotulo}
          </button>
        )
      })}
    </div>
  )
}

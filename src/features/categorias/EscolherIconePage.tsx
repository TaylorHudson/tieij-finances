import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { IconBox } from '../../components/ui/IconBox'
import { ICONES_VISIVEIS, iconePorNome, rotuloIcone } from '../../lib/icons'

export function EscolherIconePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const voltar = params.get('voltar') || `/categorias/${id ?? 'nova'}`
  const nome = params.get('nome') ?? 'Carnes'
  const [selecionado, setSelecionado] = useState(params.get('icone') ?? 'utensils')

  const aoSalvar = () => {
    navigate(`${voltar}?icone=${encodeURIComponent(selecionado)}&nome=${encodeURIComponent(nome)}`, {
      replace: true,
    })
  }

  const linhas = [ICONES_VISIVEIS.slice(0, 4), ICONES_VISIVEIS.slice(4, 8), ICONES_VISIVEIS.slice(8, 12)]

  return (
    <div className="flex min-h-[calc(100vh-78px)] flex-col gap-4">
      <PageHeader titulo="Escolher Ícone" modo="formulario" semMargem />
      <p className="text-[12px] text-muted">Selecione um ícone para a categoria.</p>

      <section className="flex flex-col gap-3">
        <p className="text-[10px] font-semibold tracking-[0.8px] text-faint">ESCOLHA UM ÍCONE</p>
        <div className="flex flex-col gap-[10px]">
          {linhas.map((linha, indice) => (
            <div key={indice} className="grid grid-cols-4 gap-[10px]">
              {linha.map((opcao) => {
                const Icone = iconePorNome(opcao)
                const ativo = selecionado === opcao
                return (
                  <button
                    key={opcao}
                    type="button"
                    onClick={() => setSelecionado(opcao)}
                    aria-label={rotuloIcone(opcao)}
                    aria-pressed={ativo}
                    className={`flex h-[66px] flex-col items-center justify-center gap-[5px] rounded-[14px] ${
                      ativo ? 'border-2 border-brand bg-brand-soft text-brand' : 'border border-line bg-surface text-ink'
                    }`}
                  >
                    <Icone className="size-5" aria-hidden />
                    <span className={`text-[9px] font-normal ${ativo ? 'text-brand-dark' : 'text-faint'}`}>
                      {rotuloIcone(opcao)}
                    </span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <p className="text-[10px] font-semibold text-faint">PRÉVIA</p>
        <div className="flex h-16 items-center gap-3 rounded-[16px] border border-line bg-surface px-[12px]">
          <IconBox nome={selecionado} tamanhoCaixa={34} tamanhoIcone={17} raio={11} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-ink">{nome || 'Carnes'}</span>
            <span className="block text-[10px] text-faint">Assim aparecerá para você</span>
          </span>
        </div>
      </section>

      <div className="flex-1" />

      <Button type="button" variante="principal" bloco onClick={aoSalvar}>
        Salvar Ícone
      </Button>
    </div>
  )
}

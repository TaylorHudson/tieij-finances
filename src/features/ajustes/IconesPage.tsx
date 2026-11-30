import { useEffect, useState } from 'react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { useConfig, useOnlineStatus, useSalvar } from '../../lib/hooks'
import { hojeISO } from '../../lib/date'
import { ICONES_VISIVEIS, iconePorNome, rotuloIcone } from '../../lib/icons'

function rotuloGrade(nome: string): string {
  return nome === 'tag' ? 'etiqueta' : rotuloIcone(nome)
}

export function IconesPage() {
  const config = useConfig()
  const online = useOnlineStatus()
  const salvar = useSalvar()
  const [padrao, setPadrao] = useState('tag')
  const [preferidos, setPreferidos] = useState<string[]>(['shopping-cart', 'utensils', 'car-front', 'tag'])

  useEffect(() => {
    if (!config) return
    setPadrao(config.iconePadrao)
    setPreferidos(config.iconesPreferidos)
  }, [config])

  const alternar = (nome: string) => {
    setPreferidos((atual) =>
      atual.includes(nome) ? atual.filter((item) => item !== nome) : [...atual, nome],
    )
  }

  const aoSalvar = () => {
    salvar.mutate({
      aba: 'Config',
      registro: {
        id: 'config',
        iconePadrao: padrao,
        iconesPreferidos: JSON.stringify(preferidos),
        tema: 'light',
        atualizadoEm: hojeISO(),
      },
    })
  }

  const IconePadrao = iconePorNome(padrao)
  const linhas = [ICONES_VISIVEIS.slice(0, 4), ICONES_VISIVEIS.slice(4, 8), ICONES_VISIVEIS.slice(8, 12)]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader titulo="Ícones" modo="interno" semMargem />
      <p className="text-[12px] text-muted">
        Selecione um ou mais símbolos para os cartões das telas com ícone.
      </p>

      <Card variante="icone" className="flex flex-col gap-3">
        <p className="text-[10px] font-semibold leading-none tracking-[0.8px] text-faint">ÍCONE PADRÃO</p>
        <div className="flex h-16 items-center gap-3 rounded-[14px] bg-app p-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-brand-soft text-brand">
            <IconePadrao className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-ink">{rotuloIcone(padrao)}</span>
            <span className="block text-[10px] text-faint">Aplicado quando nenhum ícone for escolhido</span>
          </span>
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        <p className="text-[10px] font-semibold tracking-[0.8px] text-faint">SELECIONE UM OU MAIS ÍCONES</p>
        <div className="flex flex-col gap-[10px]">
          {linhas.map((linha, indice) => (
            <div key={indice} className="grid grid-cols-4 gap-[10px]">
              {linha.map((nome) => {
                const Icone = iconePorNome(nome)
                const ativo = preferidos.includes(nome)
                return (
                  <button
                    key={nome}
                    type="button"
                    onClick={() => alternar(nome)}
                    aria-label={rotuloGrade(nome)}
                    aria-pressed={ativo}
                    className={`flex h-[66px] flex-col items-center justify-center gap-[5px] rounded-[14px] ${
                      ativo ? 'border-2 border-brand bg-brand-soft text-brand' : 'border border-line bg-surface text-ink'
                    }`}
                  >
                    <Icone className="size-5" aria-hidden />
                    <span className={`text-[9px] font-normal ${ativo ? 'text-brand-dark' : 'text-faint'}`}>
                      {rotuloGrade(nome)}
                    </span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {salvar.isError ? <p className="text-sm font-semibold text-red-600">{salvar.error.message}</p> : null}
      {salvar.isSuccess ? <p className="text-sm font-semibold text-brand-dark">Ícones salvos.</p> : null}

      <Button
        type="button"
        variante="principal"
        bloco
        onClick={aoSalvar}
        disabled={!online}
        carregando={salvar.isPending}
      >
        Salvar Ícones
      </Button>
    </div>
  )
}

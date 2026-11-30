import { useEffect, useState } from 'react'
import { Circle, CircleDot, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { storage } from '../../lib/storage'

type Tema = 'claro' | 'escuro' | 'sistema'

const opcoes: { chave: Tema; rotulo: string; descricao: string; Icone: LucideIcon }[] = [
  { chave: 'claro', rotulo: 'Claro', descricao: 'Tema claro e leve', Icone: Sun },
  { chave: 'escuro', rotulo: 'Escuro', descricao: 'Menos brilho à noite', Icone: Moon },
  { chave: 'sistema', rotulo: 'Sistema', descricao: 'Segue o aparelho', Icone: Monitor },
]

export function AparenciaPage() {
  const [tema, setTema] = useState<Tema>(() => storage.lerTema() as Tema)

  useEffect(() => {
    const escuro =
      tema === 'escuro' ||
      (tema === 'sistema' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.dataset.theme = escuro ? 'dark' : 'light'
    storage.salvarTema(tema)
  }, [tema])

  return (
    <div className="flex flex-col gap-4">
      <PageHeader titulo="Aparência" modo="interno" semMargem />
      <p className="text-[12px] text-muted">Escolha o tema do app neste aparelho.</p>

      <Card variante="opcoes" className="flex flex-col">
        {opcoes.map(({ chave, rotulo, descricao, Icone }, indice) => {
          const ativo = tema === chave
          return (
            <div key={chave}>
              {indice > 0 ? <div className="h-px w-full bg-line" /> : null}
              <button
                type="button"
                onClick={() => setTema(chave)}
                aria-pressed={ativo}
                className="flex h-14 w-full items-center gap-3 text-left"
              >
                <span
                  className={`flex size-[34px] shrink-0 items-center justify-center rounded-[11px] ${
                    ativo ? 'bg-brand-soft' : 'bg-app'
                  }`}
                >
                  <Icone className={`size-[17px] ${ativo ? 'text-brand' : 'text-muted'}`} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-ink">{rotulo}</span>
                  <span className="block text-[10px] text-faint">{descricao}</span>
                </span>
                {ativo ? (
                  <CircleDot className="size-[18px] shrink-0 text-brand" aria-hidden />
                ) : (
                  <Circle className="size-[18px] shrink-0 text-faint" aria-hidden />
                )}
              </button>
            </div>
          )
        })}
      </Card>
    </div>
  )
}

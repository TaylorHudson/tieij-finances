import { Inbox, LoaderCircle, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './Button'

export function Carregando({ texto = 'Carregando...' }: { texto?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted">
      <LoaderCircle className="size-6 animate-spin text-brand" />
      <p className="text-sm">{texto}</p>
    </div>
  )
}

export function ErroState({ mensagem, aoTentar }: { mensagem: string; aoTentar?: () => void }) {
  return (
    <div className="rounded-[20px] border border-red-100 bg-red-50 p-5 text-center">
      <p className="text-sm font-medium text-red-700">{mensagem}</p>
      {aoTentar ? (
        <Button className="mt-3" onClick={aoTentar}>
          <RefreshCw className="size-4" /> Tentar novamente
        </Button>
      ) : null}
    </div>
  )
}

export function Vazio({ titulo, descricao, acao }: { titulo: string; descricao?: string; acao?: ReactNode }) {
  return (
    <div className="rounded-[20px] border border-dashed border-line bg-surface px-5 py-10 text-center">
      <Inbox className="mx-auto size-7 text-faint" aria-hidden />
      <p className="mt-2 font-display font-bold text-ink">{titulo}</p>
      {descricao ? <p className="mt-1 text-sm text-muted">{descricao}</p> : null}
      {acao ? <div className="mt-4">{acao}</div> : null}
    </div>
  )
}

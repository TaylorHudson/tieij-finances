import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { IconBox } from '../../components/ui/IconBox'
import { Modal } from '../../components/ui/Modal'
import { Carregando, ErroState, Vazio } from '../../components/ui/Feedback'
import { useCategorias, useDados, useExcluir, useOnlineStatus } from '../../lib/hooks'
import type { Categoria } from '../../lib/schemas'

export function CategoriasPage() {
  const categorias = useCategorias()
  const { dados, isPending, isError, error, refetch } = useDados()
  const online = useOnlineStatus()
  const excluir = useExcluir()
  const navigate = useNavigate()
  const [paraExcluir, setParaExcluir] = useState<Categoria | null>(null)

  const contagens = new Map<string, number>()
  for (const item of dados.lancamentos) {
    if (item.categoriaId) contagens.set(item.categoriaId, (contagens.get(item.categoriaId) ?? 0) + 1)
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader titulo="Categorias" modo="interno" semMargem />

      {isError ? (
        <ErroState mensagem={error?.message ?? 'Não foi possível carregar as categorias.'} aoTentar={() => void refetch()} />
      ) : null}
      {isPending && !categorias.length ? <Carregando /> : null}

      <section className="flex flex-col gap-[10px]">
        <p className="text-[10px] font-semibold tracking-[0.8px] text-faint">SUAS CATEGORIAS</p>
        {!isPending && categorias.length === 0 ? (
          <Vazio titulo="Nenhuma categoria" descricao="Crie categorias para identificar seus gastos." />
        ) : (
          <div className="flex flex-col gap-2">
            {categorias.map((categoria) => (
              <Card key={categoria.id} variante="linha" className="flex h-14 items-center gap-3 px-[12px]">
                <IconBox nome={categoria.icone} tamanhoCaixa={34} tamanhoIcone={17} raio={11} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink">{categoria.nome}</p>
                  <p className="text-[10px] text-faint">{contagens.get(categoria.id) ?? 0} lançamentos</p>
                </div>
                <Link
                  to={`/categorias/${categoria.id}`}
                  aria-label={`Editar ${categoria.nome}`}
                  className="flex size-7 shrink-0 items-center justify-center rounded-[9px] bg-app text-muted"
                >
                  <Pencil className="size-[14px]" aria-hidden />
                </Link>
                <button
                  type="button"
                  onClick={() => setParaExcluir(categoria)}
                  aria-label={`Excluir ${categoria.nome}`}
                  className="flex size-7 shrink-0 items-center justify-center rounded-[9px] bg-vermelho-soft text-vermelho"
                >
                  <Trash2 className="size-[14px]" aria-hidden />
                </button>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Button type="button" variante="principal" bloco className="-mt-[3px]" onClick={() => navigate('/categorias/nova')}>
        Nova Categoria
      </Button>

      <Modal aberto={Boolean(paraExcluir)} onFechar={() => setParaExcluir(null)} titulo="Excluir categoria">
        <p className="text-sm text-muted">Excluir &quot;{paraExcluir?.nome}&quot;?</p>
        <div className="mt-5 flex gap-2">
          <Button bloco onClick={() => setParaExcluir(null)}>Cancelar</Button>
          <Button
            variante="danger"
            bloco
            disabled={!online}
            carregando={excluir.isPending}
            onClick={() =>
              void excluir
                .mutateAsync({ aba: 'Categorias', id: paraExcluir?.id ?? '' })
                .then(() => setParaExcluir(null))
                .catch(() => undefined)
            }
          >
            Excluir
          </Button>
        </div>
      </Modal>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { IconBox } from '../../components/ui/IconBox'
import { useCategorias, useOnlineStatus, useSalvar } from '../../lib/hooks'
import { categoriaFormSchema, type CategoriaForm } from '../../lib/schemas'
import { novoId } from '../../lib/id'
import { hojeISO } from '../../lib/date'
import { rotuloIcone } from '../../lib/icons'

function rotuloCategoria(icone: string): string {
  return icone === 'food' || icone === 'utensils' ? 'Utensilios' : rotuloIcone(icone)
}

export function CategoriaFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const categorias = useCategorias()
  const online = useOnlineStatus()
  const salvar = useSalvar()
  const [erro, setErro] = useState<string | null>(null)

  const categoria = id && id !== 'nova' ? categorias.find((item) => item.id === id) : undefined
  const icone = params.get('icone') ?? categoria?.icone ?? 'utensils'
  const nomeParam = params.get('nome')

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CategoriaForm>({
    resolver: zodResolver(categoriaFormSchema),
    defaultValues: { nome: categoria?.nome ?? nomeParam ?? 'Carnes', icone },
  })

  useEffect(() => {
    if (nomeParam) setValue('nome', nomeParam)
  }, [nomeParam, setValue])

  const nome = watch('nome')
  const voltar = id && id !== 'nova' ? `/categorias/${id}` : '/categorias/nova'
  const destinoIcone = `/categorias/${id ?? 'nova'}/icone?icone=${encodeURIComponent(icone)}&nome=${encodeURIComponent(nome)}&voltar=${encodeURIComponent(voltar)}`

  const aoEnviar = async (valores: CategoriaForm) => {
    try {
      await salvar.mutateAsync({
        aba: 'Categorias',
        registro: {
          id: categoria?.id ?? novoId('cat'),
          nome: valores.nome,
          icone,
          criadoEm: categoria?.criadoEm ?? hojeISO(),
        },
      })
      navigate('/ajustes/categorias')
    } catch (erroAoSalvar) {
      setErro(erroAoSalvar instanceof Error ? erroAoSalvar.message : 'Não foi possível salvar.')
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-78px)] flex-col gap-4">
      <PageHeader titulo="Categoria" modo="formulario" semMargem />
      <p className="text-[12px] leading-[1.4] text-muted">
        Use esta tela para criar uma categoria ou atualizar uma existente.
      </p>

      <form onSubmit={handleSubmit(aoEnviar)} className="flex flex-1 flex-col gap-4">
        <Field label="Nome da categoria" erro={errors.nome?.message} formulario>
          <Input {...register('nome')} formulario defaultValue={categoria?.nome ?? nome ?? 'Carnes'} invalido={Boolean(errors.nome)} />
        </Field>

        <div className="flex flex-col gap-2">
          <p className="text-[11px] font-semibold text-muted">Ícone</p>
          <Link
            to={destinoIcone}
            className="flex h-[66px] w-full items-center gap-3 rounded-[14px] border border-brand bg-surface px-[14px]"
          >
            <IconBox nome={icone} tamanhoCaixa={40} tamanhoIcone={20} raio={12} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-ink">{rotuloCategoria(icone)}</span>
              <span className="block text-[10px] font-semibold text-brand-dark">Escolher ícone</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-brand" aria-hidden />
          </Link>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-[10px] font-semibold text-faint">PRÉVIA</p>
          <div className="flex h-16 items-center gap-3 rounded-[16px] border border-line bg-surface px-[12px]">
            <IconBox nome={icone} tamanhoCaixa={34} tamanhoIcone={17} raio={11} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-ink">{nome || 'Carnes'}</span>
              <span className="block text-[10px] text-faint">Assim aparecerá para você</span>
            </span>
          </div>
        </div>

        <div className="flex-1" />

        {erro ? <p className="text-sm font-semibold text-red-600">{erro}</p> : null}
        {salvar.isError ? <p className="text-sm font-semibold text-red-600">{salvar.error.message}</p> : null}

        <Button type="submit" variante="principal" bloco disabled={!online} carregando={salvar.isPending}>
          Salvar Categoria
        </Button>
      </form>
    </div>
  )
}

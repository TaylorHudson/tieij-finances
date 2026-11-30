import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useParams } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { QuinzenaOptions, SecaoLabel, ValorField } from '../../components/ui/FormParts'
import { Carregando, Vazio } from '../../components/ui/Feedback'
import { useDados, useOnlineStatus, useSalvar } from '../../lib/hooks'
import { orcamentoFormSchema, type Orcamento, type OrcamentoForm } from '../../lib/schemas'
import { ICONES } from '../../lib/icons'

const iconesGrade = [
  { chave: 'utensils', rotulo: 'Comida' },
  { chave: 'shopping-cart', rotulo: 'Mercado' },
  { chave: 'car-front', rotulo: 'Transporte' },
  { chave: 'house', rotulo: 'Casa' },
  { chave: 'heart-pulse', rotulo: 'Saúde' },
  { chave: 'gamepad-2', rotulo: 'Lazer' },
  { chave: 'graduation-cap', rotulo: 'Educação' },
  { chave: 'sparkles', rotulo: 'Outros' },
] as const

const equivalentes: Record<string, string> = {
  food: 'utensils',
  cart: 'shopping-cart',
  car: 'car-front',
  home: 'house',
  health: 'heart-pulse',
  education: 'graduation-cap',
  games: 'gamepad-2',
}

function iconeDaGrade(icone: string): string {
  const chave = equivalentes[icone] ?? icone
  return iconesGrade.some((item) => item.chave === chave) ? chave : 'utensils'
}

function valoresIniciais(orcamento: Orcamento | undefined): OrcamentoForm {
  if (!orcamento) {
    return { nome: '', valorCentavos: 0, icone: 'utensils', quinzena: '1', categoriaId: null }
  }
  return {
    nome: orcamento.nome,
    valorCentavos: orcamento.valorCentavos,
    icone: iconeDaGrade(orcamento.icone),
    quinzena: orcamento.quinzena === 2 ? '2' : '1',
    categoriaId: orcamento.categoriaId ?? null,
  }
}

export function registroOrcamentoEditado(orcamento: Orcamento, valores: OrcamentoForm): Orcamento {
  return {
    ...orcamento,
    nome: valores.nome,
    valorCentavos: valores.valorCentavos,
    categoriaId: valores.categoriaId || orcamento.categoriaId || null,
    icone: valores.icone,
    quinzena: valores.quinzena === '2' ? 2 : 1,
  }
}

export function EditarOrcamentoPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const salvar = useSalvar()
  const { dados, isPending } = useDados()
  const orcamento = dados.orcamentos.find((item) => item.id === id)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<OrcamentoForm>({
    resolver: zodResolver(orcamentoFormSchema),
    defaultValues: valoresIniciais(orcamento),
  })

  useEffect(() => {
    if (orcamento) reset(valoresIniciais(orcamento))
  }, [orcamento, reset])

  const valorCentavos = watch('valorCentavos')
  const iconeSelecionado = watch('icone')
  const quinzena = watch('quinzena')

  const aoEnviar = (valores: OrcamentoForm) => {
    if (!orcamento) return
    salvar.mutate(
      {
        aba: 'Orcamentos',
        registro: registroOrcamentoEditado(orcamento, valores),
      },
      { onSuccess: () => navigate(`/orcamentos/${id}`) },
    )
  }

  if (isPending && !orcamento) return <Carregando />

  if (!orcamento) {
    return (
      <div>
        <PageHeader titulo="Orçamento" modo="detalhe" />
        <Vazio titulo="Orçamento não encontrado" descricao="Ele pode ter sido excluído ou não sincronizou." />
      </div>
    )
  }

  return (
    <div>
      <PageHeader titulo="Editar Orçamento" centralizado formulario />

      <form onSubmit={handleSubmit(aoEnviar)} className="space-y-4">
        <ValorField
          formulario
          label="Quanto você quer planejar?"
          centavos={valorCentavos}
          tamanho={38}
          alturaCaret={34}
          alturaLinha={48}
          aoAlterarCentavos={(novo) => setValue('valorCentavos', novo, { shouldValidate: true })}
        />
        {errors.valorCentavos ? (
          <p className="-mt-2 text-xs font-semibold text-red-600">{errors.valorCentavos.message}</p>
        ) : null}

        <Field label="Nome do orçamento" erro={errors.nome?.message} formulario>
          <Input
            {...register('nome')}
            defaultValue={orcamento.nome}
            placeholder="Ex.: Carnes"
            invalido={Boolean(errors.nome)}
            formulario
            iconeFim={<Pencil className="size-[14px]" />}
          />
        </Field>

        <div>
          <SecaoLabel formulario>Ícone (opcional)</SecaoLabel>
          <div className="grid grid-cols-4 gap-[10px]">
            {iconesGrade.map((item) => {
              const Icone = ICONES[item.chave]
              const ativo = iconeSelecionado === item.chave
              return (
                <button
                  key={item.chave}
                  type="button"
                  onClick={() => setValue('icone', item.chave)}
                  aria-label={item.rotulo}
                  aria-pressed={ativo}
                  className={`flex h-[70px] flex-col items-center justify-center gap-[5px] rounded-[14px] px-[6px] py-[8px] transition-colors ${
                    ativo
                      ? 'border-[1.5px] border-brand bg-brand-soft text-brand'
                      : 'border border-line bg-surface text-muted'
                  }`}
                >
                  <Icone className="size-5" aria-hidden />
                  <span className={`text-[9px] ${ativo ? 'font-semibold text-brand-dark' : 'font-medium text-muted'}`}>
                    {item.rotulo}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <SecaoLabel formulario>Quinzena</SecaoLabel>
          <QuinzenaOptions formulario valor={quinzena} aoAlterar={(nova) => setValue('quinzena', nova)} />
        </div>

        {salvar.isError ? <p className="text-sm font-semibold text-red-600">{salvar.error.message}</p> : null}

        <Button type="submit" variante="principal" bloco disabled={!online} carregando={salvar.isPending}>
          Salvar Orçamento
        </Button>
      </form>
    </div>
  )
}

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { QuinzenaOptions, SecaoLabel, ValorField } from '../../components/ui/FormParts'
import { useOnlineStatus, useSalvar } from '../../lib/hooks'
import { orcamentoFormSchema, type OrcamentoForm } from '../../lib/schemas'
import { hojeISO } from '../../lib/date'
import { novoId } from '../../lib/id'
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

export function NovoOrcamentoPage() {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const salvar = useSalvar()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<OrcamentoForm>({
    resolver: zodResolver(orcamentoFormSchema),
    defaultValues: {
      nome: 'Carnes',
      valorCentavos: 12500,
      icone: 'utensils',
      quinzena: '1',
      categoriaId: null,
    },
  })

  const valorCentavos = watch('valorCentavos')
  const iconeSelecionado = watch('icone')
  const quinzena = watch('quinzena')

  const aoEnviar = (valores: OrcamentoForm) => {
    salvar.mutate(
      {
        aba: 'Orcamentos',
        registro: {
          id: novoId('orc'),
          nome: valores.nome,
          valorCentavos: valores.valorCentavos,
          categoriaId: valores.categoriaId || null,
          icone: valores.icone,
          quinzena: Number(valores.quinzena) as 1 | 2,
          criadoEm: hojeISO(),
        },
      },
      { onSuccess: () => navigate('/planejar') },
    )
  }

  return (
    <div>
      <PageHeader titulo="Novo orçamento" centralizado formulario />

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
            defaultValue="Carnes"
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

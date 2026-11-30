import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, Repeat } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Chips, QuinzenaOptions, SecaoLabel, ValorField } from '../../components/ui/FormParts'
import { useCategorias, useOrcamentos, useOnlineStatus, useSalvar } from '../../lib/hooks'
import { lancamentoFormSchema, type LancamentoForm } from '../../lib/schemas'
import { hojeISO } from '../../lib/date'
import { novoId } from '../../lib/id'

export function NovoLancamentoPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const categorias = useCategorias()
  const orcamentos = useOrcamentos()
  const online = useOnlineStatus()
  const salvar = useSalvar()
  const [tipo, setTipo] = useState<'despesa' | 'receita'>(
    location.pathname.startsWith('/receitas') ? 'receita' : 'despesa',
  )
  const [repetir, setRepetir] = useState(true)
  const receita = tipo === 'receita'

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LancamentoForm>({
    resolver: zodResolver(lancamentoFormSchema),
    defaultValues: {
      nome: receita ? 'Salário 1ª quinzena' : 'Compras no açougue',
      valorCentavos: receita ? 185000 : 4650,
      data: hojeISO(),
      quinzena: '1',
      categoriaId: receita ? null : (categorias.find((item) => item.nome === 'Carnes')?.id ?? 'cat_carnes'),
      orcamentoId: receita
        ? null
        : (params.get('orcamento') ?? orcamentos.find((item) => item.nome === 'Carnes')?.id ?? 'orc_carnes'),
    },
  })

  const valorCentavos = watch('valorCentavos')
  const categoriaId = watch('categoriaId')
  const orcamentoId = watch('orcamentoId')
  const quinzena = watch('quinzena')

  const categoriasFormulario = categorias.filter((categoria) => categoria.nome !== 'Educação')
  const orcamentosFormulario = orcamentos.filter((orcamento) => orcamento.nome === 'Carnes' || orcamento.nome === 'Mercado')

  const aoEnviar = (valores: LancamentoForm) => {
    salvar.mutate(
      {
        aba: 'Lancamentos',
        registro: {
          id: novoId('lan'),
          tipo,
          nome: valores.nome,
          valorCentavos: valores.valorCentavos,
          data: hojeISO(),
          quinzena: Number(valores.quinzena) as 1 | 2,
          categoriaId: valores.categoriaId || null,
          orcamentoId: !receita ? valores.orcamentoId || null : null,
          criadoEm: hojeISO(),
        },
      },
      { onSuccess: () => navigate('/') },
    )
  }

  return (
    <div>
      <PageHeader titulo={receita ? 'Nova receita' : 'Novo lançamento'} centralizado formulario />

      <form onSubmit={handleSubmit(aoEnviar)} className="space-y-4">
        <div className="flex h-[44px] w-full gap-1 rounded-[14px] border border-line bg-surface p-1">
          {(['despesa', 'receita'] as const).map((opcao) => {
            const ativa = tipo === opcao
            const Icone = opcao === 'despesa' ? ArrowUpRight : ArrowDownLeft
            return (
              <button
                key={opcao}
                type="button"
                onClick={() => setTipo(opcao)}
                aria-pressed={ativa}
                className={`flex h-[36px] flex-1 items-center justify-center gap-[6px] rounded-[10px] transition-colors ${
                  ativa ? 'bg-brand text-white' : 'text-muted'
                }`}
              >
                <Icone className={`size-[14px] ${ativa ? 'text-white' : 'text-muted'}`} aria-hidden />
                <span className="text-[12px] font-semibold">{opcao === 'despesa' ? 'Despesa' : 'Receita'}</span>
              </button>
            )
          })}
        </div>

        <ValorField
          formulario
          label={receita ? 'Valor da receita' : 'Valor da despesa'}
          centavos={valorCentavos}
          tamanho={receita ? 38 : 40}
          alturaCaret={receita ? 34 : 36}
          alturaLinha={receita ? 48 : 50}
          aoAlterarCentavos={(novo) => setValue('valorCentavos', novo, { shouldValidate: true })}
        />
        {errors.valorCentavos ? (
          <p className="-mt-2 text-xs font-semibold text-red-600">{errors.valorCentavos.message}</p>
        ) : null}

        <Field label="Nome" erro={errors.nome?.message} formulario>
          <Input
            {...register('nome')}
            defaultValue={receita ? 'Salário 1ª quinzena' : 'Compras no açougue'}
            placeholder="Ex.: Mercado da semana"
            invalido={Boolean(errors.nome)}
            formulario
          />
        </Field>

        {!receita ? (
          <div>
            <SecaoLabel formulario>Categoria (opcional)</SecaoLabel>
            <Chips
              formulario
              opcoes={categoriasFormulario.map((categoria) => ({ valor: categoria.id, rotulo: categoria.nome }))}
              selecionado={categoriaId ?? null}
              aoSelecionar={(id) => setValue('categoriaId', categoriaId === id ? null : id)}
            />
          </div>
        ) : null}

        {!receita ? (
          <div>
            <SecaoLabel formulario>Orçamento (opcional)</SecaoLabel>
            <Chips
              formulario
              opcoes={[
                { valor: '__nenhum__', rotulo: 'Sem orçamento' },
                ...orcamentosFormulario.map((orcamento) => ({ valor: orcamento.id, rotulo: orcamento.nome })),
              ]}
              selecionado={orcamentoId ?? '__nenhum__'}
              aoSelecionar={(id) => setValue('orcamentoId', id === '__nenhum__' ? null : id)}
            />
          </div>
        ) : null}

        <div>
          <SecaoLabel formulario>Quinzena</SecaoLabel>
          <QuinzenaOptions
            formulario
            variante={receita ? 'receita' : 'padrao'}
            valor={quinzena}
            aoAlterar={(nova) => setValue('quinzena', nova, { shouldValidate: true })}
          />
        </div>

        {receita ? (
          <button
            type="button"
            onClick={() => setRepetir((atual) => !atual)}
            aria-pressed={repetir}
            className="flex h-[64px] w-full items-center justify-between rounded-[16px] border border-line bg-surface p-[14px] text-left"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-brand-soft text-brand">
                <Repeat className="size-[18px]" aria-hidden />
              </span>
              <span className="flex flex-col gap-[2px]">
                <span className="text-[12px] font-semibold text-ink">Repetir todo mês</span>
                <span className="text-[10px] text-muted">Entra automaticamente na 1ª quinzena</span>
              </span>
            </span>
            <span
              className={`flex h-[26px] w-[44px] shrink-0 items-center rounded-[13px] p-[3px] transition-colors ${
                repetir ? 'justify-end bg-brand' : 'justify-start bg-line'
              }`}
            >
              <span className="sombra-knob size-5 rounded-full bg-white" />
            </span>
          </button>
        ) : null}

        {salvar.isError ? <p className="text-sm font-semibold text-red-600">{salvar.error.message}</p> : null}

        <Button
          type="submit"
          variante="principal"
          bloco
          sombra={receita ? 'receita' : 'verde'}
          disabled={!online}
          carregando={salvar.isPending}
        >
          {receita ? 'Salvar Receita' : 'Salvar Despesa'}
        </Button>
      </form>
    </div>
  )
}

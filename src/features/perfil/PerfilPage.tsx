import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useOnlineStatus, useSalvar, useUsuario } from '../../lib/hooks'
import { perfilFormSchema } from '../../lib/schemas'
import { novoId } from '../../lib/id'
import { hojeISO } from '../../lib/date'

type PerfilForm = { nome: string; email: string }

export function PerfilPage() {
  const usuario = useUsuario()
  const online = useOnlineStatus()
  const salvar = useSalvar()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PerfilForm>({
    resolver: zodResolver(perfilFormSchema),
    defaultValues: { nome: '', email: '' },
  })

  useEffect(() => {
    if (usuario) reset({ nome: usuario.nome, email: usuario.email ?? '' })
  }, [usuario, reset])

  const aoEnviar = (valores: PerfilForm) => {
    salvar.mutate({
      aba: 'Usuarios',
      registro: {
        ...usuario,
        id: usuario?.id ?? novoId('usr'),
        nome: valores.nome,
        email: valores.email || null,
        criadoEm: usuario?.criadoEm ?? hojeISO(),
      },
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader titulo="Perfil" modo="perfil" semMargem />

      <Card variante="gradiente" className="flex flex-col items-center gap-2 p-5 sombra-verde">
        <span className="flex size-16 items-center justify-center rounded-full border border-white/[0.24] bg-white/[0.14] text-[28px] font-bold text-white">
          {(usuario?.nome ?? 'T').charAt(0).toUpperCase()}
        </span>
        <p className="font-display text-[18px] font-bold leading-[23px] text-white">{usuario?.nome ?? 'Taylor'}</p>
        <p className="text-[10px] leading-3 text-[#FFFFFFB8]">Uso pessoal • neste dispositivo</p>
      </Card>

      <form onSubmit={handleSubmit(aoEnviar)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-[10px]">
          <p className="text-[10px] font-bold uppercase tracking-[1.1px] text-faint">DADOS PESSOAIS</p>
          <div className="flex flex-col gap-[10px]">
            <Field label="Nome" erro={errors.nome?.message} formulario rotuloCompacto>
              <Input
                {...register('nome')}
                tamanho="compacto"
                raio="perfil"
                marcado
                defaultValue={usuario?.nome ?? 'Taylor'}
                placeholder="Seu nome"
                invalido={Boolean(errors.nome)}
              />
            </Field>

            <Field label="E-mail" formulario rotuloCompacto>
              <Input
                {...register('email')}
                tamanho="compacto"
                raio="perfil"
                tom="campo"
                defaultValue={usuario?.email ?? ''}
                disabled
                placeholder="Não informado"
                iconeFim={<Lock className="size-[14px] text-faint" />}
              />
            </Field>

            <Field label="Senha" formulario rotuloCompacto>
              <Input
                tamanho="compacto"
                raio="perfil"
                tom="campo"
                type="password"
                value="••••••••"
                disabled
                readOnly
                iconeFim={<Lock className="size-[14px] text-faint" />}
              />
            </Field>
          </div>
        </div>

        {salvar.isError ? <p className="text-sm font-semibold text-red-600">{salvar.error.message}</p> : null}
        {salvar.isSuccess ? <p className="text-sm font-semibold text-brand-dark">Dados salvos.</p> : null}

        <Button type="submit" variante="principal" bloco className="mt-[3px]" disabled={!online} carregando={salvar.isPending}>
          Salvar Perfil
        </Button>
      </form>
    </div>
  )
}

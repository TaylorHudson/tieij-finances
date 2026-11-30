import { loginInputSchema, type AutenticacaoResponse, type LoginInput } from '../../lib/schemas'

type Entrar = (valores: LoginInput) => Promise<AutenticacaoResponse>
export type ResultadoLogin = { ok: true } | { ok: false; erro: string }

export async function tentarLogin(entrar: Entrar, valores: { email: string; senha: string }): Promise<ResultadoLogin> {
  const conferido = loginInputSchema.safeParse(valores)
  if (!conferido.success) {
    return { ok: false, erro: conferido.error.issues[0]?.message ?? 'Confira os dados.' }
  }

  try {
    const resposta = await entrar(conferido.data)
    return resposta.valido ? { ok: true } : { ok: false, erro: 'E-mail ou senha inválidos.' }
  } catch {
    return { ok: false, erro: 'Não foi possível entrar. Tente novamente.' }
  }
}

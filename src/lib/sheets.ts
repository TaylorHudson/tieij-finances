import { z } from 'zod'
import { storage } from './storage'
import { usarMocks } from './env'
import { sheetsMock } from './mocks/cliente'
import {
  bootstrapDataSchema,
  categoriaSchema,
  configSchema,
  lancamentoSchema,
  orcamentoSchema,
  usuarioSchema,
  autenticacaoResponseSchema,
  comUsuarioId,
  type AutenticacaoResponse,
  type BootstrapData,
  type RegistrosPorAba,
  type SheetName,
} from './schemas'

export type { RegistrosPorAba } from './schemas'

export interface ClientePlanilha {
  bootstrap: () => Promise<BootstrapData>
  autenticar: (email: string, senha: string) => Promise<AutenticacaoResponse>
  list: <K extends SheetName>(aba: K) => Promise<RegistrosPorAba[K][]>
  upsert: (aba: SheetName, registro: Record<string, unknown>) => Promise<void>
  remover: (aba: SheetName, id: string) => Promise<void>
}

const envelopeSchema = z.object({
  ok: z.boolean(),
  data: z.unknown().optional(),
  error: z.object({ code: z.string(), message: z.string() }).optional(),
})

export class ApiError extends Error {
  constructor(
    message: string,
    readonly codigo: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export class OfflineError extends ApiError {
  constructor() {
    super('Sem conexão. Sincronize quando voltar online.', 'OFFLINE')
    this.name = 'OfflineError'
  }
}

function urlDoScript(): string {
  return String(import.meta.env.VITE_APPS_SCRIPT_URL ?? '').trim()
}

async function enviar<T>(
  action: 'bootstrap' | 'autenticar' | 'list' | 'upsert' | 'remove',
  interpretar: (data: unknown) => T,
  sheet?: SheetName,
  payload?: Record<string, unknown>,
): Promise<T> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) throw new OfflineError()

  const url = urlDoScript()
  if (!url) {
    throw new ApiError('Configure VITE_APPS_SCRIPT_URL e reinicie o servidor.', 'SEM_URL')
  }

  const jwt = action === 'autenticar' ? undefined : storage.lerJwt()
  if (action !== 'autenticar' && !jwt) {
    throw new ApiError('Faça login novamente.', 'NAO_AUTORIZADO')
  }
  const authorization = jwt ? `Bearer ${jwt}` : undefined

  let resposta: Response
  try {
    resposta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=UTF-8',
      },
      body: JSON.stringify({ authorization, action, sheet, payload }),
      signal: AbortSignal.timeout(20000),
    })
  } catch {
    throw new ApiError('Não foi possível conectar ao Google Sheets.', 'REDE')
  }

  if (!resposta.ok) {
    throw new ApiError(`Falha na conexão (${resposta.status}).`, 'HTTP')
  }

  let bruto: unknown
  try {
    bruto = await resposta.json()
  } catch {
    throw new ApiError('O servidor não retornou JSON válido.', 'RESPOSTA_INVALIDA')
  }

  let envelope: z.infer<typeof envelopeSchema>
  try {
    envelope = envelopeSchema.parse(bruto)
  } catch {
    throw new ApiError('Formato de resposta inesperado.', 'RESPOSTA_INVALIDA')
  }

  if (!envelope.ok) {
    const codigo = envelope.error?.code ?? 'ERRO'
    if (codigo === 'NAO_AUTORIZADO' && action !== 'autenticar') storage.removerJwt()
    const mensagem =
      codigo === 'NAO_AUTORIZADO'
        ? 'Faça login novamente.'
        : envelope.error?.message ?? 'Erro desconhecido no servidor.'
    throw new ApiError(mensagem, codigo)
  }

  try {
    return interpretar(envelope.data)
  } catch {
    throw new ApiError('Dados retornados pelo servidor são inválidos.', 'DADOS_INVALIDOS')
  }
}

const linhaSchemaPorAbas = {
  Usuarios: usuarioSchema,
  Categorias: categoriaSchema,
  Lancamentos: lancamentoSchema,
  Orcamentos: orcamentoSchema,
  Config: configSchema,
} as const

const sheetsReal: ClientePlanilha = {
  bootstrap: () => enviar('bootstrap', (data) => bootstrapDataSchema.parse(data)),
  autenticar: (email, senha) =>
    enviar('autenticar', (data) => {
      const resposta = autenticacaoResponseSchema.parse(data)
      if (resposta.valido && resposta.token) storage.salvarJwt(resposta.token)
      return resposta
    }, undefined, { email, senha }),
  list: <K extends SheetName>(aba: K) =>
    enviar('list', (data) => z.array(linhaSchemaPorAbas[aba]).parse(data) as RegistrosPorAba[K][], aba),
  upsert: (aba, registro) => enviar('upsert', () => undefined, aba, comUsuarioId(aba, registro)),
  remover: (aba, id) => enviar('remove', () => undefined, aba, { id }),
}

export const sheets: ClientePlanilha = usarMocks ? sheetsMock : sheetsReal

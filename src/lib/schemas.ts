import { z } from 'zod'
import { validarISO } from './date'

export const SHEETS = ['Usuarios', 'Categorias', 'Lancamentos', 'Orcamentos', 'Config'] as const
export type SheetName = (typeof SHEETS)[number]

export const USUARIO_ID_DEMO = 'usr_taylor'

export const ABAS_COM_USUARIO = ['Categorias', 'Lancamentos', 'Orcamentos', 'Config'] as const

const usuarioIdSchema = z.string().min(1).default(USUARIO_ID_DEMO)

export function comUsuarioId(
  aba: SheetName,
  registro: Record<string, unknown>,
): Record<string, unknown> {
  if (!(ABAS_COM_USUARIO as readonly string[]).includes(aba)) return registro
  if (typeof registro.usuarioId === 'string' && registro.usuarioId.trim() !== '') return registro
  return { ...registro, usuarioId: USUARIO_ID_DEMO }
}

export const isoDateSchema = z.string().refine(validarISO, 'Use uma data válida no formato yyyy-MM-dd')

export const centavosSchema = z.coerce.number().int().nonnegative()

export const quinzenaSchema = z.preprocess(
  (value) => String(value),
  z.enum(['1', '2']).transform((value) => Number(value) as 1 | 2),
)

const nullableIdSchema = z.preprocess(
  (value) => (value === '' || value == null ? null : value),
  z.string().nullable(),
)

/** O id desta aba é o usuarioId referenciado pelas demais entidades. */
export const usuarioSchema = z.object({
  id: z.string().min(1),
  nome: z.string().min(1),
  email: z.string().nullish(),
  senhaSalt: z.string().nullish(),
  senhaHash: z.string().nullish(),
  criadoEm: isoDateSchema.nullish(),
})
export type Usuario = z.infer<typeof usuarioSchema>

export const categoriaSchema = z.object({
  id: z.string().min(1),
  usuarioId: usuarioIdSchema,
  nome: z.string().min(1, 'Informe o nome da categoria'),
  icone: z.string().min(1),
  criadoEm: isoDateSchema.nullish(),
})
export type Categoria = z.infer<typeof categoriaSchema>

export const lancamentoSchema = z.object({
  id: z.string().min(1),
  usuarioId: usuarioIdSchema,
  tipo: z.enum(['despesa', 'receita']),
  nome: z.string().min(1, 'Informe o nome do lançamento'),
  valorCentavos: centavosSchema,
  data: isoDateSchema,
  quinzena: quinzenaSchema,
  categoriaId: nullableIdSchema.optional(),
  orcamentoId: nullableIdSchema.optional(),
  criadoEm: isoDateSchema.nullish(),
})
export type Lancamento = z.infer<typeof lancamentoSchema>

export const orcamentoSchema = z.object({
  id: z.string().min(1),
  usuarioId: usuarioIdSchema,
  nome: z.string().min(1, 'Informe o nome do orçamento'),
  valorCentavos: centavosSchema,
  categoriaId: nullableIdSchema.optional(),
  icone: z.string().min(1),
  quinzena: quinzenaSchema,
  criadoEm: isoDateSchema.nullish(),
})
export type Orcamento = z.infer<typeof orcamentoSchema>

const iconesPreferidosSchema = z.preprocess((value) => {
  if (Array.isArray(value)) return value
  if (typeof value !== 'string' || value.trim() === '') return []
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}, z.array(z.string()))

export const configSchema = z.object({
  id: z.string().min(1).default('config'),
  usuarioId: usuarioIdSchema,
  iconePadrao: z.string().min(1).default('wallet'),
  iconesPreferidos: iconesPreferidosSchema,
  tema: z.enum(['light', 'dark']).default('light'),
  atualizadoEm: isoDateSchema.nullish(),
})
export type Config = z.infer<typeof configSchema>

export const bootstrapDataSchema = z.object({
  usuario: usuarioSchema.nullable(),
  categorias: z.array(categoriaSchema),
  lancamentos: z.array(lancamentoSchema),
  orcamentos: z.array(orcamentoSchema),
  config: configSchema.nullable(),
})
export type BootstrapData = z.infer<typeof bootstrapDataSchema>

export type RegistrosPorAba = {
  Usuarios: Usuario
  Categorias: Categoria
  Lancamentos: Lancamento
  Orcamentos: Orcamento
  Config: Config
}

const valorFormSchema = centavosSchema.refine((valor) => valor > 0, 'Informe um valor maior que zero')

export const lancamentoFormSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome'),
  valorCentavos: valorFormSchema,
  data: isoDateSchema,
  quinzena: z.enum(['1', '2']),
  categoriaId: z.string().nullable().optional(),
  orcamentoId: z.string().nullable().optional(),
})
export type LancamentoForm = z.infer<typeof lancamentoFormSchema>

export const orcamentoFormSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome'),
  valorCentavos: valorFormSchema,
  icone: z.string().min(1),
  quinzena: z.enum(['1', '2']),
  categoriaId: z.string().nullable().optional(),
})
export type OrcamentoForm = z.infer<typeof orcamentoFormSchema>

export const categoriaFormSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome'),
  icone: z.string().min(1),
})
export type CategoriaForm = z.infer<typeof categoriaFormSchema>

export const perfilFormSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome'),
  email: z.string(),
})

export const loginInputSchema = z.object({
  email: z.string().trim().min(1, 'Informe o e-mail'),
  senha: z.string().min(1, 'Informe a senha'),
})
export type LoginInput = z.infer<typeof loginInputSchema>

export const autenticacaoResponseSchema = z.object({
  valido: z.boolean(),
  token: z.string().optional(),
})
export type AutenticacaoResponse = z.infer<typeof autenticacaoResponseSchema>

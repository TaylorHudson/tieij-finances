import { z } from 'zod'
import {
  bootstrapDataSchema,
  categoriaSchema,
  configSchema,
  lancamentoSchema,
  orcamentoSchema,
  usuarioSchema,
  USUARIO_ID_DEMO,
  comUsuarioId,
  type BootstrapData,
  type Categoria,
  type Config,
  type Lancamento,
  type Orcamento,
  type RegistrosPorAba,
  type SheetName,
  type Usuario,
} from '../schemas'
import { hashSenha } from '../auth'

export const CHAVE_MOCKS = 'tieij-cash:mocks'
export const SAL_DEMO = 'tieij-cash-demo-salt'
export const SENHA_DEMO = 'demo123'
const HASH_DEMO = 'd41b5a14b060f99e716fc310927ba99ec19caa12181f243cb70c8fe0eec457e4'

export const DATA_REFERENCIA_MOCK = '2026-11-12'

export interface RegistrosMock {
  Usuarios: Usuario[]
  Categorias: Categoria[]
  Lancamentos: Lancamento[]
  Orcamentos: Orcamento[]
  Config: Config[]
}

type Armazenamento = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const registrosSchema = z.object({
  Usuarios: z.array(usuarioSchema),
  Categorias: z.array(categoriaSchema),
  Lancamentos: z.array(lancamentoSchema),
  Orcamentos: z.array(orcamentoSchema),
  Config: z.array(configSchema),
})

const schemasPorAba = {
  Usuarios: usuarioSchema,
  Categorias: categoriaSchema,
  Lancamentos: lancamentoSchema,
  Orcamentos: orcamentoSchema,
  Config: configSchema,
}

const memorias = new Map<string, string>()

function usuarioPublico(usuario: Usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    criadoEm: usuario.criadoEm,
  }
}

function armazenamento(): Armazenamento {
  if (typeof globalThis.localStorage !== 'undefined') return globalThis.localStorage
  return {
    getItem: (chave) => memorias.get(chave) ?? null,
    setItem: (chave, valor) => void memorias.set(chave, valor),
    removeItem: (chave) => void memorias.delete(chave),
  }
}

function seed(): RegistrosMock {
  const categorias: Omit<Categoria, 'usuarioId'>[] = [
    { id: 'cat_mercado', nome: 'Mercado', icone: 'shopping-cart', criadoEm: '2026-11-01' },
    { id: 'cat_carnes', nome: 'Carnes', icone: 'utensils', criadoEm: '2026-11-01' },
    { id: 'cat_transporte', nome: 'Transporte', icone: 'car-front', criadoEm: '2026-11-01' },
    { id: 'cat_moradia', nome: 'Moradia', icone: 'house', criadoEm: '2026-11-01' },
    { id: 'cat_lazer', nome: 'Lazer', icone: 'film', criadoEm: '2026-11-01' },
    { id: 'cat_saude', nome: 'Saúde', icone: 'heart-pulse', criadoEm: '2026-11-01' },
    { id: 'cat_educacao', nome: 'Educação', icone: 'graduation-cap', criadoEm: '2026-11-01' },
    { id: 'cat_outros', nome: 'Outros', icone: 'shapes', criadoEm: '2026-11-01' },
  ]

  const principais: Omit<Lancamento, 'usuarioId'>[] = [
    {
      id: 'lan_pao', tipo: 'despesa', nome: 'Mercado Pão de Açúcar', valorCentavos: 4650,
      data: '2026-11-12', quinzena: 1, categoriaId: 'cat_carnes', orcamentoId: null, criadoEm: '2026-11-12',
    },
    {
      id: 'lan_acougue', tipo: 'despesa', nome: 'Açougue do Zé', valorCentavos: 3290,
      data: '2026-11-12', quinzena: 1, categoriaId: 'cat_carnes', orcamentoId: 'orc_carnes', criadoEm: '2026-11-12',
    },
    {
      id: 'lan_salario', tipo: 'receita', nome: 'Salário 1ª quinzena', valorCentavos: 185000,
      data: '2026-11-11', quinzena: 1, categoriaId: null, orcamentoId: null, criadoEm: '2026-11-11',
    },
    {
      id: 'lan_uber', tipo: 'despesa', nome: 'Uber', valorCentavos: 2490,
      data: '2026-11-12', quinzena: 1, categoriaId: 'cat_transporte', orcamentoId: null, criadoEm: '2026-11-12',
    },
    {
      id: 'lan_cafe', tipo: 'despesa', nome: 'Café do Centro', valorCentavos: 1200,
      data: '2026-11-12', quinzena: 1, categoriaId: 'cat_outros', orcamentoId: null, criadoEm: '2026-11-12',
    },
    {
      id: 'lan_extra', tipo: 'despesa', nome: 'Supermercado Extra', valorCentavos: 1360,
      data: '2026-11-11', quinzena: 1, categoriaId: 'cat_mercado', orcamentoId: 'orc_carnes', criadoEm: '2026-11-11',
    },
    {
      id: 'lan_mercado_semana', tipo: 'despesa', nome: 'Mercado da semana', valorCentavos: 21000,
      data: '2026-11-08', quinzena: 1, categoriaId: 'cat_mercado', orcamentoId: 'orc_mercado', criadoEm: '2026-11-08',
    },
    {
      id: 'lan_churrasco', tipo: 'despesa', nome: 'Carnes para churrasco', valorCentavos: 5510,
      data: '2026-11-03', quinzena: 1, categoriaId: 'cat_carnes', orcamentoId: null, criadoEm: '2026-11-03',
    },
    {
      id: 'lan_luz', tipo: 'despesa', nome: 'Conta de luz', valorCentavos: 12000,
      data: '2026-11-05', quinzena: 1, categoriaId: 'cat_moradia', orcamentoId: null, criadoEm: '2026-11-05',
    },
    {
      id: 'lan_farmacia', tipo: 'despesa', nome: 'Farmácia São João', valorCentavos: 4590,
      data: '2026-11-11', quinzena: 1, categoriaId: 'cat_saude', orcamentoId: null, criadoEm: '2026-11-11',
    },
    {
      id: 'lan_cinema', tipo: 'despesa', nome: 'Cinema', valorCentavos: 4860,
      data: '2026-11-02', quinzena: 1, categoriaId: 'cat_lazer', orcamentoId: null, criadoEm: '2026-11-02',
    },
  ]

  const jaContados = new Map<string, number>()
  for (const item of principais) {
    if (item.categoriaId) jaContados.set(item.categoriaId, (jaContados.get(item.categoriaId) ?? 0) + 1)
  }

  const contagens: Record<string, number> = {
    cat_mercado: 24, cat_carnes: 11, cat_transporte: 18, cat_moradia: 6,
    cat_lazer: 9, cat_saude: 4, cat_educacao: 7, cat_outros: 13,
  }
  const anteriores: Omit<Lancamento, 'usuarioId'>[] = []
  for (const categoria of categorias) {
    const faltam = contagens[categoria.id] - (jaContados.get(categoria.id) ?? 0)
    for (let indice = 0; indice < faltam; indice++) {
      const mes = indice % 2 === 0 ? '10' : '09'
      const dia = String((indice % 28) + 1).padStart(2, '0')
      const data = `2026-${mes}-${dia}`
      anteriores.push({
        id: `lan_${categoria.id}_${indice}`,
        tipo: 'despesa',
        nome: `${categoria.nome} ${indice + 1}`,
        valorCentavos: 1500 + ((indice * 375) % 8500),
        data,
        quinzena: Number(dia) <= 15 ? 1 : 2,
        categoriaId: categoria.id,
        orcamentoId: null,
        criadoEm: data,
      })
    }
  }

  const orcamentos: Omit<Orcamento, 'usuarioId'>[] = [
    {
      id: 'orc_carnes', nome: 'Carnes', valorCentavos: 12500, categoriaId: 'cat_carnes',
      icone: 'food', quinzena: 1, criadoEm: '2026-11-01',
    },
    {
      id: 'orc_mercado', nome: 'Mercado', valorCentavos: 40000, categoriaId: 'cat_mercado',
      icone: 'cart', quinzena: 1, criadoEm: '2026-11-01',
    },
    {
      id: 'orc_transporte', nome: 'Transporte', valorCentavos: 15000, categoriaId: 'cat_transporte',
      icone: 'car', quinzena: 1, criadoEm: '2026-11-01',
    },
    {
      id: 'orc_contas', nome: 'Contas fixas', valorCentavos: 35000, categoriaId: 'cat_moradia',
      icone: 'zap', quinzena: 1, criadoEm: '2026-11-01',
    },
  ]

  return {
    Usuarios: [{
      id: USUARIO_ID_DEMO, nome: 'Taylor', email: 'taylor@email.com',
      senhaSalt: SAL_DEMO, senhaHash: HASH_DEMO, criadoEm: '2026-11-01',
    }],
    Categorias: categorias.map((categoria) => ({ ...categoria, usuarioId: USUARIO_ID_DEMO })),
    Lancamentos: [...principais, ...anteriores].map((lancamento) => ({ ...lancamento, usuarioId: USUARIO_ID_DEMO })),
    Orcamentos: orcamentos.map((orcamento) => ({ ...orcamento, usuarioId: USUARIO_ID_DEMO })),
    Config: [{
      id: 'config', usuarioId: USUARIO_ID_DEMO, iconePadrao: 'tag',
      iconesPreferidos: ['shopping-cart', 'utensils', 'car-front', 'tag'],
      tema: 'light', atualizadoEm: '2026-11-12',
    }],
  }
}

function gravar(registros: RegistrosMock): void {
  armazenamento().setItem(CHAVE_MOCKS, JSON.stringify(registros))
}

export function resetarMocks(): void {
  gravar(seed())
}

export function carregarMocks(): RegistrosMock {
  try {
    const bruto = armazenamento().getItem(CHAVE_MOCKS)
    if (bruto) return registrosSchema.parse(JSON.parse(bruto))
  } catch {
    armazenamento().removeItem(CHAVE_MOCKS)
  }
  const inicial = seed()
  gravar(inicial)
  return inicial
}

function lista<K extends SheetName>(aba: K): RegistrosMock[K] {
  return carregarMocks()[aba] as RegistrosMock[K]
}

export const sheetsMock = {
  bootstrap: (): Promise<BootstrapData> => {
    const registros = carregarMocks()
    return Promise.resolve(bootstrapDataSchema.parse({
      usuario: registros.Usuarios[0] ? usuarioPublico(registros.Usuarios[0]) : null,
      categorias: registros.Categorias,
      lancamentos: registros.Lancamentos,
      orcamentos: registros.Orcamentos,
      config: registros.Config[0] ?? null,
    }))
  },
  autenticar: async (email: string, senha: string) => {
    const alvo = email.trim().toLowerCase()
    const usuario = carregarMocks().Usuarios.find(
      (item) => String(item.email ?? '').trim().toLowerCase() === alvo,
    )
    if (!usuario?.senhaHash) return { valido: false }
    const calculado = await hashSenha(String(usuario.senhaSalt ?? ''), senha)
    return { valido: calculado === usuario.senhaHash }
  },
  list: <K extends SheetName>(aba: K): Promise<RegistrosPorAba[K][]> => {
    const registros = lista(aba) as unknown[]
    const itens = aba === 'Usuarios' ? (registros as Usuario[]).map(usuarioPublico) : registros
    return Promise.resolve(z.array(schemasPorAba[aba]).parse(itens) as RegistrosPorAba[K][])
  },
  upsert: async (aba: SheetName, registro: Record<string, unknown>): Promise<void> => {
    const linha = schemasPorAba[aba].parse(comUsuarioId(aba, registro)) as { id: string }
    const registros = carregarMocks() as unknown as Record<SheetName, { id: string }[]>
    if (aba === 'Usuarios') {
      const anterior = registros.Usuarios.find((item) => item.id === linha.id) as Usuario | undefined
      if (anterior) Object.assign(linha, { senhaSalt: anterior.senhaSalt, senhaHash: anterior.senhaHash })
    }
    const indice = registros[aba].findIndex((item) => item.id === linha.id)
    if (indice >= 0) registros[aba][indice] = linha
    else registros[aba].unshift(linha)
    gravar(registros as unknown as RegistrosMock)
  },
  remover: (aba: SheetName, id: string): Promise<void> => {
    const registros = carregarMocks() as unknown as Record<SheetName, { id: string }[]>
    const restantes = registros[aba].filter((item) => item.id !== id)
    if (restantes.length === registros[aba].length) return Promise.reject(new Error('Registro não encontrado.'))
    registros[aba] = restantes
    gravar(registros as unknown as RegistrosMock)
    return Promise.resolve()
  },
}

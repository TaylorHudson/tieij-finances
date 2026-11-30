import { describe, expect, it } from 'vitest'
import {
  ABAS_COM_USUARIO,
  USUARIO_ID_DEMO,
  bootstrapDataSchema,
  categoriaSchema,
  comUsuarioId,
  configSchema,
  lancamentoFormSchema,
  lancamentoSchema,
  orcamentoSchema,
  usuarioSchema,
} from './schemas'

describe('schemas', () => {
  it('aceita linhas da planilha com valores em texto', () => {
    const linha = {
      id: 'lan_1',
      tipo: 'despesa',
      nome: 'Mercado',
      valorCentavos: '12345',
      data: '2026-11-29',
      quinzena: '2',
      categoriaId: '',
      orcamentoId: null,
      criadoEm: '2026-11-29',
    }

    const resultado = lancamentoSchema.parse(linha)
    expect(resultado.valorCentavos).toBe(12345)
    expect(resultado.quinzena).toBe(2)
    expect(resultado.categoriaId).toBeNull()
  })

  it('rejeita valores negativos e datas inválidas', () => {
    expect(() =>
      lancamentoSchema.parse({
        id: 'lan_2',
        tipo: 'despesa',
        nome: 'Erro',
        valorCentavos: -1,
        data: '2026-13-01',
        quinzena: 1,
      }),
    ).toThrow()
  })

  it('converte a lista de ícones salva como JSON', () => {
    const config = configSchema.parse({
      id: 'config',
      iconePadrao: 'wallet',
      iconesPreferidos: '["wallet","cart"]',
      tema: 'light',
    })
    expect(config.iconesPreferidos).toEqual(['wallet', 'cart'])
    expect(config.tema).toBe('light')
  })

  it('valida o bootstrap completo', () => {
    const dados = bootstrapDataSchema.parse({
      usuario: { id: 'usr_1', nome: 'Ana', email: '', criadoEm: '2026-11-29' },
      categorias: [],
      lancamentos: [],
      orcamentos: [
        {
          id: 'orc_1',
          nome: 'Mercado',
      valorCentavos: 50000,
      usuarioId: USUARIO_ID_DEMO,
      categoriaId: '',
          icone: 'cart',
          quinzena: 1,
        },
      ],
      config: null,
    })
    expect(dados.orcamentos[0]?.categoriaId).toBeNull()
    expect(dados.orcamentos[0]?.usuarioId).toBe(USUARIO_ID_DEMO)
  })

  it('valida formulários com valor em centavos maior que zero', () => {
    expect(() =>
      lancamentoFormSchema.parse({
        nome: 'Café',
        valorCentavos: 0,
        data: '2026-11-29',
        quinzena: '2',
      }),
    ).toThrow()

    expect(() =>
      lancamentoFormSchema.parse({
        nome: 'Café',
        valorCentavos: -5,
        data: '2026-11-29',
        quinzena: '2',
      }),
    ).toThrow()

    expect(
      lancamentoFormSchema.parse({
        nome: 'Café',
        valorCentavos: 126530,
        data: '2026-11-29',
        quinzena: '2',
      }),
    ).toMatchObject({ valorCentavos: 126530, quinzena: '2' })
  })

  it('exige ícone e nome no orçamento', () => {
    expect(() => orcamentoSchema.parse({ id: 'o', nome: '', valorCentavos: 1, icone: '', quinzena: 1 })).toThrow()
  })
})

describe('usuarioId', () => {
  it('aplica o id do usuário demo como padrão nas quatro entidades', () => {
    expect(ABAS_COM_USUARIO).toEqual(['Categorias', 'Lancamentos', 'Orcamentos', 'Config'])
    expect(categoriaSchema.parse({ id: 'cat_1', nome: 'Carnes', icone: 'utensils' }).usuarioId).toBe(USUARIO_ID_DEMO)
    expect(lancamentoSchema.parse({
      id: 'lan_1', tipo: 'despesa', nome: 'Café', valorCentavos: 1200, data: '2026-11-29', quinzena: 1,
    }).usuarioId).toBe(USUARIO_ID_DEMO)
    expect(orcamentoSchema.parse({
      id: 'orc_1', nome: 'Carnes', valorCentavos: 12500, icone: 'utensils', quinzena: 1,
    }).usuarioId).toBe(USUARIO_ID_DEMO)
    expect(configSchema.parse({ iconePadrao: 'wallet', iconesPreferidos: [] }).usuarioId).toBe(USUARIO_ID_DEMO)
  })

  it('preserva um usuarioId explícito e rejeita texto vazio', () => {
    expect(categoriaSchema.parse({
      id: 'cat_2', usuarioId: 'usr_outro', nome: 'Carnes', icone: 'utensils',
    }).usuarioId).toBe('usr_outro')
    expect(() => categoriaSchema.parse({
      id: 'cat_3', usuarioId: '', nome: 'Carnes', icone: 'utensils',
    })).toThrow()
  })

  it('mantém Usuarios.id como usuarioId sem acrescentar a coluna na aba Usuarios', () => {
    const usuario = usuarioSchema.parse({ id: USUARIO_ID_DEMO, nome: 'Taylor' })
    expect(usuario.id).toBe(USUARIO_ID_DEMO)
    expect(usuario).not.toHaveProperty('usuarioId')
  })

  it('comUsuarioId repassa o campo nas mutações das quatro abas', () => {
    expect(comUsuarioId('Categorias', { id: 'cat_1' })).toMatchObject({ usuarioId: USUARIO_ID_DEMO })
    expect(comUsuarioId('Lancamentos', { id: 'lan_1', usuarioId: 'usr_outro' })).toMatchObject({
      usuarioId: 'usr_outro',
    })
    expect(comUsuarioId('Usuarios', { id: USUARIO_ID_DEMO })).not.toHaveProperty('usuarioId')
  })
})

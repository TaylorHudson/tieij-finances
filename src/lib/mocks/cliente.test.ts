import { beforeEach, describe, expect, it } from 'vitest'
import { CHAVE_MOCKS, SAL_DEMO, SENHA_DEMO, carregarMocks, resetarMocks, sheetsMock } from './cliente'
import { USUARIO_ID_DEMO } from '../schemas'
import { hashSenha } from '../auth'

const mapa = new Map<string, string>()

beforeEach(() => {
  mapa.clear()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    writable: true,
    value: {
      getItem: (chave: string) => mapa.get(chave) ?? null,
      setItem: (chave: string, valor: string) => void mapa.set(chave, valor),
      removeItem: (chave: string) => void mapa.delete(chave),
    },
  })
})

describe('adaptador mock', () => {
  it('persiste o seed na chave tieij-cash:mocks', () => {
    carregarMocks()
    expect(mapa.has(CHAVE_MOCKS)).toBe(true)
    expect(CHAVE_MOCKS).toBe('tieij-cash:mocks')
  })

  it('semeado com Taylor, oito categorias, quatro orçamentos e quatro ícones', async () => {
    const dados = await sheetsMock.bootstrap()
    expect(dados.usuario).toMatchObject({ id: USUARIO_ID_DEMO, nome: 'Taylor', email: 'taylor@email.com' })
    expect(dados.categorias.map((categoria) => categoria.nome)).toEqual([
      'Mercado', 'Carnes', 'Transporte', 'Moradia', 'Lazer', 'Saúde', 'Educação', 'Outros',
    ])
    expect(dados.orcamentos.map((orcamento) => orcamento.nome)).toEqual([
      'Carnes', 'Mercado', 'Transporte', 'Contas fixas',
    ])
    expect(dados.categorias.map((categoria) => categoria.icone)).toEqual([
      'shopping-cart', 'utensils', 'car-front', 'house', 'film', 'heart-pulse', 'graduation-cap', 'shapes',
    ])
    expect(dados.config?.iconesPreferidos).toEqual(['shopping-cart', 'utensils', 'car-front', 'tag'])
    expect(dados.config?.iconePadrao).toBe('tag')
  })

  it('semeado com o mesmo usuarioId em todas as entidades relacionadas', () => {
    const dados = carregarMocks()
    expect(dados.Usuarios[0]?.id).toBe(USUARIO_ID_DEMO)
    const abas = ['Categorias', 'Lancamentos', 'Orcamentos', 'Config'] as const
    for (const aba of abas) {
      expect(dados[aba].length).toBeGreaterThan(0)
      expect(new Set(dados[aba].map((item) => item.usuarioId))).toEqual(new Set([USUARIO_ID_DEMO]))
    }
  })

  it('bootstrap e list omitem salt e hash e preservam usuarioId', async () => {
    const dados = await sheetsMock.bootstrap()
    expect(Object.keys(dados.usuario ?? {})).not.toContain('usuarioId')
    expect(dados.usuario).not.toHaveProperty('senhaSalt')
    expect(dados.usuario).not.toHaveProperty('senhaHash')
    expect(dados.categorias.every((item) => item.usuarioId === USUARIO_ID_DEMO)).toBe(true)
    expect(dados.config?.usuarioId).toBe(USUARIO_ID_DEMO)
    expect((await sheetsMock.list('Usuarios'))[0]).toMatchObject({ id: USUARIO_ID_DEMO })
  })

  it('preenche e preserva usuarioId nas operações de upsert', async () => {
    await sheetsMock.upsert('Categorias', { id: 'cat_teste', nome: 'Teste', icone: 'tag' })
    expect((await sheetsMock.list('Categorias')).find((item) => item.id === 'cat_teste')?.usuarioId).toBe(USUARIO_ID_DEMO)

    await sheetsMock.upsert('Categorias', { id: 'cat_teste', usuarioId: 'usr_outro', nome: 'Teste', icone: 'tag' })
    expect((await sheetsMock.list('Categorias')).find((item) => item.id === 'cat_teste')?.usuarioId).toBe('usr_outro')
  })

  it('preserva salt e hash ao salvar o perfil sem devolvê-los', async () => {
    const usuario = (await sheetsMock.bootstrap()).usuario
    expect(usuario).toBeDefined()
    if (!usuario) return
    await sheetsMock.upsert('Usuarios', { ...usuario, nome: 'Taylor Editado' })
    expect(carregarMocks().Usuarios[0]).toMatchObject({
      id: USUARIO_ID_DEMO, nome: 'Taylor Editado', senhaSalt: SAL_DEMO,
      senhaHash: await hashSenha(SAL_DEMO, SENHA_DEMO),
    })
    expect(await sheetsMock.autenticar('taylor@email.com', SENHA_DEMO)).toEqual({ valido: true })
  })

  it('produz os saldos e orçamentos do Início do design', async () => {
    const dados = await sheetsMock.bootstrap()
    const doMes = dados.lancamentos.filter((item) => item.data.startsWith('2026-11'))
    const total = (tipo: string) => doMes
      .filter((item) => item.tipo === tipo)
      .reduce((soma, item) => soma + item.valorCentavos, 0)
    const gasto = (orcamentoId: string) => doMes
      .filter((item) => item.tipo === 'despesa' && item.orcamentoId === orcamentoId)
      .reduce((soma, item) => soma + item.valorCentavos, 0)

    expect(total('receita')).toBe(185000)
    expect(total('despesa')).toBe(60950)
    expect(total('receita') - total('despesa')).toBe(124050)
    expect(gasto('orc_carnes')).toBe(4650)
    expect(gasto('orc_mercado')).toBe(21000)
  })

  it('semeado com as linhas e limites exatos de Extrato e Planejar', async () => {
    const dados = await sheetsMock.bootstrap()
    const idsVisiveis = ['lan_pao', 'lan_uber', 'lan_cafe', 'lan_salario', 'lan_farmacia']
    const visiveis = dados.lancamentos
      .filter((item) => idsVisiveis.includes(item.id))
      .map((item) => [item.data, item.nome, item.tipo, item.valorCentavos])
      .sort((a, b) => String(b[0]).localeCompare(String(a[0])))
    expect(visiveis).toEqual([
      ['2026-11-12', 'Mercado Pão de Açúcar', 'despesa', 4650],
      ['2026-11-12', 'Uber', 'despesa', 2490],
      ['2026-11-12', 'Café do Centro', 'despesa', 1200],
      ['2026-11-11', 'Salário 1ª quinzena', 'receita', 185000],
      ['2026-11-11', 'Farmácia São João', 'despesa', 4590],
    ])
    expect(dados.orcamentos.map((orcamento) => orcamento.valorCentavos)).toEqual([12500, 40000, 15000, 35000])
  })

  it('vincula apenas as duas compras do detalhe de Carnes', async () => {
    const dados = await sheetsMock.bootstrap()
    const compras = dados.lancamentos.filter((item) => item.orcamentoId === 'orc_carnes')
    expect(compras.map((item) => [item.nome, item.data, item.valorCentavos])).toEqual([
      ['Açougue do Zé', '2026-11-12', 3290],
      ['Supermercado Extra', '2026-11-11', 1360],
    ])
  })

  it('produz as contagens de lançamentos do design', () => {
    const dados = carregarMocks()
    const contagens = new Map<string, number>()
    for (const item of dados.Lancamentos) {
      if (item.categoriaId) contagens.set(item.categoriaId, (contagens.get(item.categoriaId) ?? 0) + 1)
    }
    expect(Object.fromEntries(contagens)).toEqual({
      cat_mercado: 24, cat_carnes: 11, cat_transporte: 18, cat_moradia: 6,
      cat_lazer: 9, cat_saude: 4, cat_educacao: 7, cat_outros: 13,
    })
  })

  it('cria, atualiza e exclui com persistência entre leituras', async () => {
    const registro = {
      id: 'lan_teste', tipo: 'despesa', nome: 'Teste', valorCentavos: 1990,
      data: '2026-11-12', quinzena: 1, categoriaId: null, orcamentoId: null, criadoEm: '2026-11-12',
    }
    await sheetsMock.upsert('Lancamentos', registro)
    let itens = await sheetsMock.list('Lancamentos')
    expect(itens.some((item) => item.id === 'lan_teste')).toBe(true)

    await sheetsMock.upsert('Lancamentos', { ...registro, nome: 'Teste editado' })
    itens = await sheetsMock.list('Lancamentos')
    expect(itens.find((item) => item.id === 'lan_teste')?.nome).toBe('Teste editado')

    await sheetsMock.remover('Lancamentos', 'lan_teste')
    itens = await sheetsMock.list('Lancamentos')
    expect(itens.some((item) => item.id === 'lan_teste')).toBe(false)
    expect(mapa.has(CHAVE_MOCKS)).toBe(true)
  })

  it('valida registros com Zod antes de gravar', async () => {
    await expect(sheetsMock.upsert('Lancamentos', {
      id: 'lan_invalido', tipo: 'despesa', nome: '', valorCentavos: -1, data: '12/11/2026', quinzena: 3,
    })).rejects.toThrow()
    expect((await sheetsMock.list('Lancamentos')).some((item) => item.id === 'lan_invalido')).toBe(false)
  })

  it('restaura o seed ao redefinir', async () => {
    await sheetsMock.remover('Categorias', 'cat_mercado')
    expect((await sheetsMock.list('Categorias')).length).toBe(7)
    resetarMocks()
    expect((await sheetsMock.list('Categorias')).length).toBe(8)
  })
})

describe('autenticação no mock', () => {
  it('aceita o usuário seed com a senha padrão e devolve somente valido', async () => {
    const resposta = await sheetsMock.autenticar('taylor@email.com', SENHA_DEMO)
    expect(resposta).toEqual({ valido: true })
    expect(Object.keys(resposta)).toEqual(['valido'])
    expect(await sheetsMock.autenticar(' TAYLOR@EMAIL.COM ', SENHA_DEMO)).toEqual({ valido: true })
  })

  it('rejeita senha errada, e-mail desconhecido e campos vazios', async () => {
    expect(await sheetsMock.autenticar('taylor@email.com', 'errada')).toEqual({ valido: false })
    expect(await sheetsMock.autenticar('outro@email.com', SENHA_DEMO)).toEqual({ valido: false })
    expect(await sheetsMock.autenticar('', SENHA_DEMO)).toEqual({ valido: false })
    expect(await sheetsMock.autenticar('taylor@email.com', '')).toEqual({ valido: false })
  })

  it('guarda salt e hash, nunca a senha em texto puro', async () => {
    const usuario = carregarMocks().Usuarios[0]
    expect(usuario.senhaSalt).toBe(SAL_DEMO)
    expect(usuario.senhaHash).toBe(await hashSenha(SAL_DEMO, SENHA_DEMO))
    expect(JSON.stringify(carregarMocks())).not.toContain(SENHA_DEMO)
    expect(Object.keys(usuario)).toContain('senhaHash')
  })
})

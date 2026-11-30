import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AutenticacaoResponse } from './schemas'

const mapa = new Map<string, string>()
const url = 'https://script.example.test/exec'

beforeEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  mapa.clear()
  mapa.set('tieij-cash:token', 'jwt-de-teste')
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: {
      localStorage: {
        getItem: (chave: string) => mapa.get(chave) ?? null,
        setItem: (chave: string, valor: string) => void mapa.set(chave, valor),
        removeItem: (chave: string) => void mapa.delete(chave),
      },
    },
  })
  vi.stubEnv('VITE_APPS_SCRIPT_URL', url)
  vi.stubEnv('VITE_USE_MOCKS', 'false')
  vi.stubGlobal('navigator', { onLine: true })
})

async function carregarCliente() {
  return (await import('./sheets')).sheets
}

function responder(data: unknown) {
  return vi.fn(async () => new Response(JSON.stringify({ ok: true, data }), { status: 200 }))
}

function responderErro(code: string, message: string) {
  return vi.fn(
    async () => new Response(JSON.stringify({ ok: false, error: { code, message } }), { status: 200 }),
  )
}

describe('ação autenticar do cliente real', () => {
  it('envia e-mail e senha, aceita valido true e salva o JWT devolvido', async () => {
    const fetchMock = responder({ valido: true, token: 'jwt-assinado' })
    vi.stubGlobal('fetch', fetchMock)
    const cliente = await carregarCliente()

    const resposta: AutenticacaoResponse = await cliente.autenticar('taylor@email.com', 'demo123')
    expect(resposta).toEqual({ valido: true, token: 'jwt-assinado' })
    expect(mapa.get('tieij-cash:token')).toBe('jwt-assinado')
    expect(mapa.has('tieij-cash:sessao')).toBe(false)

    const chamada = fetchMock.mock.calls[0]
    expect(chamada).toBeDefined()
    const [alvo, init] = chamada as unknown as [string, RequestInit]
    expect(alvo).toBe(url)
    const cabecalhos = new Headers(init.headers)
    expect(cabecalhos.get('Content-Type')).toBe('text/plain;charset=UTF-8')
    expect(cabecalhos.get('Authorization')).toBeNull()
    const corpo = JSON.parse(String(init.body)) as Record<string, unknown>
    expect(corpo).toMatchObject({ action: 'autenticar' })
    expect(corpo).not.toHaveProperty('authorization')
    expect(corpo.payload).toEqual({ email: 'taylor@email.com', senha: 'demo123' })
    expect(corpo).not.toHaveProperty('sheet')
  })

  it('devolve valido false sem salvar token nem sessão', async () => {
    mapa.delete('tieij-cash:token')
    vi.stubGlobal('fetch', responder({ valido: false }))
    const cliente = await carregarCliente()

    expect(await cliente.autenticar('taylor@email.com', 'errada')).toEqual({ valido: false })
    expect(mapa.has('tieij-cash:token')).toBe(false)
    expect(mapa.has('tieij-cash:sessao')).toBe(false)
  })

  it('rejeita resposta que não contenha o campo valido', async () => {
    vi.stubGlobal('fetch', responder({ usuario: { id: 'usr_taylor' } }))
    const cliente = await carregarCliente()

    await expect(cliente.autenticar('taylor@email.com', 'demo123')).rejects.toThrow(
      'Dados retornados pelo servidor são inválidos.',
    )
  })
})

describe('autorização Bearer nas demais ações', () => {
  it('envia o Bearer somente no corpo em bootstrap, list e remove, sem header customizado', async () => {
    const bootstrap = {
      usuario: { id: 'usr_taylor', nome: 'Usuario' },
      categorias: [],
      lancamentos: [],
      orcamentos: [],
      config: null,
    }
    const fetchMock = vi.fn(async (_alvo: string, init: RequestInit) => {
      const corpo = JSON.parse(String(init.body)) as { action: string }
      const data = corpo.action === 'list' ? [] : bootstrap
      return new Response(JSON.stringify({ ok: true, data }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)
    const cliente = await carregarCliente()

    await cliente.bootstrap()
    await cliente.list('Categorias')
    await cliente.remover('Categorias', 'cat_1')

    expect(fetchMock.mock.calls).toHaveLength(3)
    for (const chamada of fetchMock.mock.calls as unknown as [string, RequestInit][]) {
      const cabecalhos = new Headers(chamada[1].headers)
      expect(cabecalhos.get('Content-Type')).toBe('text/plain;charset=UTF-8')
      expect(cabecalhos.get('Authorization')).toBeNull()
      const corpo = JSON.parse(String(chamada[1].body)) as { authorization?: string }
      expect(corpo.authorization).toBe('Bearer jwt-de-teste')
    }
  })

  it('envia usuarioId no upsert sem acrescentá-lo na aba Usuarios', async () => {
    const fetchMock = responder({})
    vi.stubGlobal('fetch', fetchMock)
    const cliente = await carregarCliente()

    await cliente.upsert('Lancamentos', {
      id: 'lan_1', tipo: 'despesa', nome: 'Café', valorCentavos: 1200,
      data: '2026-11-29', quinzena: 1, criadoEm: '2026-11-29',
    })
    await cliente.upsert('Lancamentos', {
      id: 'lan_2', tipo: 'despesa', nome: 'Café', valorCentavos: 1200,
      data: '2026-11-29', quinzena: 1, usuarioId: 'usr_outro', criadoEm: '2026-11-29',
    })
    await cliente.upsert('Usuarios', { id: 'usr_taylor', nome: 'Taylor' })

    const payloads = (fetchMock.mock.calls as unknown as [string, RequestInit][]).map((chamada) => {
      return JSON.parse(String(chamada[1].body)) as { payload: Record<string, unknown> }
    })
    expect(payloads[0]?.payload.usuarioId).toBe('usr_taylor')
    expect(payloads[1]?.payload.usuarioId).toBe('usr_outro')
    expect(payloads[2]?.payload).not.toHaveProperty('usuarioId')
  })

  it('aceita bootstrap com usuarioId nas entidades relacionadas', async () => {
    vi.stubGlobal('fetch', responder({
      usuario: { id: 'usr_taylor', nome: 'Taylor' },
      categorias: [{ id: 'cat_1', usuarioId: 'usr_taylor', nome: 'Carnes', icone: 'utensils' }],
      lancamentos: [],
      orcamentos: [],
      config: null,
    }))
    const cliente = await carregarCliente()

    const dados = await cliente.bootstrap()
    expect(dados.categorias[0]?.usuarioId).toBe('usr_taylor')
    expect(dados.usuario?.id).toBe('usr_taylor')
  })

  it('exige JWT antes de fazer a requisição e pede novo login', async () => {
    mapa.delete('tieij-cash:token')
    const fetchMock = responder({})
    vi.stubGlobal('fetch', fetchMock)
    const cliente = await carregarCliente()

    await expect(cliente.bootstrap()).rejects.toMatchObject({
      name: 'ApiError',
      codigo: 'NAO_AUTORIZADO',
      message: 'Faça login novamente.',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('traduz NAO_AUTORIZADO do servidor para a mensagem de novo login', async () => {
    vi.stubGlobal('fetch', responderErro('NAO_AUTORIZADO', 'Token inválido.'))
    const cliente = await carregarCliente()

    await expect(cliente.bootstrap()).rejects.toMatchObject({
      codigo: 'NAO_AUTORIZADO',
      message: 'Faça login novamente.',
    })
    expect(mapa.has('tieij-cash:token')).toBe(false)
  })
})

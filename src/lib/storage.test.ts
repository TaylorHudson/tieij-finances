import { beforeEach, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  chavePersistencia,
  limparSessao,
  lerModo,
  prepararModo,
  storage,
} from './storage'

const mapa = new Map<string, string>()

beforeEach(() => {
  mapa.clear()
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: {
      localStorage: {
        getItem: (chave: string) => mapa.get(chave) ?? null,
        setItem: (chave: string, valor: string) => void mapa.set(chave, String(valor)),
        removeItem: (chave: string) => void mapa.delete(chave),
        key: (indice: number) => Array.from(mapa.keys())[indice] ?? null,
        get length() {
          return mapa.size
        },
      },
    },
  })
})

describe('persistência por modo', () => {
  it('usa chaves de cache separadas para mock e real', () => {
    expect(chavePersistencia('mock')).toBe('tieij-cash:query-cache:mock')
    expect(chavePersistencia('real')).toBe('tieij-cash:query-cache:real')
  })

  it('grava o modo atual na primeira inicialização', () => {
    prepararModo('mock')
    expect(lerModo()).toBe('mock')
    expect(mapa.get('tieij-cash:modo')).toBe('mock')
  })

  it('limpa caches, JWT, sessão e mocks quando o modo muda', () => {
    prepararModo('mock')
    mapa.set('tieij-cash:query-cache', 'antigo')
    mapa.set('tieij-cash:query-cache:mock', 'mock')
    mapa.set('tieij-cash:query-cache:real', 'real')
    mapa.set('tieij-cash:query-cache:outro', 'outro')
    mapa.set('tieij-cash:token', 'jwt-antigo')
    mapa.set('tieij-cash:sessao', 'ativa')
    mapa.set('tieij-cash:mocks', 'dados-antigos')
    mapa.set('tieij-cash:tema', 'escuro')

    prepararModo('real')

    expect(lerModo()).toBe('real')
    expect(storage.lerJwt()).toBeNull()
    expect(storage.temSessao()).toBe(false)
    for (const chave of [
      'tieij-cash:query-cache',
      'tieij-cash:query-cache:mock',
      'tieij-cash:query-cache:real',
      'tieij-cash:query-cache:outro',
      'tieij-cash:mocks',
    ]) {
      expect(mapa.has(chave), chave).toBe(false)
    }
    expect(storage.lerTema()).toBe('escuro')
  })

  it('limparSessao remove token, sessão e todos os caches persistidos', () => {
    storage.salvarJwt(' jwt ')
    storage.salvarSessao()
    prepararModo('real')
    mapa.set('tieij-cash:query-cache:real', 'dados')

    limparSessao()

    expect(storage.lerJwt()).toBeNull()
    expect(storage.temSessao()).toBe(false)
    expect(mapa.has('tieij-cash:query-cache:real')).toBe(false)
    expect(mapa.get('tieij-cash:modo')).toBe('real')
  })

  it('salva o JWT sem espaços na chave de token', () => {
    storage.salvarJwt('  jwt-assinado  ')
    expect(mapa.get('tieij-cash:token')).toBe('jwt-assinado')
    expect(storage.lerJwt()).toBe('jwt-assinado')
  })

  it('separa o cache por modo e dispara a limpeza na inicialização', () => {
    const query = readFileSync(new URL('./query.ts', import.meta.url), 'utf8')
    const providers = readFileSync(new URL('../app/providers.tsx', import.meta.url), 'utf8')
    expect(query).toContain("chavePersistencia(usarMocks ? 'mock' : 'real')")
    expect(query).not.toContain('key: CHAVE_PERSISTENCIA')
    expect(providers).toContain("prepararModo(usarMocks ? 'mock' : 'real')")
  })
})

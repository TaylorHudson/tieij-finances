import { beforeAll, describe, expect, it, vi } from 'vitest'
import { createElement as h } from 'react'

beforeAll(() => {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: {
      localStorage: {
        getItem: () => null,
        setItem: () => undefined,
        removeItem: () => undefined,
      },
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    },
  })
})

describe('fluxo de login', () => {
  it('autentica com e-mail e senha e devolve erro curto quando inválido', async () => {
    const { tentarLogin } = await import('./login')

    const valido = vi.fn(async () => ({ valido: true, token: 'jwt-assinado' }))
    expect(await tentarLogin(valido, { email: ' taylor@email.com ', senha: 'demo123' })).toEqual({ ok: true })
    expect(valido).toHaveBeenCalledWith({ email: 'taylor@email.com', senha: 'demo123' })

    const invalido = vi.fn(async () => ({ valido: false }))
    expect(await tentarLogin(invalido, { email: 'taylor@email.com', senha: 'errada' })).toEqual({
      ok: false,
      erro: 'E-mail ou senha inválidos.',
    })

    expect(await tentarLogin(valido, { email: '', senha: 'demo123' })).toEqual({
      ok: false,
      erro: 'Informe o e-mail',
    })

    const quebrado = vi.fn(async () => {
      throw new Error('rede')
    })
    expect(await tentarLogin(quebrado, { email: 'taylor@email.com', senha: 'demo123' })).toEqual({
      ok: false,
      erro: 'Não foi possível entrar. Tente novamente.',
    })
  })

  it('mostra os campos de e-mail e senha mantendo o texto do design', async () => {
    const { renderToString } = await import('react-dom/server')
    const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
    const { MemoryRouter } = await import('react-router-dom')
    const { LoginPage } = await import('./LoginPage')

    const html = renderToString(
      h(
        QueryClientProvider,
        { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) },
        h(MemoryRouter, { initialEntries: ['/login'] }, h(LoginPage)),
      ),
    )

    for (const trecho of [
      'BEM-VINDO', 'Sua quinzena, no controle.', 'Despesas, receitas e orçamentos organizados a cada 15 dias.',
      'E-mail', 'Senha', 'type="email"', 'type="password"', 'placeholder="taylor@email.com"',
      'placeholder="••••••••"', 'lucide-mail', 'lucide-lock', 'Entrar',
    ]) {
      expect(html, trecho).toContain(trecho)
    }
    expect(html).not.toContain('demo123')
  })

  it('só cria sessão e navega quando valido é true', async () => {
    const { readFileSync } = await import('node:fs')
    const fonte = readFileSync(new URL('./LoginPage.tsx', import.meta.url), 'utf8')
    expect(fonte).toContain('if (!resultado.ok)')
    const trechoAposValidacao = fonte.slice(fonte.indexOf('if (!resultado.ok)'))
    expect(trechoAposValidacao).toContain('!usarMocks && !storage.lerJwt()')
    expect(trechoAposValidacao).toContain('storage.salvarSessao()')
    expect(trechoAposValidacao).toContain("navigate('/', { replace: true })")
    expect(fonte).toContain('(valores) => autenticar.mutateAsync(valores)')
    expect(fonte).not.toContain('localStorage.setItem')
  })
})

import { beforeAll, describe, expect, it, vi } from 'vitest'
import { createElement as h, type ReactElement } from 'react'

beforeAll(() => {
  vi.stubEnv('VITE_USE_MOCKS', 'true')
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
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

function texto(markup: string): string {
  return markup
    .replace(/<[^>]+>/g, '')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
}

function textoFormulario(markup: string): string {
  return texto(markup.replace(/<input\b[^>]*\bvalue="([^"]*)"[^>]*>/g, (_tag, valor: string) => ` ${valor} `))
}

function expectEmOrdem(nome: string, alvo: string, trechos: string[]) {
  let anterior = -1
  for (const trecho of trechos) {
    const posicao = alvo.indexOf(trecho, anterior + 1)
    expect(posicao, `${nome}: "${trecho}"`).toBeGreaterThan(anterior)
    anterior = posicao
  }
}

async function renderizar(caminho: string, rota: string, comNav = false) {
  const { renderToString } = await import('react-dom/server')
  const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
  const { MemoryRouter, Route, Routes } = await import('react-router-dom')
  const { queryKeys } = await import('../lib/query')
  const { sheetsMock } = await import('../lib/mocks/cliente')
  const { StatusBar } = await import('../components/StatusBar')
  const { BottomNav } = await import('../components/BottomNav')
  const { DetalheOrcamentoPage } = await import('./orcamentos/DetalheOrcamentoPage')
  const { AjustesPage } = await import('./ajustes/AjustesPage')
  const { PerfilPage } = await import('./perfil/PerfilPage')

  const dados = await sheetsMock.bootstrap()
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(queryKeys.bootstrap, dados)

  const paginas: Record<string, () => ReactElement> = {
    '/orcamentos/:id': DetalheOrcamentoPage,
    '/ajustes': AjustesPage,
    '/perfil': PerfilPage,
  }
  const Pagina = paginas[caminho]

  return renderToString(
    h(
      QueryClientProvider,
      { client },
      h(
        MemoryRouter,
        { initialEntries: [rota] },
        h(StatusBar),
        h(Routes, null, h(Route, { path: caminho, element: h(Pagina) })),
        comNav ? h(BottomNav) : null,
      ),
    ),
  )
}

describe('fidelidade dos ajustes aprovados', () => {
  it('Orçamento segue o alvo literal do Pencil', async () => {
    const html = await renderizar('/orcamentos/:id', '/orcamentos/orc_carnes')
    const alvo = texto(html)

    expectEmOrdem('Orçamento', alvo, [
      '9:41', 'Carnes', '1ª quinzena · 01–15 nov', '2 compras', 'Restante do planejamento',
      'R$ 78,50', 'de R$ 125,00 planejados', 'R$ 46,50 gastos', '37% utilizado',
      'Gasto', 'R$ 46,50', 'Restam', '4 dias', 'Por dia', 'R$ 19,62',
      'Compras', '2', 'Açougue do Zé', 'Hoje · 12 nov', '- R$ 32,90',
      'Supermercado Extra', 'Ontem · 11 nov', '- R$ 13,60',
    ])

    for (const trecho of [
      '01–15 nov · Carnes', 'lucide-trash-2', 'Sem compras ainda', 'Adicionar', 'Salvar Compra',
    ]) {
      expect(alvo, trecho).not.toContain(trecho)
    }
    expect(html).not.toContain('lucide-trash-2')
    expect(alvo.indexOf('de R$ 125,00 planejados')).toBeLessThan(alvo.indexOf('R$ 46,50 gastos'))

    const valoresVermelhos = [...html.matchAll(/<span class="shrink-0 text-sm font-bold text-vermelho">([\s\S]*?)<\/span>/g)]
      .map((correspondencia) => texto(correspondencia[1]))
    expect(valoresVermelhos).toEqual(['- R$ 32,90', '- R$ 13,60'])
    expect(html.match(/rounded-\[12px\] bg-brand-soft text-brand/g) ?? []).toHaveLength(2)

    for (const classe of [
      'lucide-arrow-left', 'lucide-pencil', 'lucide-calendar-days', 'lucide-utensils',
      'lucide-beef', 'lucide-shopping-basket', 'size-[18px]', 'size-4',
      'size-[13px]', 'width:17px', 'width:34px', 'rounded-[20px]', 'h-[27px]', 'w-[165px]',
      'w-[80px]', 'whitespace-nowrap', 'rounded-[24px]', 'gap-3', 'p-5', 'h-[6px]', 'bg-white/[0.18]',
      'bg-white/[0.15]', 'bg-white/[0.2]', 'rounded-[18px]', 'bg-faixa', 'min-height:60px',
    ]) {
      expect(html, `Orçamento: ${classe}`).toContain(classe)
    }
  })

  it('Ajustes segue o alvo literal do Pencil', async () => {
    const html = await renderizar('/ajustes', '/ajustes', true)
    const alvo = texto(html)

    expectEmOrdem('Ajustes', alvo, [
      '9:41', 'Ajustes', 'Aparência, categorias e ícones do app.', 'Perfil',
      'Nome, e-mail e senha', 'PERSONALIZAÇÃO', 'Aparência', 'Tema, cores e densidade',
      'Categorias', 'Criar, editar e excluir', 'Ícones', 'Escolha os símbolos dos cartões',
      'Sair', 'tieij.cash · v0.3.0', 'Início', 'Extrato', 'Planejar', 'Ajustes',
    ])

    for (const trecho of [
      'Modo demonstração ativo', 'Os dados ficam apenas neste navegador', 'docs/MOCK_MODE.md',
      'Redefinir dados da demonstração', 'tieij-cash', 'lucide-wallet',
      'lucide-palette', 'lucide-folder-tree', 'lucide-layout-grid',
      'Taylor', 'Uso pessoal • neste dispositivo',
    ]) {
      expect(alvo, trecho).not.toContain(trecho)
    }

    for (const classe of [
      'lucide-chevron-right', 'lucide-user', 'lucide-sun', 'lucide-tags', 'lucide-sparkles', 'lucide-log-out',
      'lucide-house', 'lucide-receipt-text', 'lucide-target', 'lucide-settings-2', 'lucide-plus',
      'text-[27px]', 'text-[12px]', 'tracking-[-0.5px]',
      'h-14', 'rounded-[16px]', 'h-[58px]', 'px-[14px]', 'py-1',
      'tracking-[0.8px]', 'sombra-tabbar', 'sombra-fab', 'bg-brand-soft', '-top-5',
    ]) {
      expect(html, `Ajustes: ${classe}`).toContain(classe)
    }
    for (const classe of ['sombra-verde', 'bg-white/[0.14]', 'h-[90px]', 'size-[54px]', 'rounded-[27px]']) {
      expect(html, `Ajustes: ${classe}`).not.toContain(classe)
    }
  })

  it('Perfil usa exatamente "Salvar Perfil"', async () => {
    const html = await renderizar('/perfil', '/perfil')
    const alvo = textoFormulario(html)

    expectEmOrdem('Perfil', alvo, [
      '9:41', 'Perfil', 'T', 'Taylor', 'Uso pessoal • neste dispositivo',
      'DADOS PESSOAIS', 'Nome', 'Taylor', 'E-mail', 'taylor@email.com',
      'Senha', '••••••••', 'Salvar Perfil',
    ])

    for (const trecho of [
      'Gerenciado fora do aplicativo.', 'Não é possível alterar a senha nesta versão.',
      'Salvar Dados Perfil', 'Salvar  Perfil', 'lucide-lock-keyhole',
    ]) {
      expect(alvo, trecho).not.toContain(trecho)
    }
    expect(html.split('Salvar Perfil').length - 1).toBe(1)

    for (const classe of [
      'lucide-chevron-left', 'lucide-lock', 'size-[18px]', 'size-[14px]', 'rounded-[20px]',
      'text-[20px]', 'gap-2', 'p-5', 'size-16', 'text-[28px]', 'text-[10px]',
      'tracking-[1.1px]', 'h-[48px]', 'bg-campo', 'border-brand', 'h-[54px]',
      'rounded-[16px]', 'sombra-cta-verde',
    ]) {
      expect(html, `Perfil: ${classe}`).toContain(classe)
    }
  })
})

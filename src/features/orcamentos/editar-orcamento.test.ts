import { beforeAll, describe, expect, it } from 'vitest'
import { createElement as h } from 'react'
import { readFileSync } from 'node:fs'
import { USUARIO_ID_DEMO } from '../../lib/schemas'

beforeAll(() => {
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

function emOrdem(alvo: string, trechos: string[]): boolean {
  let anterior = -1
  for (const trecho of trechos) {
    const posicao = alvo.indexOf(trecho, anterior + 1)
    if (posicao <= anterior) return false
    anterior = posicao
  }
  return true
}

async function renderizarEditar() {
  const { renderToString } = await import('react-dom/server')
  const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
  const { MemoryRouter, Route, Routes } = await import('react-router-dom')
  const { queryKeys } = await import('../../lib/query')
  const { sheetsMock } = await import('../../lib/mocks/cliente')
  const { StatusBar } = await import('../../components/StatusBar')
  const { EditarOrcamentoPage } = await import('./EditarOrcamentoPage')

  const dados = await sheetsMock.bootstrap()
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(queryKeys.bootstrap, dados)

  return renderToString(
    h(
      QueryClientProvider,
      { client },
      h(
        MemoryRouter,
        { initialEntries: ['/orcamentos/orc_carnes/editar'] },
        h(StatusBar),
        h(
          Routes,
          null,
          h(Route, { path: '/orcamentos/:id/editar', element: h(EditarOrcamentoPage) }),
        ),
      ),
    ),
  )
}

describe('edição de orçamento', () => {
  it('Editar abre a tela dedicada de edição', async () => {
    const detalhe = readFileSync(
      new URL('./DetalheOrcamentoPage.tsx', import.meta.url),
      'utf8',
    )
    const router = readFileSync(new URL('../../app/router.tsx', import.meta.url), 'utf8')

    expect(detalhe).toContain('onClick={() => navigate(`/orcamentos/${orcamento.id}/editar`)}')
    expect(detalhe).toContain('aria-label="Editar orçamento"')
    expect(detalhe).not.toContain('Salvar alterações')
    expect(router).toContain("{ path: 'orcamentos/:id/editar', element: <EditarOrcamentoPage /> }")
  })

  it('mostra o título, os dados do orçamento e o CTA Salvar Orçamento', async () => {
    const html = await renderizarEditar()
    const alvo = textoFormulario(html)
    expect(emOrdem(alvo, [
      '9:41', 'Editar Orçamento', 'Quanto você quer planejar?', 'R$ 125,00',
      'Nome do orçamento', 'Carnes', 'Ícone (opcional)', 'Comida', 'Mercado',
      'Transporte', 'Casa', 'Saúde', 'Lazer', 'Educação', 'Outros',
      'Quinzena', '1ª quinzena', '01–15 nov', '2ª quinzena', '16–30 nov',
      'Salvar Orçamento',
    ])).toBe(true)

    expect(html).toContain('value="R$ 125,00"')
    expect(html).toContain('value="Carnes"')
    expect(html).toContain('lucide-pencil')
    expect(html).toContain('sombra-cta-verde')
    expect(html.split('Salvar Orçamento').length - 1).toBe(1)
    expect(html.match(/aria-pressed="true"/g) ?? []).toHaveLength(2)

    const botaoComida = html.match(/<button\b[^>]*aria-label="Comida"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? ''
    expect(botaoComida).toContain('aria-pressed="true"')
    expect(botaoComida).toContain('lucide-utensils')

    const botaoCta = html.match(/<button\b[^>]*type="submit"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? ''
    expect(botaoCta).not.toContain('lucide-')
  })

  it('persiste a edição e volta para o detalhe do orçamento', async () => {
    const { sheetsMock } = await import('../../lib/mocks/cliente')
    const { registroOrcamentoEditado } = await import('./EditarOrcamentoPage')
    const fonte = readFileSync(new URL('./EditarOrcamentoPage.tsx', import.meta.url), 'utf8')

    const original = (await sheetsMock.list('Orcamentos')).find((item) => item.id === 'orc_carnes')
    expect(original).toBeDefined()
    if (!original) return

    const registro = registroOrcamentoEditado(original, {
      nome: 'Carnes da semana',
      valorCentavos: 15000,
      icone: 'shopping-cart',
      quinzena: '2',
      categoriaId: 'cat_carnes',
    })
    expect(registro.id).toBe('orc_carnes')
    expect(registro.usuarioId).toBe(USUARIO_ID_DEMO)
    expect(registro.nome).toBe('Carnes da semana')
    expect(registro.valorCentavos).toBe(15000)
    expect(registro.icone).toBe('shopping-cart')
    expect(registro.quinzena).toBe(2)

    try {
      await sheetsMock.upsert('Orcamentos', registro)
      const salvo = (await sheetsMock.bootstrap()).orcamentos.find((item) => item.id === 'orc_carnes')
      expect(salvo?.nome).toBe('Carnes da semana')
      expect(salvo?.valorCentavos).toBe(15000)
    } finally {
      await sheetsMock.upsert('Orcamentos', original)
    }

    expect(fonte).toContain('await salvar.mutateAsync({')
    expect(fonte).toContain('navigate(`/orcamentos/${id}`)')
    expect(fonte).toContain("aba: 'Orcamentos'")
  })

  it('remove a navegação inferior na tela de edição', async () => {
    const { renderToString } = await import('react-dom/server')
    const { MemoryRouter } = await import('react-router-dom')
    const { Layout } = await import('../../components/Layout')

    const html = renderToString(
      h(MemoryRouter, { initialEntries: ['/orcamentos/orc_carnes/editar'] }, h(Layout)),
    )
    expect(html).toContain('pb-6')
    expect(html).not.toContain('Início')
    expect(html).not.toContain('lucide-plus')
  })
})

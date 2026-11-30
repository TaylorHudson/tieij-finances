import { beforeAll, describe, expect, it, vi } from 'vitest'
import { createElement as h } from 'react'
import { readFileSync } from 'node:fs'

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

describe('textos das telas', () => {
  it('Extrato e Planejar no modo mock', async () => {
    const { renderToString } = await import('react-dom/server')
    const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
    const { MemoryRouter } = await import('react-router-dom')
    const { queryKeys } = await import('../lib/query')
    const { sheetsMock } = await import('../lib/mocks/cliente')
    const { ExtratoPage } = await import('./lancamentos/ExtratoPage')
    const { PlanejarPage } = await import('./orcamentos/PlanejarPage')
    const { BottomNav } = await import('../components/BottomNav')

    const dados = await sheetsMock.bootstrap()
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    client.setQueryData(queryKeys.bootstrap, dados)

    const render = (Pagina: typeof ExtratoPage, rota: string) =>
      renderToString(
        h(
          QueryClientProvider,
          { client },
          h(MemoryRouter, { initialEntries: [rota] }, h(Pagina), h(BottomNav)),
        ),
      )

    const extratoHtml = render(ExtratoPage, '/extrato')
    const planejarHtml = render(PlanejarPage, '/planejar')
    const extrato = texto(extratoHtml)
    const planejar = texto(planejarHtml)

    const alvoExtrato = [
      'Extrato', 'Novembro de 2026', '1ª quinzena', '2ª quinzena', 'Entradas',
      '+ R$ 1.850,00', 'Saídas', '- R$ 609,50', 'Tudo', 'Despesas', 'Receitas', 'Hoje',
      '· 12 nov', 'Mercado Pão de Açúcar', 'Carnes', '- R$ 46,50', 'Uber', 'Transporte',
      '- R$ 24,90', 'Café do Centro', 'Alimentação', '- R$ 12,00', 'Ontem', '· 11 nov',
      'Salário 1ª quinzena', 'Recebido', '+ R$ 1.850,00', 'Farmácia São João', 'Saúde',
      '- R$ 45,90', 'Início', 'Extrato', 'Planejar', 'Ajustes',
    ]
    const alvoPlanejar = [
      'Planejar', 'Distribua seu salário entre as quinzenas.', '1ª quinzena', 'Atual',
      '01–15 nov', 'R$ 1.240,50', 'disponível', '33% usado', '2ª quinzena', '16–30 nov',
      'R$ 0,00', 'aguardando salário', 'Ainda não iniciada', 'Orçamentos',
      'Planejado na quinzena', 'R$ 1.025,00', '83% do salário', 'R$ 215,50 livre', 'Carnes',
      '1ª quinzena · 4 compras', 'R$ 78,50', 'restante', 'R$ 46,50 de R$ 125,00', '37%',
      'Mercado', '1ª quinzena · 6 compras', 'R$ 190,00', 'R$ 210,00 de R$ 400,00', '53%',
      'Transporte', '1ª quinzena · 8 corridas', 'R$ 66,00', 'R$ 84,00 de R$ 150,00', '56%',
      'Contas fixas', '1ª quinzena · 3 contas', 'R$ 0,00', 'pago',
      'R$ 350,00 de R$ 350,00', '100%', 'Novo orçamento', 'Início', 'Extrato', 'Planejar', 'Ajustes',
    ]

    for (const [nome, html, alvo] of [
      ['Extrato', extrato, alvoExtrato],
      ['Planejar', planejar, alvoPlanejar],
    ] as const) {
      let anterior = -1
      for (const trecho of alvo) {
        const posicao = html.indexOf(trecho, anterior + 1)
        expect(posicao, `${nome}: "${trecho}"`).toBeGreaterThan(anterior)
        anterior = posicao
      }
    }

    for (const trecho of [
      'Açougue do Zé', 'Supermercado Extra', 'Mercado da semana', 'Conta de luz',
      'Carnes para churrasco', 'Cinema', '· 10 nov', '· 8 nov', '· 5 nov', '· 3 nov', '· 2 nov',
      'Filtrar por', 'Excluir lançamento', 'Cancelar', 'Excluir', 'Nenhum lançamento',
    ]) {
      expect(extrato).not.toContain(trecho)
    }
    for (const trecho of [
      '42% usado', 'R$ 525,00', '42% do salário', 'R$ 715,50 livre', 'restantes',
      'gastos', 'Nenhum orçamento',
    ]) {
      expect(planejar).not.toContain(trecho)
    }

    for (const classe of [
      'lucide-sliders-horizontal', 'lucide-shopping-cart', 'lucide-car-front',
      'lucide-coffee', 'lucide-wallet', 'lucide-pill', 'lucide-house',
      'lucide-receipt-text', 'lucide-target', 'lucide-settings-2',
      'bg-ambar-soft', 'text-ambar', 'bg-vermelho-soft', 'text-vermelho',
    ]) {
      expect(extratoHtml, `Extrato: ${classe}`).toContain(classe)
    }
    for (const trecho of [
      'lucide-calendar-days', 'lucide-utensils', 'lucide-shopping-cart',
      'lucide-car-front', 'lucide-zap', 'lucide-chevron-right', 'gradiente-principal',
      'width:46px', 'width:258px', 'width:106px', 'width:151px', 'width:160px', 'width:286px',
      'h-[176px]', 'top-[100px]', '-top-5', 'sombra-cta',
    ]) {
      expect(planejarHtml, `Planejar: ${trecho}`).toContain(trecho)
    }
  })

  it('botão + navega diretamente para Novo lançamento sem bottom sheet', async () => {
    const { renderToString } = await import('react-dom/server')
    const { MemoryRouter } = await import('react-router-dom')
    const { BottomNav } = await import('../components/BottomNav')
    const { readFileSync } = await import('node:fs')

    for (const rota of ['/', '/extrato', '/planejar', '/ajustes']) {
      const html = renderToString(h(MemoryRouter, { initialEntries: [rota] }, h(BottomNav)))
      for (const trecho of [
        'O que você quer registrar?', 'Nova despesa', 'Nova receita', 'Nova categoria', 'Fechar',
      ]) {
        expect(html, `${rota}: ${trecho}`).not.toContain(trecho)
      }
      for (const trecho of ['aria-label="Novo"', 'size-14', 'sombra-fab', 'rounded-full']) {
        expect(html, `${rota}: ${trecho}`).toContain(trecho)
      }
    }

    const fonte = readFileSync(new URL('../components/BottomNav.tsx', import.meta.url), 'utf8')
    expect(fonte).toContain("onClick={() => navigate('/lancamentos/novo')}")
    expect(fonte).not.toContain('<Modal')
    expect(fonte).not.toContain('setAberto')
  })

  it('formulários de lançamento, receita e orçamento no modo mock', async () => {
    const { renderToString } = await import('react-dom/server')
    const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
    const { MemoryRouter } = await import('react-router-dom')
    const { queryKeys } = await import('../lib/query')
    const { sheetsMock } = await import('../lib/mocks/cliente')
    const { NovoLancamentoPage } = await import('./lancamentos/NovoLancamentoPage')
    const { NovoOrcamentoPage } = await import('./orcamentos/NovoOrcamentoPage')

    const dados = await sheetsMock.bootstrap()
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    client.setQueryData(queryKeys.bootstrap, dados)

    const render = (Pagina: typeof NovoLancamentoPage | typeof NovoOrcamentoPage, rota: string) =>
      renderToString(
        h(
          QueryClientProvider,
          { client },
          h(MemoryRouter, { initialEntries: [rota] }, h(Pagina)),
        ),
      )

    const htmlLancamento = render(NovoLancamentoPage, '/lancamentos/novo')
    const htmlReceita = render(NovoLancamentoPage, '/receitas/nova')
    const htmlOrcamento = render(NovoOrcamentoPage, '/orcamentos/novo')
    const lancamento = textoFormulario(htmlLancamento)
    const receita = textoFormulario(htmlReceita)
    const orcamento = textoFormulario(htmlOrcamento)

    const alvoLancamento = [
      'Novo lançamento', 'Despesa', 'Receita', 'Valor da despesa', 'R$ 0,00', 'Nome',
      'Categoria (opcional)', 'Mercado', 'Carnes', 'Transporte', 'Moradia',
      'Lazer', 'Saúde', 'Educação', 'Outros', 'Orçamento (opcional)', 'Sem orçamento', 'Carnes',
      'Mercado', 'Transporte', 'Contas fixas',
      'Quinzena', '1ª quinzena', '01–15 nov', '2ª quinzena', '16–30 nov', 'Salvar Despesa',
    ]
    const alvoReceita = [
      'Nova receita', 'Despesa', 'Receita', 'Valor da receita', 'R$ 1.850,00', 'Nome',
      'Salário 1ª quinzena', 'Quinzena', '1ª quinzena', '01–15 nov', '2ª quinzena', '16–30 nov',
      'Repetir todo mês', 'Entra automaticamente na 1ª quinzena', 'Salvar Receita',
    ]
    const alvoOrcamento = [
      'Novo orçamento', 'Quanto você quer planejar?', 'R$ 125,00', 'Nome do orçamento',
      'Carnes', 'Ícone (opcional)', 'Comida', 'Mercado', 'Transporte', 'Casa', 'Saúde', 'Lazer',
      'Educação', 'Outros', 'Quinzena', '1ª quinzena', '01–15 nov', '2ª quinzena', '16–30 nov',
      'Salvar Orçamento',
    ]

    for (const [nome, html, alvo] of [
      ['Novo lançamento', lancamento, alvoLancamento],
      ['Nova receita', receita, alvoReceita],
      ['Novo orçamento', orcamento, alvoOrcamento],
    ] as const) {
      let anterior = -1
      for (const trecho of alvo) {
        const posicao = html.indexOf(trecho, anterior + 1)
        expect(posicao, `${nome}: "${trecho}"`).toBeGreaterThan(anterior)
        anterior = posicao
      }
    }

    const secaoOrcamento = lancamento.slice(
      lancamento.indexOf('Orçamento (opcional)'),
      lancamento.indexOf('Quinzena'),
    )
    expect(secaoOrcamento).toContain('Sem orçamento')
    expect(secaoOrcamento).toContain('Carnes')
    expect(secaoOrcamento).toContain('Mercado')
    expect(secaoOrcamento).toContain('Transporte')
    expect(secaoOrcamento).toContain('Contas fixas')

    for (const trecho of [
      'lucide-arrow-up-right', 'lucide-arrow-down-left', 'lucide-check', 'bg-brand',
      'sombra-cta-verde', 'font-size:40px', 'text-[12px]', 'rounded-[20px]', 'border-[1.5px]',
      'value="R$ 0,00"', 'placeholder="Ex.: Mercado da semana"', 'name="nome"',
    ]) {
      expect(htmlLancamento, `Novo lançamento: ${trecho}`).toContain(trecho)
    }
    expect(htmlLancamento).not.toContain('gradiente-principal')
    expect(htmlLancamento).not.toContain('sombra-cta-receita')

    for (const trecho of [
      'lucide-arrow-up-right', 'lucide-arrow-down-left', 'lucide-repeat', 'lucide-check',
      'sombra-cta-receita', 'text-[#0B7A55]', 'justify-end', 'sombra-knob',
      'value="R$ 1.850,00"', 'value="Salário 1ª quinzena"',
    ]) {
      expect(htmlReceita, `Nova receita: ${trecho}`).toContain(trecho)
    }
    for (const trecho of ['Categoria (opcional)', 'Orçamento (opcional)', 'sombra-cta-verde']) {
      expect(htmlReceita).not.toContain(trecho)
    }

    for (const trecho of [
      'lucide-utensils', 'lucide-shopping-cart', 'lucide-car-front', 'lucide-house',
      'lucide-heart-pulse', 'lucide-gamepad-2', 'lucide-graduation-cap', 'lucide-sparkles',
      'lucide-pencil', 'sombra-cta-verde', 'font-size:38px', 'h-[70px]',
      'value="R$ 125,00"', 'value="Carnes"',
    ]) {
      expect(htmlOrcamento, `Novo orçamento: ${trecho}`).toContain(trecho)
    }
    for (const trecho of ['lucide-tag', 'Etiqueta', '>Carro<', 'lucide-repeat']) {
      expect(htmlOrcamento).not.toContain(trecho)
    }
  })

  it('oculta categorias quando nenhuma foi criada e mostra todos os orçamentos', async () => {
    const { renderToString } = await import('react-dom/server')
    const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
    const { MemoryRouter } = await import('react-router-dom')
    const { queryKeys } = await import('../lib/query')
    const { sheetsMock } = await import('../lib/mocks/cliente')
    const { NovoLancamentoPage } = await import('./lancamentos/NovoLancamentoPage')

    const dados = await sheetsMock.bootstrap()
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    client.setQueryData(queryKeys.bootstrap, { ...dados, categorias: [] })
    const html = renderToString(
      h(
        QueryClientProvider,
        { client },
        h(MemoryRouter, { initialEntries: ['/lancamentos/novo'] }, h(NovoLancamentoPage)),
      ),
    )
    const alvo = textoFormulario(html)

    expect(alvo).not.toContain('Categoria (opcional)')
    expect(alvo).toContain('Orçamento (opcional)')
    for (const nome of ['Carnes', 'Mercado', 'Transporte', 'Contas fixas']) {
      expect(alvo, nome).toContain(nome)
    }
    expect(alvo).toContain('R$ 0,00')
    expect(html).toContain('placeholder="Ex.: Mercado da semana"')
    expect(html).not.toContain('Categoria (opcional)')
  })

  it('Planejar alterna a quinzena selecionada e filtra lançamentos e orçamentos', () => {
    const fonte = readFileSync(new URL('./orcamentos/PlanejarPage.tsx', import.meta.url), 'utf8')
    expect(fonte).toContain('onClick={() => setQuinzena(2)}')
    expect(fonte).toContain('primeiraAtiva')
    expect(fonte).toContain('segundaAtiva')
    expect(fonte).toContain('item.quinzena === q')
    expect(fonte).toContain('orcamento.quinzena === q')
    expect(fonte).toContain('Nenhum orçamento na')
  })

  it('Layout mantém barra inferior nas telas existentes e a remove nos formulários', async () => {
    const { renderToString } = await import('react-dom/server')
    const { MemoryRouter } = await import('react-router-dom')
    const { Layout } = await import('../components/Layout')

    const render = (rota: string) =>
      renderToString(h(MemoryRouter, { initialEntries: [rota] }, h(Layout)))

    for (const rota of ['/lancamentos/novo', '/receitas/nova', '/orcamentos/novo']) {
      const html = render(rota)
      expect(html, rota).toContain('pb-6')
      expect(html, rota).not.toContain('Início')
      expect(html, rota).not.toContain('lucide-plus')
    }

    const extrato = render('/extrato')
    expect(extrato).toContain('pb-[112px]')
    expect(extrato).toContain('Início')
    expect(render('/')).toContain('pb-[88px]')
    expect(render('/planejar')).toContain('pb-[216px]')
  })
})

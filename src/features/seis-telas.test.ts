import { beforeAll, describe, expect, it } from 'vitest'
import { createElement as h, type ReactElement } from 'react'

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

function quantas(alvo: string, trecho: string): number {
  return alvo.split(trecho).length - 1
}

function ultimoBotao(html: string): string {
  const botoes = html.match(/<button\b[\s\S]*?<\/button>/g) ?? []
  return botoes[botoes.length - 1] ?? ''
}

async function renderizar(caminho: string, rota: string) {
  const { renderToString } = await import('react-dom/server')
  const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
  const { MemoryRouter, Route, Routes } = await import('react-router-dom')
  const { queryKeys } = await import('../lib/query')
  const { sheetsMock } = await import('../lib/mocks/cliente')
  const { StatusBar } = await import('../components/StatusBar')
  const { PerfilPage } = await import('./perfil/PerfilPage')
  const { AparenciaPage } = await import('./ajustes/AparenciaPage')
  const { CategoriasPage } = await import('./categorias/CategoriasPage')
  const { IconesPage } = await import('./ajustes/IconesPage')
  const { CategoriaFormPage } = await import('./categorias/CategoriaFormPage')
  const { EscolherIconePage } = await import('./categorias/EscolherIconePage')

  const paginas: Record<string, () => ReactElement> = {
    '/perfil': PerfilPage,
    '/ajustes/aparencia': AparenciaPage,
    '/ajustes/categorias': CategoriasPage,
    '/ajustes/icones': IconesPage,
    '/categorias/nova': CategoriaFormPage,
    '/categorias/nova/icone': EscolherIconePage,
  }
  const Pagina = paginas[caminho]
  const dados = await sheetsMock.bootstrap()
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(queryKeys.bootstrap, dados)

  return renderToString(
    h(
      QueryClientProvider,
      { client },
      h(
        MemoryRouter,
        { initialEntries: [rota] },
        h(StatusBar, { compacta: rota !== '/perfil' }),
        h(Routes, null, h(Route, { path: caminho, element: h(Pagina) })),
      ),
    ),
  )
}

describe('fidelidade literal das seis telas selecionadas', () => {
  it('trata as 67 divergências e mantém "Salvar Perfil" com um espaço', async () => {
    const htmlPerfil = await renderizar('/perfil', '/perfil')
    const htmlAparencia = await renderizar('/ajustes/aparencia', '/ajustes/aparencia')
    const htmlCategorias = await renderizar('/ajustes/categorias', '/ajustes/categorias')
    const htmlIcones = await renderizar('/ajustes/icones', '/ajustes/icones')
    const htmlCategoria = await renderizar('/categorias/nova', '/categorias/nova')
    const htmlEscolher = await renderizar('/categorias/nova/icone', '/categorias/nova/icone')

    const perfil = textoFormulario(htmlPerfil)
    const aparencia = texto(htmlAparencia)
    const categorias = texto(htmlCategorias)
    const icones = textoFormulario(htmlIcones)
    const categoria = textoFormulario(htmlCategoria)
    const escolher = textoFormulario(htmlEscolher)

    const verificacoes: { nome: string; ok: boolean }[] = []
    const conferir = (nome: string, ok: boolean) => verificacoes.push({ nome, ok })

    conferir('Perfil: status bar 13/600', htmlPerfil.includes('text-[13px]'))
    conferir('Perfil: back chevron-left 18', htmlPerfil.includes('lucide-chevron-left') && htmlPerfil.includes('size-[18px]'))
    conferir('Perfil: título PJS 20 bold', htmlPerfil.includes('text-[20px]'))
    conferir('Perfil: hero 135 graus radius24 padding20 gap8', emOrdem(htmlPerfil, ['gradiente-principal', 'rounded-[24px]', 'p-5', 'gap-2']))
    conferir('Perfil: avatar 64 stroke #FFFFFF3D', htmlPerfil.includes('size-16') && htmlPerfil.includes('border-white/[0.24]') && htmlPerfil.includes('bg-white/[0.14]'))
    conferir('Perfil: meta #FFFFFFB8', htmlPerfil.includes('text-[#FFFFFFB8]'))
    conferir('Perfil: DADOS PESSOAIS 10/700 ls1.1', htmlPerfil.includes('tracking-[1.1px]'))
    conferir('Perfil: inputs 48 radius12', htmlPerfil.includes('h-[48px]') && htmlPerfil.includes('rounded-[12px]'))
    conferir('Perfil: Nome branco com stroke verde', htmlPerfil.includes('border-brand'))
    conferir('Perfil: e-mail e senha campo com lock 14 faint', quantas(htmlPerfil, 'lucide-lock') === 2 && htmlPerfil.includes('size-[14px]'))
    conferir('Perfil: CTA exato "Salvar Perfil" sem ícone', quantas(perfil, 'Salvar Perfil') === 1 && !perfil.includes('Salvar  Perfil') && htmlPerfil.includes('h-[54px]') && htmlPerfil.includes('rounded-[16px]') && htmlPerfil.includes('sombra-cta-verde') && !ultimoBotao(htmlPerfil).includes('lucide-'))

    conferir('Aparência: status bar compacta 12/600', htmlAparencia.includes('text-[12px]'))
    conferir('Aparência: back chevron-left 18 e título 20', htmlAparencia.includes('lucide-chevron-left') && htmlAparencia.includes('text-[20px]'))
    conferir('Aparência: intro Inter 12 muted', aparencia.includes('Escolha o tema do app neste aparelho.') && htmlAparencia.includes('text-[12px]'))
    conferir('Aparência: card radius20 stroke padding [6,14]', htmlAparencia.includes('rounded-[20px]') && htmlAparencia.includes('px-[14px]') && htmlAparencia.includes('py-[6px]'))
    conferir('Aparência: três linhas de 56px', quantas(htmlAparencia, 'h-14') >= 3)
    conferir('Aparência: divisórias #ECE8F1', htmlAparencia.includes('bg-line') && htmlAparencia.includes('h-px'))
    conferir('Aparência: Claro selecionado por padrão', quantas(htmlAparencia, 'aria-pressed="true"') === 1 && aparencia.indexOf('Claro') < aparencia.indexOf('Escuro'))
    conferir('Aparência: sun 17 e circle-dot 18 verdes', htmlAparencia.includes('lucide-sun') && htmlAparencia.includes('lucide-circle-dot') && htmlAparencia.includes('size-[17px]') && htmlAparencia.includes('size-[18px]'))
    conferir('Aparência: Escuro com moon e "Menos brilho à noite"', htmlAparencia.includes('lucide-moon') && aparencia.includes('Menos brilho à noite'))
    conferir('Aparência: Sistema com monitor e "Segue o aparelho"', htmlAparencia.includes('lucide-monitor') && aparencia.includes('Segue o aparelho'))
    conferir('Aparência: sem check e sem CTA', !htmlAparencia.includes('lucide-check') && !aparencia.includes('Salvar'))

    conferir('Categorias: status bar compacta', htmlCategorias.includes('text-[12px]'))
    conferir('Categorias: header com back e título 20', htmlCategorias.includes('lucide-chevron-left') && htmlCategorias.includes('text-[20px]'))
    conferir('Categorias: SUAS CATEGORIAS 10/600 ls0.8', htmlCategorias.includes('tracking-[0.8px]') && categorias.includes('SUAS CATEGORIAS'))
    conferir('Categorias: oito nomes em ordem', emOrdem(categorias, ['Mercado', 'Carnes', 'Transporte', 'Moradia', 'Lazer', 'Saúde', 'Educação', 'Outros']))
    conferir('Categorias: contagens exatas', emOrdem(categorias, ['24 lançamentos', '11 lançamentos', '18 lançamentos', '6 lançamentos', '9 lançamentos', '4 lançamentos', '7 lançamentos', '13 lançamentos']))
    conferir('Categorias: sem sufixo do ícone nas contagens', !categorias.includes('lançamentos ·'))
    conferir('Categorias: ícones lucide exatos', ['shopping-cart', 'utensils', 'car-front', 'house', 'film', 'heart-pulse', 'graduation-cap', 'shapes'].every((nome) => htmlCategorias.includes(`lucide-${nome}`)))
    conferir('Categorias: Lazer=film e Outros=shapes', !htmlCategorias.includes('lucide-gamepad-2') && !htmlCategorias.includes('lucide-sparkles') && !htmlCategorias.includes('lucide-tag'))
    conferir('Categorias: rows 56 radius16 stroke px12 gap12', htmlCategorias.includes('h-14') && htmlCategorias.includes('rounded-[16px]') && htmlCategorias.includes('px-[12px]') && htmlCategorias.includes('gap-3'))
    conferir('Categorias: nome 13/600 e uso 10 faint', htmlCategorias.includes('text-[13px]') && htmlCategorias.includes('font-semibold') && htmlCategorias.includes('text-[10px]') && htmlCategorias.includes('text-faint'))
    conferir('Categorias: botões 28 radius9 nas cores exatas', htmlCategorias.includes('size-7') && htmlCategorias.includes('rounded-[9px]') && htmlCategorias.includes('bg-vermelho-soft') && htmlCategorias.includes('text-vermelho') && htmlCategorias.includes('size-[14px]'))
    conferir('Categorias: CTA verde com sombra exata e só texto', categorias.includes('Nova Categoria') && htmlCategorias.includes('bg-brand') && htmlCategorias.includes('h-[54px]') && htmlCategorias.includes('sombra-cta-verde') && !ultimoBotao(htmlCategorias).includes('lucide-'))

    conferir('Ícones: status bar compacta', htmlIcones.includes('text-[12px]'))
    conferir('Ícones: header e intro literais', icones.includes('Ícones') && icones.includes('Selecione um ou mais símbolos para os cartões das telas com ícone.'))
    conferir('Ícones: campo/select extra removido', !icones.includes('Escolha o ícone padrão') && !htmlIcones.includes('<select'))
    conferir('Ícones: card 116 preview64 wrap40 radius13 tag20', htmlIcones.includes('p-[14px]') && htmlIcones.includes('h-16') && htmlIcones.includes('rounded-[13px]') && htmlIcones.includes('size-10') && htmlIcones.includes('size-5'))
    conferir('Ícones: rótulos de seção 10/600 ls0.8', htmlIcones.includes('tracking-[0.8px]') && icones.includes('ÍCONE PADRÃO') && icones.includes('SELECIONE UM OU MAIS ÍCONES'))
    conferir('Ícones: grid 4x3 com 80x66 gap10', quantas(htmlIcones, 'grid-cols-4') === 3 && quantas(htmlIcones, 'h-[66px]') === 12 && quantas(htmlIcones, 'gap-[10px]') >= 3)
    conferir('Ícones: doze ícones lucide exatos', ['shopping-cart', 'utensils', 'car-front', 'house', 'heart-pulse', 'wallet', 'tag', 'briefcase', 'bus', 'coffee', 'gift', 'plane'].every((nome) => htmlIcones.includes(`lucide-${nome}`)))
    conferir('Ícones: sem BriefcaseBusiness/BusFront', !htmlIcones.includes('lucide-briefcase-business') && !htmlIcones.includes('lucide-bus-front'))
    conferir('Ícones: quatro selecionados', quantas(htmlIcones, 'aria-pressed="true"') === 4)
    conferir('Ícones: etiqueta minúscula no grid', htmlIcones.includes('>etiqueta<') && icones.includes('Etiqueta'))
    conferir('Ícones: selecionados com fill suave stroke verde', htmlIcones.includes('border-2') && htmlIcones.includes('bg-brand-soft') && htmlIcones.includes('text-brand-dark'))
    conferir('Ícones: não selecionados branco/stroke borda', htmlIcones.includes('border-line') && htmlIcones.includes('bg-surface') && htmlIcones.includes('text-ink') && htmlIcones.includes('text-faint'))
    conferir('Ícones: sem check e CTA verde só texto', !htmlIcones.includes('lucide-check') && icones.includes('Salvar Ícones') && htmlIcones.includes('sombra-cta-verde') && !ultimoBotao(htmlIcones).includes('lucide-'))

    conferir('Categoria: status bar compacta', htmlCategoria.includes('text-[12px]'))
    conferir('Categoria: header gap10 título17 back+spacer', htmlCategoria.includes('gap-[10px]') && htmlCategoria.includes('grid-cols-[40px_1fr_40px]') && htmlCategoria.includes('text-[17px]') && htmlCategoria.includes('lucide-chevron-left') && quantas(htmlCategoria, 'size-10') >= 2)
    conferir('Categoria: intro 12 lineHeight 1.4', htmlCategoria.includes('leading-[1.4]'))
    conferir('Categoria: input 52 radius14 stroke texto 14/500', htmlCategoria.includes('h-[52px]') && htmlCategoria.includes('rounded-[14px]') && htmlCategoria.includes('border-line') && htmlCategoria.includes('text-[14px]'))
    conferir('Categoria: valor inicial Carnes', categoria.includes('Carnes'))
    conferir('Categoria: botão escolher ícone 66 stroke verde wrap40', htmlCategoria.includes('h-[66px]') && htmlCategoria.includes('border-brand') && htmlCategoria.includes('px-[14px]') && htmlCategoria.includes('gap-3') && htmlCategoria.includes('rounded-[12px]'))
    conferir('Categoria: Utensilios, subtítulo e chevron 16', categoria.includes('Utensilios') && categoria.includes('Escolher ícone') && htmlCategoria.includes('text-brand-dark') && htmlCategoria.includes('lucide-chevron-right') && htmlCategoria.includes('size-4'))
    conferir('Categoria: sem link extra e sem "Toque para trocar"', quantas(categoria, 'Escolher ícone') === 1 && !categoria.includes('Toque para trocar'))
    conferir('Categoria: prévia 64 wrap34 utensils17 sem letterSpacing', htmlCategoria.includes('h-16') && htmlCategoria.includes('rounded-[16px]') && htmlCategoria.includes('rounded-[11px]') && htmlCategoria.includes('width:17px') && categoria.includes('Assim aparecerá para você') && !htmlCategoria.includes('tracking-[0.8px]'))
    conferir('Categoria: spacer, CTA só texto e sem excluir', htmlCategoria.includes('flex-1') && categoria.includes('Salvar Categoria') && htmlCategoria.includes('h-[54px]') && htmlCategoria.includes('sombra-cta-verde') && !categoria.includes('Excluir categoria') && !ultimoBotao(htmlCategoria).includes('lucide-'))

    conferir('Escolher Ícone: status bar compacta', htmlEscolher.includes('text-[12px]'))
    conferir('Escolher Ícone: header igual ao de Categoria', htmlEscolher.includes('grid-cols-[40px_1fr_40px]') && htmlEscolher.includes('text-[17px]') && htmlEscolher.includes('lucide-chevron-left'))
    conferir('Escolher Ícone: intro literal', escolher.includes('Selecione um ícone para a categoria.'))
    conferir('Escolher Ícone: ESCOLHA UM ÍCONE 10/600 ls0.8', htmlEscolher.includes('tracking-[0.8px]') && escolher.includes('ESCOLHA UM ÍCONE'))
    conferir('Escolher Ícone: doze opções 66px', quantas(htmlEscolher, 'h-[66px]') === 12)
    conferir('Escolher Ícone: ícones briefcase/bus exatos', htmlEscolher.includes('lucide-briefcase') && htmlEscolher.includes('lucide-bus') && !htmlEscolher.includes('lucide-briefcase-business') && !htmlEscolher.includes('lucide-bus-front'))
    const botaoSelecionado = htmlEscolher.match(/<button\b[^>]*aria-pressed="true"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? ''
    conferir('Escolher Ícone: apenas Comida selecionada', quantas(htmlEscolher, 'aria-pressed="true"') === 1 && botaoSelecionado.includes('Comida') && botaoSelecionado.includes('lucide-utensils'))
    conferir('Escolher Ícone: estilos selecionado e não selecionado', htmlEscolher.includes('border-2') && htmlEscolher.includes('bg-brand-soft') && htmlEscolher.includes('border-line') && htmlEscolher.includes('text-faint'))
    conferir('Escolher Ícone: prévia idêntica', escolher.includes('Carnes') && escolher.includes('Assim aparecerá para você') && htmlEscolher.includes('width:17px') && htmlEscolher.includes('rounded-[11px]'))
    conferir('Escolher Ícone: spacer e CTA "Salvar Ícone" sem check', htmlEscolher.includes('flex-1') && escolher.includes('Salvar Ícone') && !htmlEscolher.includes('lucide-check') && !ultimoBotao(htmlEscolher).includes('lucide-'))

    expect(verificacoes).toHaveLength(67)
    for (const { nome, ok } of verificacoes) expect(ok, nome).toBe(true)

    expectEmOrdem('Perfil', perfil, [
      '9:41', 'Perfil', 'T', 'Taylor', 'Uso pessoal • neste dispositivo', 'DADOS PESSOAIS',
      'Nome', 'Taylor', 'E-mail', 'taylor@email.com', 'Senha', '••••••••', 'Salvar Perfil',
    ])
    expectEmOrdem('Categorias', categorias, [
      '9:41', 'Categorias', 'SUAS CATEGORIAS', 'Mercado', '24 lançamentos', 'Carnes',
      '11 lançamentos', 'Transporte', '18 lançamentos', 'Moradia', '6 lançamentos',
      'Lazer', '9 lançamentos', 'Saúde', '4 lançamentos', 'Educação', '7 lançamentos',
      'Outros', '13 lançamentos', 'Nova Categoria',
    ])
    expectEmOrdem('Ícones', icones, [
      '9:41', 'Ícones', 'Selecione um ou mais símbolos para os cartões das telas com ícone.',
      'ÍCONE PADRÃO', 'Etiqueta', 'Aplicado quando nenhum ícone for escolhido',
      'SELECIONE UM OU MAIS ÍCONES', 'Mercado', 'Comida', 'Carro', 'Casa', 'Saúde',
      'Carteira', 'etiqueta', 'Trabalho', 'Ônibus', 'Café', 'Presente', 'Viagem', 'Salvar Ícones',
    ])
  })

  it('Layout remove a navegação inferior nas seis telas', async () => {
    const { renderToString } = await import('react-dom/server')
    const { MemoryRouter } = await import('react-router-dom')
    const { Layout } = await import('../components/Layout')

    for (const rota of [
      '/perfil', '/ajustes/aparencia', '/ajustes/categorias', '/ajustes/icones',
      '/categorias/nova', '/categorias/nova/icone',
    ]) {
      const html = renderToString(h(MemoryRouter, { initialEntries: [rota] }, h(Layout)))
      expect(html, rota).toContain('pb-6')
      expect(html, rota).not.toContain('lucide-plus')
      expect(html, rota).not.toContain('Início')
    }
  })
})

function expectEmOrdem(nome: string, alvo: string, trechos: string[]) {
  let anterior = -1
  for (const trecho of trechos) {
    const posicao = alvo.indexOf(trecho, anterior + 1)
    expect(posicao, `${nome}: "${trecho}"`).toBeGreaterThan(anterior)
    anterior = posicao
  }
}

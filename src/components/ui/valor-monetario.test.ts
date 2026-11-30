import { beforeAll, describe, expect, it } from 'vitest'
import { createElement as h } from 'react'
import { readFileSync } from 'node:fs'
import { centavosDeDigitacao, mascaraDeCentavos } from '../../lib/money'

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

function ler(caminho: string): string {
  return readFileSync(new URL(caminho, import.meta.url), 'utf8')
}

async function renderizarValor(centavos: number) {
  const { renderToString } = await import('react-dom/server')
  const { ValorField } = await import('./FormParts')
  return renderToString(
    h(ValorField, {
      formulario: true,
      label: 'Valor da despesa',
      centavos,
      aoAlterarCentavos: () => undefined,
      tamanho: 40,
      alturaCaret: 36,
      alturaLinha: 50,
    }),
  )
}

describe('input monetário controlado em centavos', () => {
  it('renderiza a máscara pt-BR e teclado somente numérico', async () => {
    const html = await renderizarValor(126530)
    expect(html).toContain('value="R$ 1.265,30"')
    expect(html).toContain('inputMode="numeric"')
    expect(html).toContain('aria-label="Valor da despesa"')
    expect(html).toContain('font-size:40px')
    expect(html).toContain('text-transparent')
  })

  it('mantém os valores iniciais coerentes em centavos', () => {
    expect(ler('../../features/lancamentos/NovoLancamentoPage.tsx')).toContain(
      'valorCentavos: receita ? 185000 : 4650',
    )
    expect(ler('../../features/orcamentos/NovoOrcamentoPage.tsx')).toContain('valorCentavos: 12500')
    expect(ler('../../features/orcamentos/EditarOrcamentoPage.tsx')).toContain(
      'valorCentavos: orcamento.valorCentavos',
    )
  })

  it('usa o input em todo campo monetário das telas de formulário', () => {
    const paginas = [
      '../../features/lancamentos/NovoLancamentoPage.tsx',
      '../../features/orcamentos/NovoOrcamentoPage.tsx',
      '../../features/orcamentos/EditarOrcamentoPage.tsx',
    ]

    for (const caminho of paginas) {
      const fonte = ler(caminho)
      const blocoValor = fonte.match(/<ValorField[\s\S]*?\/>/)?.[0] ?? ''
      expect(fonte, `${caminho}: ValorField`).toContain('<ValorField')
      expect(blocoValor, `${caminho}: centavos`).toContain('centavos={valorCentavos}')
      expect(blocoValor, `${caminho}: aoAlterarCentavos`).toContain('aoAlterarCentavos=')
      expect(blocoValor, `${caminho}: sem valor em string`).not.toContain('valor={')
      expect(blocoValor, `${caminho}: sem aoAlterar em string`).not.toContain('aoAlterar=')
      expect(fonte, `${caminho}: sem conversão legada`).not.toContain('centavosDeString')
    }

    const formParts = ler('./FormParts.tsx')
    expect(formParts).toContain('centavosDeDigitacao(evento.target.value)')
    expect(formParts).toContain('const valor = mascaraDeCentavos(centavos)')
    expect(formParts).toContain('evento.target.select()')
    expect(formParts).not.toContain('inputMode="decimal"')
  })

  it('telas de leitura e filtros não possuem input monetário', () => {
    const somenteLeitura = [
      '../../features/orcamentos/DetalheOrcamentoPage.tsx',
      '../../features/lancamentos/ExtratoPage.tsx',
      '../../features/orcamentos/PlanejarPage.tsx',
      '../../features/dashboard/DashboardPage.tsx',
    ]
    for (const caminho of somenteLeitura) {
      const fonte = ler(caminho)
      expect(fonte, `${caminho}: sem input`).not.toContain('<input')
      expect(fonte, `${caminho}: exibe valores`).toContain('formatarMoeda')
    }
  })

  it('persiste centavos inteiros sem converter na submissão', () => {
    expect(ler('../../features/lancamentos/NovoLancamentoPage.tsx')).toContain(
      'valorCentavos: valores.valorCentavos',
    )
    expect(ler('../../features/orcamentos/NovoOrcamentoPage.tsx')).toContain(
      'valorCentavos: valores.valorCentavos',
    )
    expect(ler('../../features/orcamentos/EditarOrcamentoPage.tsx')).toContain(
      'valorCentavos: valores.valorCentavos',
    )
  })

  it('digitação, colagem e apago produzem sempre a máscara', () => {
    const sequencia = ['1', '12', '126', '1265', '12653', '126530', '12653', '1265', '126530']
    const exibicoes = sequencia.map((entrada) => mascaraDeCentavos(centavosDeDigitacao(entrada)))
    expect(exibicoes).toEqual([
      'R$ 0,01',
      'R$ 0,12',
      'R$ 1,26',
      'R$ 12,65',
      'R$ 126,53',
      'R$ 1.265,30',
      'R$ 126,53',
      'R$ 12,65',
      'R$ 1.265,30',
    ])
    expect(centavosDeDigitacao('R$ 1.265,30')).toBe(126530)
  })
})

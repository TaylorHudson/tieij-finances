import { describe, expect, it } from 'vitest'
import {
  centavosDeDigitacao,
  centavosDeString,
  digitosDeMoeda,
  formatarMoeda,
  LIMITE_DIGITOS_CENTAVOS,
  mascaraDeCentavos,
  reaisDeCentavos,
} from './money'

describe('money', () => {
  it('converte strings em centavos inteiros', () => {
    expect(centavosDeString('1.234,56')).toBe(123456)
    expect(centavosDeString('1234,5')).toBe(123450)
    expect(centavosDeString('12.34')).toBe(1234)
    expect(centavosDeString('R$ 9,99')).toBe(999)
    expect(centavosDeString('0')).toBe(0)
    expect(centavosDeString('')).toBe(0)
  })

  it('arredonda números sem perder precisão', () => {
    expect(centavosDeString(19.99)).toBe(1999)
    expect(centavosDeString(0.1 + 0.2)).toBe(30)
  })

  it('formata reais e centavos', () => {
    expect(reaisDeCentavos(123456)).toBe(1234.56)
    expect(formatarMoeda(123456)).toContain('1.234,56')
    expect(formatarMoeda(123456)).toContain('R$')
  })
})

describe('máscara monetária por dígitos (centavos)', () => {
  const casos: [string, number, string][] = [
    ['126530', 126530, 'R$ 1.265,30'],
    ['12500', 12500, 'R$ 125,00'],
    ['5', 5, 'R$ 0,05'],
    ['0', 0, 'R$ 0,00'],
    ['', 0, 'R$ 0,00'],
  ]

  for (const [entrada, esperado, exibicao] of casos) {
    it(`interpreta "${entrada}" como ${esperado} centavos e exibe ${exibicao}`, () => {
      expect(centavosDeDigitacao(entrada)).toBe(esperado)
      expect(mascaraDeCentavos(esperado)).toBe(exibicao)
    })
  }

  it('aceita colagem com a máscara já aplicada', () => {
    expect(centavosDeDigitacao('R$ 1.265,30')).toBe(126530)
    expect(mascaraDeCentavos(centavosDeDigitacao('R$ 1.265,30'))).toBe('R$ 1.265,30')
    expect(centavosDeDigitacao('R$ 1.850,00')).toBe(185000)
    expect(centavosDeDigitacao('R$ 46,50')).toBe(4650)
  })

  it('apaga dígitos normalmente com backspace', () => {
    let digitos = '126530'
    expect(mascaraDeCentavos(centavosDeDigitacao(digitos))).toBe('R$ 1.265,30')
    digitos = digitos.slice(0, -1)
    expect(centavosDeDigitacao(digitos)).toBe(12653)
    expect(mascaraDeCentavos(centavosDeDigitacao(digitos))).toBe('R$ 126,53')
    digitos = digitos.slice(0, -1)
    expect(mascaraDeCentavos(centavosDeDigitacao(digitos))).toBe('R$ 12,65')
    digitos = ''
    expect(mascaraDeCentavos(centavosDeDigitacao(digitos))).toBe('R$ 0,00')
  })

  it('limita a 12 dígitos e nunca produz valor negativo', () => {
    expect(digitosDeMoeda('1234567890123456')).toHaveLength(LIMITE_DIGITOS_CENTAVOS)
    expect(centavosDeDigitacao('1234567890123456')).toBe(123456789012)
    expect(centavosDeDigitacao('-126530')).toBe(126530)
    expect(centavosDeDigitacao('R$ -1.265,30')).toBe(126530)
    expect(centavosDeDigitacao('abc')).toBe(0)
  })
})

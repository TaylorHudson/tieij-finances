import { describe, expect, it } from 'vitest'
import {
  formatarDataCurta,
  formatarDiaMesCurto,
  intervaloQuinzena,
  quinzenaDaData,
  rotuloDiaRelativo,
  validarISO,
} from './date'

describe('date', () => {
  it('valida datas ISO estritas', () => {
    expect(validarISO('2026-11-29')).toBe(true)
    expect(validarISO('2024-02-29')).toBe(true)
    expect(validarISO('2026-02-30')).toBe(false)
    expect(validarISO('29/11/2026')).toBe(false)
  })

  it('calcula a quinzena pelo dia', () => {
    expect(quinzenaDaData('2026-11-01')).toBe(1)
    expect(quinzenaDaData('2026-11-15')).toBe(1)
    expect(quinzenaDaData('2026-11-16')).toBe(2)
    expect(quinzenaDaData('2026-11-30')).toBe(2)
  })

  it('calcula intervalos respeitando anos bissextos', () => {
    expect(intervaloQuinzena(2026, 2, 1)).toEqual({ inicio: '2026-02-01', fim: '2026-02-15' })
    expect(intervaloQuinzena(2026, 2, 2)).toEqual({ inicio: '2026-02-16', fim: '2026-02-28' })
    expect(intervaloQuinzena(2024, 2, 2).fim).toBe('2024-02-29')
  })

  it('formata datas sem depender do locale do sistema', () => {
    expect(formatarDataCurta('2026-11-29')).toBe('29/11/2026')
    expect(formatarDiaMesCurto('2026-11-05')).toBe('05 nov')
  })

  it('gera rótulos relativos à data de referência', () => {
    expect(rotuloDiaRelativo('2026-11-12', '2026-11-12')).toBe('Hoje')
    expect(rotuloDiaRelativo('2026-11-11', '2026-11-12')).toBe('Ontem')
    expect(rotuloDiaRelativo('2026-11-05', '2026-11-12')).toBe('05 nov')
  })
})

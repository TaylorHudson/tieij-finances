const casasDecimais = (valor: number) => Math.round(valor * 100)

export function centavosDeString(entrada: string | number): number {
  if (typeof entrada === 'number') return casasDecimais(entrada)
  const limpo = entrada.replace(/[^\d,.-]/g, '')
  if (limpo === '' || limpo === '-' || limpo === '.') return 0
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo
  const valor = Number(normalizado)
  return Number.isFinite(valor) ? casasDecimais(valor) : 0
}

export function reaisDeCentavos(centavos: number): number {
  return centavos / 100
}

export function formatarMoeda(centavos: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
    .format(reaisDeCentavos(centavos))
    .replace(/\u00a0/g, ' ')
}

export function formatarNumero(centavos: number): string {
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    reaisDeCentavos(centavos),
  )
}

export function entradaDeMoeda(centavos: number): string {
  return formatarNumero(centavos)
}

export const LIMITE_DIGITOS_CENTAVOS = 12

export function digitosDeMoeda(entrada: string): string {
  return entrada.replace(/\D/g, '').slice(0, LIMITE_DIGITOS_CENTAVOS)
}

export function centavosDeDigitacao(entrada: string): number {
  const digitos = digitosDeMoeda(entrada)
  return digitos === '' ? 0 : Number(digitos)
}

export function mascaraDeCentavos(centavos: number): string {
  return formatarMoeda(centavos)
}

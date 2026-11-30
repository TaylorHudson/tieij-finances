import { addDays, format, parseISO, isValid } from 'date-fns'
import { ptBR } from 'date-fns/locale'

const MESES_ABREVIADOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export function hojeISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function validarISO(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const data = parseISO(valor)
  return isValid(data) && format(data, 'yyyy-MM-dd') === valor
}

export function formatarData(valor: string): string {
  return format(parseISO(valor), "d 'de' MMMM 'de' yyyy", { locale: ptBR })
}

export function formatarDataCurta(valor: string): string {
  return format(parseISO(valor), 'dd/MM/yyyy')
}

export function quinzenaDaData(valor: string): 1 | 2 {
  return Number(format(parseISO(valor), 'd')) <= 15 ? 1 : 2
}

export function intervaloQuinzena(ano: number, mes: number, quinzena: 1 | 2) {
  const inicioDia = quinzena === 1 ? 1 : 16
  const inicio = `${ano}-${String(mes).padStart(2, '0')}-${String(inicioDia).padStart(2, '0')}`
  const fimDia = quinzena === 1 ? 15 : new Date(ano, mes, 0).getDate()
  const fim = `${ano}-${String(mes).padStart(2, '0')}-${String(fimDia).padStart(2, '0')}`
  return { inicio, fim }
}

export function rotuloQuinzena(quinzena: 1 | 2): string {
  return `${quinzena}ª quinzena`
}

export function formatarDiaMesCurto(valor: string): string {
  const partes = valor.split('-')
  if (partes.length !== 3) return valor
  const mes = MESES_ABREVIADOS[Number(partes[1]) - 1]
  return `${partes[2]} ${mes ?? partes[1]}`
}

export function rotuloDiaRelativo(valor: string, referencia: string): string {
  if (valor === referencia) return 'Hoje'
  if (valor === format(addDays(parseISO(referencia), -1), 'yyyy-MM-dd')) return 'Ontem'
  return formatarDiaMesCurto(valor)
}

export function mesAtual(): { ano: number; mes: number } {
  const agora = new Date()
  return { ano: agora.getFullYear(), mes: agora.getMonth() + 1 }
}

export function rotuloMes(ano: number, mes: number): string {
  const data = new Date(ano, mes - 1, 1)
  return format(data, "MMMM 'de' yyyy", { locale: ptBR })
}

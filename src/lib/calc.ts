import type { Lancamento, Orcamento } from './schemas'

export function dataNoMes(iso: string, ano: number, mes: number): boolean {
  return iso.startsWith(`${ano}-${String(mes).padStart(2, '0')}-`)
}

export function ordenarLancamentos(itens: Lancamento[]): Lancamento[] {
  return [...itens].sort((a, b) => (a.data === b.data ? b.id.localeCompare(a.id) : b.data.localeCompare(a.data)))
}

export function totalPorTipo(itens: Lancamento[], tipo: Lancamento['tipo']): number {
  return itens.filter((item) => item.tipo === tipo).reduce((total, item) => total + item.valorCentavos, 0)
}

export function saldoCentavos(itens: Lancamento[]): number {
  return totalPorTipo(itens, 'receita') - totalPorTipo(itens, 'despesa')
}

export function gastoDoOrcamento(itens: Lancamento[], orcamentoId: string): number {
  return itens
    .filter((item) => item.tipo === 'despesa' && item.orcamentoId === orcamentoId)
    .reduce((total, item) => total + item.valorCentavos, 0)
}

export function progressoOrcamento(orcamento: Orcamento, itens: Lancamento[]) {
  const gasto = gastoDoOrcamento(itens, orcamento.id)
  const meta = orcamento.valorCentavos
  return { gasto, meta, percentual: meta > 0 ? Math.min(100, Math.round((gasto / meta) * 100)) : 0 }
}

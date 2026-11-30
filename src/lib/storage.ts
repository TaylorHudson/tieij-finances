const PREFIXO = 'tieij-cash:'

export type Modo = 'mock' | 'real'

type Armazenamento = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> &
  Partial<Pick<Storage, 'length' | 'key'>>

function local(): Armazenamento | null {
  try {
    return window.localStorage as Armazenamento
  } catch {
    return null
  }
}

function ler(chave: string): string | null {
  try {
    return local()?.getItem(PREFIXO + chave) ?? null
  } catch {
    return null
  }
}

function salvar(chave: string, valor: string): void {
  try {
    local()?.setItem(PREFIXO + chave, valor)
  } catch {
    return
  }
}

function remover(chave: string): void {
  try {
    local()?.removeItem(PREFIXO + chave)
  } catch {
    return
  }
}

export const CHAVE_PERSISTENCIA = PREFIXO + 'query-cache'

export function chavePersistencia(modo: Modo): string {
  return `${CHAVE_PERSISTENCIA}:${modo}`
}

export function lerModo(): Modo | null {
  const modo = ler('modo')
  return modo === 'mock' || modo === 'real' ? modo : null
}

function limparCaches(): void {
  remover('query-cache')
  remover('query-cache:mock')
  remover('query-cache:real')
  const alvo = local()
  if (!alvo || typeof alvo.length !== 'number' || typeof alvo.key !== 'function') return
  const chaves: string[] = []
  for (let indice = 0; indice < alvo.length; indice++) {
    const chave = alvo.key(indice)
    if (chave?.startsWith(CHAVE_PERSISTENCIA)) chaves.push(chave)
  }
  chaves.forEach((chave) => {
    try {
      alvo.removeItem(chave)
    } catch {
      return
    }
  })
}

export function limparSessao(): void {
  remover('token')
  remover('sessao')
  limparCaches()
}

export function prepararModo(modo: Modo): void {
  const anterior = lerModo()
  if (anterior && anterior !== modo) {
    limparSessao()
    remover('mocks')
  }
  salvar('modo', modo)
}

export const storage = {
  lerJwt: () => ler('token'),
  salvarJwt: (jwt: string) => salvar('token', jwt.trim()),
  removerJwt: () => remover('token'),
  temSessao: () => ler('sessao') === 'ativa',
  salvarSessao: () => salvar('sessao', 'ativa'),
  encerrarSessao: () => remover('sessao'),
  lerTema: () => ler('tema') ?? 'claro',
  salvarTema: (tema: string) => salvar('tema', tema),
  limparSessao,
}

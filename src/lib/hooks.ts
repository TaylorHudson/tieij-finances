import { useSyncExternalStore } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { sheets, OfflineError } from './sheets'
import { usarMocks } from './env'
import { CHAVE_LEITURA, queryKeys } from './query'
import { storage } from './storage'
import { comUsuarioId, type BootstrapData, type SheetName } from './schemas'

const VAZIO: BootstrapData = {
  usuario: null,
  categorias: [],
  lancamentos: [],
  orcamentos: [],
  config: null,
}

function assinarOnline(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

function estaOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(assinarOnline, estaOnline, () => true)
}

export function useBootstrap() {
  const online = useOnlineStatus()
  const token = storage.lerJwt()
  return useQuery({
    queryKey: queryKeys.bootstrap,
    queryFn: () => sheets.bootstrap(),
    enabled: usarMocks || (Boolean(token) && online),
  })
}

export function useDados() {
  const consulta = useBootstrap()
  return { ...consulta, dados: consulta.data ?? VAZIO }
}

export function useCategorias() {
  return useDados().dados.categorias
}

export function useLancamentos() {
  return useDados().dados.lancamentos
}

export function useOrcamentos() {
  return useDados().dados.orcamentos
}

export function useUsuario() {
  return useDados().dados.usuario
}

export function useConfig() {
  return useDados().dados.config
}

export function useLista(aba: SheetName, habilitado = true) {
  const online = useOnlineStatus()
  return useQuery({
    queryKey: queryKeys.lista(aba),
    queryFn: () => sheets.list(aba),
    enabled: usarMocks || (habilitado && Boolean(storage.lerJwt()) && online),
  })
}

type Registro = Record<string, unknown>

export function useSalvar() {
  const client = useQueryClient()
  const online = useOnlineStatus()
  return useMutation({
    mutationFn: ({ aba, registro }: { aba: SheetName; registro: Registro }) => {
      if (!usarMocks && !online) throw new OfflineError()
      return sheets.upsert(aba, comUsuarioId(aba, registro))
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: CHAVE_LEITURA, refetchType: 'all' })
    },
  })
}

export function useExcluir() {
  const client = useQueryClient()
  const online = useOnlineStatus()
  return useMutation({
    mutationFn: ({ aba, id }: { aba: SheetName; id: string }) => {
      if (!usarMocks && !online) throw new OfflineError()
      return sheets.remover(aba, id)
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: CHAVE_LEITURA, refetchType: 'all' })
    },
  })
}

export function useAutenticar() {
  return useMutation({
    mutationFn: ({ email, senha }: { email: string; senha: string }) => sheets.autenticar(email, senha),
  })
}

export function useTestarConexao() {
  return useMutation({ mutationFn: () => sheets.bootstrap() })
}

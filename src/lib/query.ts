import { QueryClient, type Query } from '@tanstack/react-query'
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'
import { usarMocks } from './env'
import { chavePersistencia } from './storage'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: { retry: 0 },
  },
})

export const CHAVE_LEITURA = ['tieij-cash', 'read'] as const

export const queryKeys = {
  bootstrap: ['tieij-cash', 'read', 'bootstrap'] as const,
  lista: (aba: string) => ['tieij-cash', 'read', 'list', aba] as const,
}

export function devePersistir(query: Query): boolean {
  return query.state.status === 'success' && query.queryKey[0] === 'tieij-cash' && query.queryKey[1] === 'read'
}

export function opcoesPersistencia() {
  return {
    persister: createSyncStoragePersister({
      storage: window.localStorage,
      key: chavePersistencia(usarMocks ? 'mock' : 'real'),
      throttleTime: 1000,
    }),
    maxAge: 1000 * 60 * 60 * 24 * 7,
    dehydrateOptions: { shouldDehydrateQuery: devePersistir },
  }
}

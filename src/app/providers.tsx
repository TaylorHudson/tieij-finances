import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import type { ReactNode } from 'react'
import { usarMocks } from '../lib/env'
import { prepararModo } from '../lib/storage'
import { queryClient, opcoesPersistencia } from '../lib/query'

export function Providers({ children }: { children: ReactNode }) {
  prepararModo(usarMocks ? 'mock' : 'real')
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={opcoesPersistencia()}>
      {children}
    </PersistQueryClientProvider>
  )
}

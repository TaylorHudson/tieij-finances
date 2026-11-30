import { createBrowserRouter, Link, Navigate, Outlet } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { storage } from '../lib/storage'
import { LoginPage } from '../features/auth/LoginPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { ExtratoPage } from '../features/lancamentos/ExtratoPage'
import { NovoLancamentoPage } from '../features/lancamentos/NovoLancamentoPage'
import { PlanejarPage } from '../features/orcamentos/PlanejarPage'
import { NovoOrcamentoPage } from '../features/orcamentos/NovoOrcamentoPage'
import { EditarOrcamentoPage } from '../features/orcamentos/EditarOrcamentoPage'
import { DetalheOrcamentoPage } from '../features/orcamentos/DetalheOrcamentoPage'
import { AjustesPage } from '../features/ajustes/AjustesPage'
import { AparenciaPage } from '../features/ajustes/AparenciaPage'
import { IconesPage } from '../features/ajustes/IconesPage'
import { PerfilPage } from '../features/perfil/PerfilPage'
import { CategoriasPage } from '../features/categorias/CategoriasPage'
import { CategoriaFormPage } from '../features/categorias/CategoriaFormPage'
import { EscolherIconePage } from '../features/categorias/EscolherIconePage'

function RotaPrivada() {
  if (!storage.temSessao()) return <Navigate to="/login" replace />
  return <Outlet />
}

function NaoEncontrado() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <p className="text-5xl font-bold text-brand-500">404</p>
      <p className="mt-2 text-sm text-ink-500">Esta página não existe.</p>
      <Link to="/" className="mt-6 inline-block text-sm font-semibold text-brand-600 underline">
        Voltar ao início
      </Link>
    </div>
  )
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RotaPrivada />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'extrato', element: <ExtratoPage /> },
          { path: 'lancamentos/novo', element: <NovoLancamentoPage /> },
          { path: 'receitas/nova', element: <NovoLancamentoPage /> },
          { path: 'planejar', element: <PlanejarPage /> },
          { path: 'orcamentos/novo', element: <NovoOrcamentoPage /> },
          { path: 'orcamentos/:id/editar', element: <EditarOrcamentoPage /> },
          { path: 'orcamentos/:id', element: <DetalheOrcamentoPage /> },
          { path: 'ajustes', element: <AjustesPage /> },
          { path: 'ajustes/aparencia', element: <AparenciaPage /> },
          { path: 'ajustes/icones', element: <IconesPage /> },
          { path: 'ajustes/categorias', element: <CategoriasPage /> },
          { path: 'perfil', element: <PerfilPage /> },
          { path: 'categorias/nova', element: <CategoriaFormPage /> },
          { path: 'categorias/:id', element: <CategoriaFormPage /> },
          { path: 'categorias/:id/icone', element: <EscolherIconePage /> },
          { path: '*', element: <NaoEncontrado /> },
        ],
      },
    ],
  },
])

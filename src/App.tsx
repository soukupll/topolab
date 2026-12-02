import { lazy, Suspense, useEffect } from 'react'
import {
  createBrowserRouter,
  Link,
  Navigate,
  RouterProvider,
} from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { CatalogPage } from './features/catalog/CatalogPage'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { AnalysisPage } from './features/analysis/AnalysisPage'
import { NodeDetailPage } from './features/configuration/NodeDetailPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { useProjectStore } from './store/projectStore'

const WorkspacePage = lazy(() =>
  import('./features/workspace/WorkspacePage').then((module) => ({
    default: module.WorkspacePage,
  })),
)

function PersistenceBridge() {
  const revision = useProjectStore((state) => state.revision)
  const persistProjects = useProjectStore((state) => state.persistProjects)

  useEffect(() => {
    if (revision === 0) return

    const timeout = window.setTimeout(persistProjects, 350)
    return () => window.clearTimeout(timeout)
  }, [persistProjects, revision])

  return null
}

function NotFoundPage() {
  return (
    <section className="empty-state">
      <span className="eyebrow">404 · ztracený paket</span>
      <h1>Tuhle stránku jsme nenašli.</h1>
      <p>Adresa neodpovídá žádnému zobrazení v Topolabu.</p>
      <Link className="button button--primary" to="/dashboard">
        Zpět na přehled
      </Link>
    </section>
  )
}

function RouteLayout() {
  return (
    <>
      <PersistenceBridge />
      <AppShell />
    </>
  )
}

const router = createBrowserRouter([
  {
    element: <RouteLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      {
        path: 'workspace/:id',
        loader: ({ params }) => {
          const project = useProjectStore
            .getState()
            .projects.find((item) => item.id === params.id)
          if (project) {
            useProjectStore.getState().setActiveProject(project.id)
          }
          return null
        },
        element: (
          <Suspense fallback={<div className="route-loading">Načítám editor…</div>}>
            <WorkspacePage />
          </Suspense>
        ),
      },
      {
        path: 'catalog',
        element: <CatalogPage />,
      },
      {
        path: 'analysis/:id',
        loader: ({ params }) => {
          const project = useProjectStore
            .getState()
            .projects.find((item) => item.id === params.id)
          if (project) {
            useProjectStore.getState().setActiveProject(project.id)
          }
          return null
        },
        element: <AnalysisPage />,
      },
      {
        path: 'node/:nodeId',
        loader: ({ params }) => {
          const project = useProjectStore
            .getState()
            .projects.find((item) =>
              item.nodes.some((node) => node.id === params.nodeId),
            )
          if (project) {
            useProjectStore.getState().setActiveProject(project.id)
          }
          return null
        },
        element: <NodeDetailPage />,
      },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}

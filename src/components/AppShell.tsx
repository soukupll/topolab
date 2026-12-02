import {
  Boxes,
  CircleAlert,
  Activity,
  LayoutDashboard,
  Menu,
  Network,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { BrandTileRow } from './BrandTileRow'
import { useProjectStore } from '../store/projectStore'

const navigationItems = [
  { label: 'Projekty', icon: LayoutDashboard, route: '/dashboard', end: true },
  { label: 'Pracovní plocha', icon: Network, route: '/workspace', end: false },
  { label: 'Katalog', icon: Boxes, route: '/catalog', end: true },
  { label: 'Analýza', icon: Activity, route: '/analysis', end: false },
  { label: 'Nastavení', icon: Settings, route: '/settings', end: true },
]

export function AppShell() {
  const location = useLocation()
  const projects = useProjectStore((state) => state.projects)
  const activeProjectId = useProjectStore((state) => state.activeProjectId)
  const storageError = useProjectStore((state) => state.storageError)
  const clearStorageError = useProjectStore((state) => state.clearStorageError)
  const [menuOpen, setMenuOpen] = useState(false)
  const activeProject =
    projects.find((project) => project.id === activeProjectId) ?? null
  const workspaceRoute = activeProject
    ? `/workspace/${activeProject.id}`
    : '/dashboard'
  const isFullScreenRoute =
    location.pathname.startsWith('/workspace/') ||
    location.pathname.startsWith('/node/') ||
    location.pathname.startsWith('/analysis/')

  return (
    <div
      className={`app-shell${isFullScreenRoute ? ' app-shell--full-screen' : ''}`}
    >
      <header className="floating-nav">
        <Link
          aria-label="Topolab — přehled projektů"
          className="brand-lockup"
          onClick={() => setMenuOpen(false)}
          to="/dashboard"
        >
          <span className="brand-mark">
            <Network size={20} strokeWidth={1.8} />
          </span>
          <span className="brand-name">topolab</span>
        </Link>

        <nav
          aria-label="Hlavní navigace"
          className={`floating-nav__links${menuOpen ? ' floating-nav__links--open' : ''}`}
        >
          {navigationItems.map(({ label, icon: Icon, route, end }) => (
            <NavLink
              className={({ isActive }) =>
                `nav-link${isActive ? ' nav-link--active' : ''}`
              }
              end={end}
              key={route}
              onClick={() => setMenuOpen(false)}
              to={
                route === '/workspace'
                  ? workspaceRoute
                  : route === '/analysis'
                    ? activeProject
                      ? `/analysis/${activeProject.id}`
                      : '/dashboard'
                    : route
              }
            >
              <Icon aria-hidden="true" size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="floating-nav__actions">
          <Link
            className="button button--primary button--nav"
            onClick={() => setMenuOpen(false)}
            to={workspaceRoute}
          >
            <Network size={16} />
            <span>Otevřít editor</span>
          </Link>
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Zavřít navigaci' : 'Otevřít navigaci'}
            className="nav-menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <main className="page-content">
        {storageError && (
          <div className="storage-alert" role="alert">
            <CircleAlert size={18} />
            <span>{storageError}</span>
            <button
              aria-label="Zavřít upozornění"
              className="icon-button"
              onClick={clearStorageError}
              type="button"
            >
              <X size={17} />
            </button>
          </div>
        )}
        <Outlet />
      </main>

      {!isFullScreenRoute && (
        <footer className="app-footer">
          <div className="app-footer__inner">
            <div className="app-footer__copy">
              <span className="eyebrow">MALUJTE SÍŤ. NE TABULKY.</span>
              <p>Topolab · návrhář síťových topologií</p>
            </div>
            <BrandTileRow className="brand-tile-row--footer" />
            <div className="app-footer__meta">
              <ShieldCheck size={16} />
              <span>Data zůstávají u vás</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}

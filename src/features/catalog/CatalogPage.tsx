import {
  ArrowUpRight,
  GitBranch,
  Monitor,
  Router,
  Search,
  Server,
  ShieldCheck,
  Wifi,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrandTileRow } from '../../components/BrandTileRow'
import { fetchDeviceCatalog } from '../../services/catalogService'
import {
  createNodeForDevice,
  useProjectStore,
} from '../../store/projectStore'
import type { CatalogDevice, DeviceCategory } from '../../types/network'

const categoryFilters: {
  label: string
  value: DeviceCategory | 'all'
}[] = [
  { label: 'Všechna zařízení', value: 'all' },
  { label: 'Routery', value: 'router' },
  { label: 'Switche', value: 'switch' },
  { label: 'Servery', value: 'server' },
  { label: 'Koncová', value: 'endpoint' },
  { label: 'Bezdrátová', value: 'wireless' },
  { label: 'Zabezpečení', value: 'security' },
]

const categoryLabels: Record<DeviceCategory, string> = {
  router: 'Router',
  switch: 'Switch',
  server: 'Server',
  endpoint: 'Koncové zařízení',
  wireless: 'Bezdrátové',
  security: 'Zabezpečení',
}

function DeviceIcon({ category }: { category: DeviceCategory }) {
  const iconProps = { size: 20, strokeWidth: 1.8 }

  switch (category) {
    case 'router':
      return <Router {...iconProps} />
    case 'switch':
      return <GitBranch {...iconProps} />
    case 'server':
      return <Server {...iconProps} />
    case 'endpoint':
      return <Monitor {...iconProps} />
    case 'wireless':
      return <Wifi {...iconProps} />
    case 'security':
      return <ShieldCheck {...iconProps} />
  }
}

export function CatalogPage() {
  const [devices, setDevices] = useState<CatalogDevice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<DeviceCategory | 'all'>('all')
  const [reloadToken, setReloadToken] = useState(0)
  const navigate = useNavigate()
  const projects = useProjectStore((state) => state.projects)
  const activeProjectId = useProjectStore((state) => state.activeProjectId)
  const createProject = useProjectStore((state) => state.createProject)
  const addNodeToProject = useProjectStore((state) => state.addNodeToProject)

  useEffect(() => {
    const controller = new AbortController()

    fetchDeviceCatalog(controller.signal)
      .then(setDevices)
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === 'AbortError') return
        setError(
          cause instanceof Error
            ? cause.message
            : 'Katalog zařízení se nepodařilo načíst.',
        )
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [reloadToken])

  const visibleDevices = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('cs-CZ')

    return devices.filter((device) => {
      const matchesCategory = category === 'all' || device.category === category
      const searchText = [
        device.name,
        device.model,
        device.description,
        ...device.capabilities,
      ]
        .join(' ')
        .toLocaleLowerCase('cs-CZ')

      return matchesCategory && searchText.includes(normalizedQuery)
    })
  }, [category, devices, query])

  function addToWorkspace(device: CatalogDevice) {
    const currentProject = projects.find(
      (project) => project.id === activeProjectId,
    )
    const projectId =
      activeProjectId ?? createProject('Nová topologie', 'Nový návrh sítě')
    const nodeIndex = currentProject?.nodes.length ?? 0
    const position = {
      x: 120 + (nodeIndex % 3) * 230,
      y: 120 + Math.floor(nodeIndex / 3) * 170,
    }

    addNodeToProject(projectId, createNodeForDevice(device, position))
    navigate(`/workspace/${projectId}`)
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <span className="eyebrow">KNIHOVNA PRVKŮ</span>
          <h2>Zařízení pro vaši síť</h2>
          <p>
            Prozkoumejte hardware a přidejte ho do topologie. Katalog se načítá
            z lokálních mock dat.
          </p>
          <BrandTileRow className="page-intro__tiles" />
        </div>
        <div className="catalog-count">
          <span className="catalog-count__number">
            {loading ? '—' : devices.length.toString().padStart(2, '0')}
          </span>
          <span>dostupných prvků</span>
        </div>
      </section>

      <section className="catalog-content-band">
      <section className="catalog-toolbar">
        <div className="catalog-filters" role="group" aria-label="Kategorie zařízení">
          {categoryFilters.map((filter) => (
            <button
              aria-pressed={category === filter.value}
              className={`filter-chip${category === filter.value ? ' filter-chip--active' : ''}`}
              key={filter.value}
              onClick={() => setCategory(filter.value)}
              type="button"
            >
              {filter.label}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={16} />
          <input
            aria-label="Hledat zařízení"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Hledat zařízení..."
            type="search"
            value={query}
          />
        </label>
      </section>

      {error && (
        <div className="inline-alert" role="alert">
          <span>{error}</span>
          <button
            className="button button--secondary button--small"
            onClick={() => {
              setLoading(true)
              setError(null)
              setReloadToken((token) => token + 1)
            }}
            type="button"
          >
            Zkusit znovu
          </button>
        </div>
      )}

      {loading ? (
        <div className="catalog-grid" aria-label="Načítání katalogu">
          {Array.from({ length: 6 }, (_, index) => (
            <div className="catalog-skeleton" key={index} />
          ))}
        </div>
      ) : visibleDevices.length > 0 ? (
        <div className="catalog-grid">
          {visibleDevices.map((device) => (
            <article className="device-card" key={device.id}>
              <div className="device-card__top">
                <span className="device-card__icon">
                  <DeviceIcon category={device.icon} />
                </span>
                <span className="category-tag">
                  {categoryLabels[device.category]}
                </span>
                <span className="device-card__ports">{device.portCount} portů</span>
              </div>
              <div className="device-card__copy">
                <span className="device-card__model">{device.model}</span>
                <h3>{device.name}</h3>
                <p>{device.description}</p>
              </div>
              <div className="device-card__specs">
                <span>Propustnost</span>
                <strong>{device.throughput}</strong>
              </div>
              <div className="device-card__capabilities">
                {device.capabilities.map((capability) => (
                  <span key={capability}>{capability}</span>
                ))}
              </div>
              <button
                className="button button--secondary device-card__action"
                onClick={() => addToWorkspace(device)}
                type="button"
              >
                Přidat do topologie <ArrowUpRight size={15} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-panel">
          <span className="empty-panel__icon"><Search size={21} /></span>
          <h3>Žádné zařízení neodpovídá hledání</h3>
          <p>Zkuste jiný název nebo zvolte jinou kategorii.</p>
          <button
            className="button button--secondary"
            onClick={() => {
              setQuery('')
              setCategory('all')
            }}
            type="button"
          >
            Vymazat filtry
          </button>
        </div>
      )}
      </section>
    </div>
  )
}

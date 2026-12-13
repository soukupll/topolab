import {
  addEdge,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type NodeTypes,
} from '@xyflow/react'
import type { DragEvent } from 'react'
import {
  Activity,
  ArrowUpRight,
  Cable,
  ChevronRight,
  CircleAlert,
  GitBranch,
  Monitor,
  Network,
  Plus,
  Router,
  Server,
  ShieldCheck,
  Trash2,
  Wifi,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DeviceNodeComponent } from '../../components/DeviceNode'
import { fetchDeviceCatalog } from '../../services/catalogService'
import { createGraphSaveScheduler } from './graphSaveScheduler'
import { createNodeForDevice, useProjectStore } from '../../store/projectStore'
import type {
  CatalogDevice,
  DeviceCategory,
  DeviceFlowNode,
  NetworkProject,
} from '../../types/network'

const nodeTypes: NodeTypes = { device: DeviceNodeComponent }

const categoryLabels: Record<DeviceCategory, string> = {
  router: 'Router',
  switch: 'Switch',
  server: 'Server',
  endpoint: 'Koncová stanice',
  wireless: 'Bezdrátové',
  security: 'Zabezpečení',
}

function DeviceIcon({ category }: { category: DeviceCategory }) {
  const iconProps = { size: 15, strokeWidth: 1.9 }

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

function WorkspaceCanvas({ project }: { project: NetworkProject }) {
  const [nodes, setNodes, onNodesChange] = useNodesState<DeviceFlowNode>(
    project.nodes,
  )
  const [edges, setEdges, onEdgesChange] = useEdgesState(project.edges)
  const [catalog, setCatalog] = useState<CatalogDevice[]>([])
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState<string | null>(null)
  const [selectedNode, setSelectedNode] = useState<DeviceFlowNode | null>(null)
  const [search, setSearch] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const saveGraph = useProjectStore((state) => state.updateProjectGraph)
  const persistProjects = useProjectStore((state) => state.persistProjects)
  const graphSaver = useMemo(
    () =>
      createGraphSaveScheduler((graph) =>
        saveGraph(project.id, graph.nodes, graph.edges),
      ),
    [project.id, saveGraph],
  )
  const { screenToFlowPosition, fitView } = useReactFlow()

  useEffect(() => {
    const controller = new AbortController()

    fetchDeviceCatalog(controller.signal)
      .then(setCatalog)
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === 'AbortError') return
        setCatalogError(
          cause instanceof Error
            ? cause.message
            : 'Katalog zařízení se nepodařilo načíst.',
        )
      })
      .finally(() => setCatalogLoading(false))

    return () => controller.abort()
  }, [reloadToken])

  useEffect(() => {
    graphSaver.schedule({ nodes, edges })
  }, [edges, graphSaver, nodes])

  useEffect(
    () => () => {
      graphSaver.flush()
      persistProjects()
    },
    [graphSaver, persistProjects],
  )

  const visibleDevices = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('cs-CZ')

    return catalog.filter((device) =>
      `${device.name} ${device.model}`
        .toLocaleLowerCase('cs-CZ')
        .includes(normalizedSearch),
    )
  }, [catalog, search])

  const addDevice = useCallback(
    (device: CatalogDevice, position?: { x: number; y: number }) => {
      const index = nodes.length
      const nextPosition = position ?? {
        x: 100 + (index % 3) * 235,
        y: 100 + Math.floor(index / 3) * 165,
      }

      setNodes((currentNodes) => [
        ...currentNodes,
        createNodeForDevice(device, nextPosition),
      ])
    },
    [nodes.length, setNodes],
  )

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      const deviceId = event.dataTransfer.getData('application/topolab-device')
      const device = catalog.find((item) => item.id === deviceId)

      if (!device) return

      addDevice(
        device,
        screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      )
    },
    [addDevice, catalog, screenToFlowPosition],
  )

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const handleConnect = useCallback(
    (connection: Connection) => {
      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            animated: true,
            type: 'smoothstep',
            style: { stroke: '#eeeeee', strokeWidth: 2 },
          },
          currentEdges,
        ),
      )
    },
    [setEdges],
  )

  const handleRemoveNode = useCallback(() => {
    if (!selectedNode) return

    setNodes((currentNodes) =>
      currentNodes.filter((node) => node.id !== selectedNode.id),
    )
    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) =>
          edge.source !== selectedNode.id && edge.target !== selectedNode.id,
      ),
    )
    setSelectedNode(null)
  }, [selectedNode, setEdges, setNodes])

  const selectedAddress =
    selectedNode?.data.configuration.interfaces.find(
      (networkInterface) => networkInterface.ipAddress,
    )?.ipAddress ?? 'Nenakonfigurováno'

  return (
    <div className="page-stack">
      <section className="workspace-heading">
        <div>
          <div className="breadcrumbs">
            <Link to="/dashboard">Projekty</Link>
            <ChevronRight size={14} />
            <span>{project.name}</span>
          </div>
          <h2>{project.name}</h2>
          <p>{project.description || 'Interaktivní návrh síťové topologie'}</p>
        </div>
        <div className="workspace-heading__actions">
          <span className="save-status"><span className="status-dot" /> Uloženo lokálně</span>
          <Link
            className="button button--secondary button--small"
            to={`/analysis/${project.id}`}
          >
            <Activity size={15} />
            Analýza →
          </Link>
          <Link className="button button--secondary button--small" to="/settings">
            Nastavení <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      <section className="workspace-toolbar">
        <div className="workspace-toolbar__left">
          <span className="workspace-toolbar__label">TOPOLOGIE</span>
          <span className="toolbar-divider" />
          <span className="workspace-toolbar__stat">
            <Router size={14} /> {nodes.length} zařízení
          </span>
          <span className="workspace-toolbar__stat">
            <Cable size={14} /> {edges.length} spojení
          </span>
        </div>
        <div className="workspace-toolbar__right">
          <span className="workspace-toolbar__hint">Přetáhněte prvky na plátno</span>
          <button
            className="icon-button"
            onClick={() => fitView({ padding: 0.25, duration: 250 })}
            title="Zobrazit celou topologii"
            type="button"
          >
            <Network size={16} />
          </button>
        </div>
      </section>

      <div className="workspace-layout">
        <aside className="palette-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">KATALOG</span>
              <h3>Přidat zařízení</h3>
            </div>
            <Link className="panel-heading__link" to="/catalog" aria-label="Otevřít katalog">
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <label className="search-field search-field--compact">
            <span className="search-field__icon" aria-hidden="true">⌕</span>
            <input
              aria-label="Hledat v katalogu"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Filtrovat zařízení"
              type="search"
              value={search}
            />
          </label>

          {catalogError ? (
            <div className="palette-error" role="alert">
              <CircleAlert size={16} />
              <p>{catalogError}</p>
              <button
                className="text-button"
                onClick={() => {
                  setCatalogLoading(true)
                  setCatalogError(null)
                  setReloadToken((token) => token + 1)
                }}
                type="button"
              >
                Zkusit znovu
              </button>
            </div>
          ) : catalogLoading ? (
            <div className="palette-loading">Načítám katalog…</div>
          ) : (
            <div className="palette-list">
              {visibleDevices.map((device) => (
                <button
                  className="palette-device"
                  draggable
                  key={device.id}
                  onClick={() => addDevice(device)}
                  onDragStart={(event) => {
                    event.dataTransfer.setData(
                      'application/topolab-device',
                      device.id,
                    )
                    event.dataTransfer.effectAllowed = 'move'
                  }}
                  type="button"
                >
                  <span className="palette-device__icon">
                    <DeviceIcon category={device.category} />
                  </span>
                  <span className="palette-device__copy">
                    <strong>{device.name}</strong>
                    <small>{device.model}</small>
                  </span>
                  <Plus size={15} className="palette-device__plus" />
                </button>
              ))}
              {visibleDevices.length === 0 && (
                <p className="palette-empty">Nic jsme nenašli.</p>
              )}
            </div>
          )}

          <div className="palette-tip">
            <span className="palette-tip__icon">i</span>
            <p>Zařízení přidejte kliknutím nebo přetažením na plátno.</p>
          </div>
        </aside>

        <div
          className="flow-canvas"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <ReactFlow
            defaultEdgeOptions={{
              animated: true,
              style: { stroke: '#eeeeee', strokeWidth: 2 },
              type: 'smoothstep',
            }}
            deleteKeyCode={['Backspace', 'Delete']}
            edges={edges}
            fitView
            fitViewOptions={{ padding: 0.25 }}
            onConnect={handleConnect}
            onEdgesChange={onEdgesChange}
            onNodeClick={(_, node) => setSelectedNode(node)}
            onNodesChange={onNodesChange}
            onPaneClick={() => setSelectedNode(null)}
            nodeTypes={nodeTypes}
            nodes={nodes}
            snapGrid={[15, 15]}
            snapToGrid
          >
            <Background
              color="rgba(238, 238, 238, 0.16)"
              gap={19}
              size={1}
              variant={BackgroundVariant.Dots}
            />
            <MiniMap
              maskColor="rgba(8, 13, 18, 0.74)"
              nodeColor="#da5c2c"
              pannable
              zoomable
            />
            <Controls
              position="bottom-left"
              showInteractive={false}
            />
            {nodes.length === 0 && (
              <div className="canvas-empty">
                <span className="canvas-empty__icon"><Network size={22} /></span>
                <strong>Začněte stavět topologii</strong>
                <span>Přetáhněte zařízení z katalogu nebo na něj klikněte.</span>
              </div>
            )}
          </ReactFlow>
        </div>

        <aside className="inspector-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">DETAIL</span>
              <h3>Vlastnosti</h3>
            </div>
            <span className="inspector-panel__count">{nodes.length}</span>
          </div>

          {selectedNode ? (
            <div className="inspector-content">
              <div className="inspector-device-icon">
                <DeviceIcon category={selectedNode.data.category} />
              </div>
              <span className="category-tag">
                {categoryLabels[selectedNode.data.category]}
              </span>
              <h4>{selectedNode.data.label}</h4>
              <p>{selectedNode.data.model}</p>

              <div className="inspector-data-list">
                <div><span>Stav</span><strong><span className="status-dot" /> Online</strong></div>
                <div><span>Porty</span><strong>{selectedNode.data.portCount}</strong></div>
                <div><span>Propustnost</span><strong>{selectedNode.data.throughput}</strong></div>
                <div><span>IPv4</span><strong className="mono-text">{selectedAddress}</strong></div>
              </div>

              <Link
                className="button button--primary inspector-configure"
                to={`/node/${selectedNode.id}`}
              >
                Konfigurovat zařízení <ArrowUpRight size={15} />
              </Link>
              <button
                className="button button--danger-ghost inspector-remove"
                onClick={handleRemoveNode}
                type="button"
              >
                <Trash2 size={15} /> Odebrat z topologie
              </button>
            </div>
          ) : (
            <div className="inspector-empty">
              <span className="inspector-empty__icon"><GitBranch size={19} /></span>
              <strong>Vyberte zařízení</strong>
              <p>Kliknutím na prvek na plátně zobrazíte jeho vlastnosti a konfiguraci.</p>
            </div>
          )}

          <div className="inspector-footer">
            <span className="status-dot" />
            <span>Projekt uložen v tomto prohlížeči</span>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function WorkspacePage() {
  const { id } = useParams()
  const project = useProjectStore(
    (state) => state.projects.find((item) => item.id === id) ?? null,
  )

  if (!project) {
    return (
      <div className="empty-panel">
        <span className="empty-panel__icon"><CircleAlert size={21} /></span>
        <h3>Projekt nebyl nalezen</h3>
        <p>Možná byl odstraněn nebo odkaz není správný.</p>
        <Link className="button button--primary" to="/dashboard">
          Zpět na přehled
        </Link>
      </div>
    )
  }

  return (
    <ReactFlowProvider>
      <WorkspaceCanvas key={project.id} project={project} />
    </ReactFlowProvider>
  )
}

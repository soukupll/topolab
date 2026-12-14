import {
  Activity,
  ArrowLeft,
  Check,
  Plus,
  Router,
  Save,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BrandTileRow } from '../../components/BrandTileRow'
import { createInterface } from './configurationFactory'
import { validateNodeConfiguration } from './networkValidation'
import { createId } from '../../utils/id'
import { useProjectStore } from '../../store/projectStore'
import type {
  DeviceConfiguration,
  NetworkInterfaceConfig,
} from '../../types/network'

export function NodeDetailPage() {
  const { nodeId } = useParams()
  const projects = useProjectStore((state) => state.projects)
  const activeProjectId = useProjectStore((state) => state.activeProjectId)
  const owningProject =
    projects.find(
      (item) =>
        item.id === activeProjectId &&
        item.nodes.some((candidate) => candidate.id === nodeId),
    ) ??
    projects.find((item) =>
      item.nodes.some((candidate) => candidate.id === nodeId),
    ) ??
    null

  return (
    <NodeConfigurationEditor
      key={`${owningProject?.id ?? 'missing'}:${nodeId ?? 'missing'}`}
      nodeId={nodeId}
      projectId={owningProject?.id ?? null}
    />
  )
}

function NodeConfigurationEditor({
  nodeId,
  projectId,
}: {
  nodeId: string | undefined
  projectId: string | null
}) {
  const navigate = useNavigate()
  const project = useProjectStore(
    (state) => state.projects.find((item) => item.id === projectId) ?? null,
  )
  const updateNodeConfiguration = useProjectStore(
    (state) => state.updateNodeConfiguration,
  )
  const node = project?.nodes.find((item) => item.id === nodeId) ?? null
  const [draft, setDraft] = useState<DeviceConfiguration | null>(
    () => node?.data.configuration ?? null,
  )
  const [saved, setSaved] = useState(false)

  if (!project || !node) {
    return (
      <div className="empty-panel">
        <span className="empty-panel__icon"><Router size={21} /></span>
        <h3>Zařízení nebylo nalezeno</h3>
        <p>Nejprve vyberte zařízení v některém z vašich projektů.</p>
        <Link className="button button--primary" to="/dashboard">
          Zpět na přehled
        </Link>
      </div>
    )
  }

  if (!draft) {
    return (
      <div className="empty-panel">
        <span className="empty-panel__icon"><Router size={21} /></span>
        <h3>Načítám konfiguraci…</h3>
      </div>
    )
  }

  const errors = validateNodeConfiguration(
    draft,
    node.data.configurationCapabilities,
  )
  const hasErrors = Object.keys(errors).length > 0
  const selectedProject = project
  const selectedNode = node
  const configurationDraft = draft

  function updateDraft(
    updater: (current: DeviceConfiguration) => DeviceConfiguration,
  ) {
    setDraft((current) => (current ? updater(current) : current))
    setSaved(false)
  }

  function updateInterface(
    index: number,
    patch: Partial<NetworkInterfaceConfig>,
  ) {
    updateDraft((current) => ({
      ...current,
      interfaces: current.interfaces.map((networkInterface, itemIndex) =>
        itemIndex === index
          ? { ...networkInterface, ...patch }
          : networkInterface,
      ),
    }))
  }

  function saveConfiguration() {
    if (hasErrors) return
    updateNodeConfiguration(
      selectedProject.id,
      selectedNode.id,
      configurationDraft,
    )
    setSaved(true)
  }

  function errorFor(field: string) {
    return errors[field] ? (
      <small className="field-error" role="alert">
        {errors[field]}
      </small>
    ) : null
  }

  return (
    <div className="node-detail-page page-stack">
      <div className="breadcrumbs">
        <Link to={`/workspace/${project.id}`}><ArrowLeft size={14} /> Zpět do editoru</Link>
        <span>/</span>
        <span>{node.data.label}</span>
      </div>

      <section className="node-detail-heading">
        <div className="inspector-device-icon">
          <Router size={21} />
        </div>
        <div>
          <span className="eyebrow">KONFIGURACE ZAŘÍZENÍ</span>
          <h2>{node.data.label}</h2>
          <p>{node.data.model} · projekt {project.name}</p>
          <BrandTileRow className="node-detail-heading__tiles" />
        </div>
        <div className="node-detail-heading__actions">
          {saved && <span className="saved-inline"><Check size={15} /> Uloženo</span>}
          <Link
            className="button button--secondary button--small"
            to={`/analysis/${project.id}?node=${encodeURIComponent(node.id)}`}
          >
            <Activity size={15} />
            Analýza →
          </Link>
          <button
            className="button button--primary"
            disabled={hasErrors}
            onClick={saveConfiguration}
            type="button"
          >
            <Save size={16} />
            Uložit konfiguraci
          </button>
        </div>
      </section>

      {errors.interfaces && (
        <div className="inline-alert" role="alert">
          {errors.interfaces}
        </div>
      )}

      <div className="configuration-grid">
        <div className="configuration-main page-stack">
          <section className="config-section">
            <div className="config-section__heading">
              <div>
                <span className="eyebrow">IDENTITA</span>
                <h3>Základní údaje</h3>
              </div>
              <span className="section-index">01</span>
            </div>
            <div className="form-grid form-grid--two">
              <label className="field-control">
                <span>Název zařízení</span>
                <input
                  aria-invalid={Boolean(errors.hostname)}
                  onChange={(event) =>
                    updateDraft((current) => ({
                      ...current,
                      hostname: event.target.value,
                    }))
                  }
                  value={draft.hostname}
                />
                {errorFor('hostname')}
              </label>
              <label className="field-control">
                <span>Model zařízení</span>
                <input disabled value={node.data.model} />
              </label>
            </div>
          </section>

          <section className="config-section">
            <div className="config-section__heading">
              <div>
                <span className="eyebrow">ROZHRANÍ</span>
                <h3>IP konfigurace</h3>
              </div>
              <button
                className="button button--secondary button--small"
                onClick={() =>
                  updateDraft((current) => ({
                    ...current,
                    interfaces: [
                      ...current.interfaces,
                      createInterface(
                        `GigabitEthernet0/${current.interfaces.length}`,
                      ),
                    ],
                  }))
                }
                type="button"
              >
                <Plus size={15} /> Přidat rozhraní
              </button>
            </div>

            <div className="interface-list">
              {draft.interfaces.map((networkInterface, index) => (
                <article className="interface-card" key={`${networkInterface.name}-${index}`}>
                  <div className="interface-card__top">
                    <span className="interface-card__name">
                      <span className={`interface-status${networkInterface.enabled ? ' interface-status--on' : ''}`} />
                      {networkInterface.name}
                    </span>
                    <label className="switch-control">
                      <input
                        checked={networkInterface.enabled}
                        onChange={(event) =>
                          updateInterface(index, { enabled: event.target.checked })
                        }
                        type="checkbox"
                      />
                      <span>Zapnuto</span>
                    </label>
                  </div>
                  <div className="form-grid form-grid--three">
                    <label className="field-control">
                      <span>IPv4 adresa</span>
                      <input
                        aria-invalid={Boolean(errors[`interfaces.${index}.ipAddress`])}
                        inputMode="decimal"
                        onChange={(event) =>
                          updateInterface(index, { ipAddress: event.target.value })
                        }
                        placeholder="192.168.10.1"
                        value={networkInterface.ipAddress}
                      />
                      {errorFor(`interfaces.${index}.ipAddress`)}
                    </label>
                    <label className="field-control">
                      <span>Maska podsítě</span>
                      <input
                        aria-invalid={Boolean(errors[`interfaces.${index}.subnetMask`])}
                        inputMode="decimal"
                        onChange={(event) =>
                          updateInterface(index, { subnetMask: event.target.value })
                        }
                        placeholder="255.255.255.0"
                        value={networkInterface.subnetMask}
                      />
                      {errorFor(`interfaces.${index}.subnetMask`)}
                    </label>
                    <label className="field-control">
                      <span>Režim portu</span>
                      <select
                        onChange={(event) =>
                          updateInterface(index, {
                            mode: event.target.value as 'access' | 'trunk',
                          })
                        }
                        value={networkInterface.mode}
                      >
                        <option value="access">Access</option>
                        <option value="trunk">Trunk 802.1Q</option>
                      </select>
                    </label>
                  </div>
                  {networkInterface.mode === 'access' ? (
                    <label className="field-control field-control--narrow">
                      <span>VLAN ID</span>
                      <input
                        aria-invalid={Boolean(errors[`interfaces.${index}.vlanId`])}
                        max={4094}
                        min={1}
                        onChange={(event) =>
                          updateInterface(index, {
                            vlanId: Number(event.target.value),
                          })
                        }
                        type="number"
                        value={networkInterface.vlanId}
                      />
                      {errorFor(`interfaces.${index}.vlanId`)}
                    </label>
                  ) : (
                    <p className="field-hint">
                      Trunk port přenáší provoz z více VLAN.
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>

          {node.data.category === 'switch' && (
            <section className="config-section">
              <div className="config-section__heading">
                <div>
                  <span className="eyebrow">SEGMENTACE</span>
                  <h3>VLAN</h3>
                </div>
                <button
                  className="button button--secondary button--small"
                  onClick={() =>
                    updateDraft((current) => ({
                      ...current,
                      vlans: [
                        ...current.vlans,
                        { id: createId('vlan'), vlanId: 10, name: '' },
                      ],
                    }))
                  }
                  type="button"
                >
                  <Plus size={15} /> Přidat VLAN
                </button>
              </div>
              {draft.vlans.length === 0 ? (
                <p className="section-empty">Zatím není definována žádná VLAN.</p>
              ) : (
                <div className="config-record-list">
                  {draft.vlans.map((vlan, index) => (
                    <div className="config-record" key={vlan.id}>
                      <label className="field-control">
                        <span>VLAN ID</span>
                        <input
                          aria-invalid={Boolean(errors[`vlans.${index}.vlanId`])}
                          max={4094}
                          min={1}
                          onChange={(event) =>
                            updateDraft((current) => ({
                              ...current,
                              vlans: current.vlans.map((item) =>
                                item.id === vlan.id
                                  ? { ...item, vlanId: Number(event.target.value) }
                                  : item,
                              ),
                            }))
                          }
                          type="number"
                          value={vlan.vlanId}
                        />
                        {errorFor(`vlans.${index}.vlanId`)}
                      </label>
                      <label className="field-control">
                        <span>Název</span>
                        <input
                          aria-invalid={Boolean(errors[`vlans.${index}.name`])}
                          onChange={(event) =>
                            updateDraft((current) => ({
                              ...current,
                              vlans: current.vlans.map((item) =>
                                item.id === vlan.id
                                  ? { ...item, name: event.target.value }
                                  : item,
                              ),
                            }))
                          }
                          placeholder="Office"
                          value={vlan.name}
                        />
                        {errorFor(`vlans.${index}.name`)}
                      </label>
                      <button
                        aria-label={`Odebrat VLAN ${vlan.vlanId}`}
                        className="icon-button icon-button--danger"
                        onClick={() =>
                          updateDraft((current) => ({
                            ...current,
                            vlans: current.vlans.filter(
                              (item) => item.id !== vlan.id,
                            ),
                          }))
                        }
                        type="button"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {node.data.configurationCapabilities.dhcpPools && (
            <section className="config-section">
              <div className="config-section__heading">
                <div>
                  <span className="eyebrow">AUTOMATICKÉ PŘIDĚLOVÁNÍ</span>
                  <h3>DHCP pooly</h3>
                </div>
                <button
                  className="button button--secondary button--small"
                  onClick={() =>
                    updateDraft((current) => ({
                      ...current,
                      dhcpPools: [
                        ...current.dhcpPools,
                        {
                          id: createId('dhcp'),
                          name: '',
                          network: '',
                          subnetMask: '',
                          defaultGateway: '',
                          startAddress: '',
                          endAddress: '',
                        },
                      ],
                    }))
                  }
                  type="button"
                >
                  <Plus size={15} /> Přidat pool
                </button>
              </div>
              {draft.dhcpPools.length === 0 ? (
                <p className="section-empty">DHCP pool zatím není nakonfigurován.</p>
              ) : (
                <div className="config-record-list">
                  {draft.dhcpPools.map((pool, index) => (
                    <article className="config-record-card" key={pool.id}>
                      <div className="config-record-card__heading">
                        <strong>DHCP pool {index + 1}</strong>
                        <button
                          aria-label={`Odebrat DHCP pool ${index + 1}`}
                          className="icon-button icon-button--danger"
                          onClick={() =>
                            updateDraft((current) => ({
                              ...current,
                              dhcpPools: current.dhcpPools.filter(
                                (item) => item.id !== pool.id,
                              ),
                            }))
                          }
                          type="button"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="form-grid form-grid--three">
                        {[
                          ['name', 'Název poolu', 'LAN'],
                          ['network', 'Síť', '192.168.20.0'],
                          ['subnetMask', 'Maska', '255.255.255.0'],
                          ['defaultGateway', 'Výchozí brána', '192.168.20.1'],
                          ['startAddress', 'První adresa', '192.168.20.20'],
                          ['endAddress', 'Poslední adresa', '192.168.20.200'],
                        ].map(([field, label, placeholder]) => {
                          const key = field as keyof typeof pool
                          const errorKey = `dhcpPools.${index}.${field}`

                          return (
                            <label className="field-control" key={field}>
                              <span>{label}</span>
                              <input
                                aria-invalid={Boolean(errors[errorKey])}
                                inputMode={field === 'name' ? undefined : 'decimal'}
                                onChange={(event) =>
                                  updateDraft((current) => ({
                                    ...current,
                                    dhcpPools: current.dhcpPools.map((item) =>
                                      item.id === pool.id
                                        ? { ...item, [key]: event.target.value }
                                        : item,
                                    ),
                                  }))
                                }
                                placeholder={placeholder}
                                value={pool[key]}
                              />
                              {errorFor(errorKey)}
                            </label>
                          )
                        })}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="config-section">
            <div className="config-section__heading">
              <div>
                <span className="eyebrow">SMĚROVÁNÍ</span>
                <h3>Statické trasy</h3>
              </div>
              <button
                className="button button--secondary button--small"
                onClick={() =>
                  updateDraft((current) => ({
                    ...current,
                    staticRoutes: [
                      ...current.staticRoutes,
                      {
                        id: createId('route'),
                        destination: '',
                        subnetMask: '',
                        nextHop: '',
                      },
                    ],
                  }))
                }
                type="button"
              >
                <Plus size={15} /> Přidat trasu
              </button>
            </div>
            {draft.staticRoutes.length === 0 ? (
              <p className="section-empty">Statická trasa zatím není přidána.</p>
            ) : (
              <div className="config-record-list">
                {draft.staticRoutes.map((route, index) => (
                  <div className="config-record" key={route.id}>
                    {[
                      ['destination', 'Cílová síť', '10.10.0.0'],
                      ['subnetMask', 'Maska', '255.255.0.0'],
                      ['nextHop', 'Další skok', '192.168.10.254'],
                    ].map(([field, label, placeholder]) => {
                      const key = field as keyof typeof route
                      const errorKey = `staticRoutes.${index}.${field}`

                      return (
                        <label className="field-control" key={field}>
                          <span>{label}</span>
                          <input
                            aria-invalid={Boolean(errors[errorKey])}
                            inputMode="decimal"
                            onChange={(event) =>
                              updateDraft((current) => ({
                                ...current,
                                staticRoutes: current.staticRoutes.map((item) =>
                                  item.id === route.id
                                    ? { ...item, [key]: event.target.value }
                                    : item,
                                ),
                              }))
                            }
                            placeholder={placeholder}
                            value={route[key]}
                          />
                          {errorFor(errorKey)}
                        </label>
                      )
                    })}
                    <button
                      aria-label={`Odebrat statickou trasu ${index + 1}`}
                      className="icon-button icon-button--danger"
                      onClick={() =>
                        updateDraft((current) => ({
                          ...current,
                          staticRoutes: current.staticRoutes.filter(
                            (item) => item.id !== route.id,
                          ),
                        }))
                      }
                      type="button"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="configuration-aside">
          <section className="config-summary-card">
            <span className="eyebrow">PŘEHLED UZLU</span>
            <div className="inspector-device-icon">
              <Router size={20} />
            </div>
            <h3>{draft.hostname || 'Bez názvu'}</h3>
            <p>{node.data.model}</p>
            <div className="config-summary-card__stats">
              <div><span>Rozhraní</span><strong>{draft.interfaces.length}</strong></div>
              <div><span>VLAN</span><strong>{draft.vlans.length}</strong></div>
              <div><span>Trasy</span><strong>{draft.staticRoutes.length}</strong></div>
            </div>
          </section>
          <section className="validation-card">
            <div className="validation-card__header">
              <span className={`validation-card__status${hasErrors ? ' validation-card__status--error' : ''}`}>
                {hasErrors ? '!' : <Check size={13} />}
              </span>
              <div>
                <strong>{hasErrors ? 'Kontrola konfigurace' : 'Konfigurace v pořádku'}</strong>
                <span>{hasErrors ? 'Opravte označená pole.' : 'Vstupy prošly validací.'}</span>
              </div>
            </div>
            {hasErrors && (
              <ul>
                {Object.entries(errors).slice(0, 4).map(([field, message]) => (
                  <li key={field}>{message}</li>
                ))}
              </ul>
            )}
          </section>
          <button
            className="button button--secondary configuration-back"
            onClick={() => navigate(`/workspace/${project.id}`)}
            type="button"
          >
            <ArrowLeft size={15} /> Zpět na topologii
          </button>
        </aside>
      </div>
    </div>
  )
}

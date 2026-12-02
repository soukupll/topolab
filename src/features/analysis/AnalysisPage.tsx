import {
  Activity,
  Cable,
  CircleAlert,
  GitBranch,
  Router,
  Server,
  Settings2,
} from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useProjectStore } from '../../store/projectStore'
import { analyzeProject, type AnalyzedDevice } from './analysisMetrics'

function formatRate(rateMbps: number | null): string {
  if (rateMbps === null) return 'Neznámá'
  if (rateMbps >= 1000) {
    return `${Number((rateMbps / 1000).toFixed(2))} Gbps`
  }
  return `${rateMbps} Mbps`
}

function Metric({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Router
  label: string
  value: string
  detail: string
}) {
  return (
    <article className="analysis-metric">
      <div className="analysis-metric__top">
        <Icon aria-hidden="true" size={17} />
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  )
}

function DeviceRow({
  device,
  projectId,
  isSelected,
  maxThroughput,
}: {
  device: AnalyzedDevice
  projectId: string
  isSelected: boolean
  maxThroughput: number
}) {
  const rate = device.nominalThroughputMbps
  const barWidth =
    rate === null || maxThroughput === 0
      ? 0
      : Math.max(4, Math.round((rate / maxThroughput) * 100))

  return (
    <article
      className={`analysis-device-row${isSelected ? ' analysis-device-row--selected' : ''}`}
    >
      <Link
        aria-label={`Otevřít detail ${device.node.data.label}`}
        className="analysis-device-row__main"
        to={`/analysis/${projectId}?node=${encodeURIComponent(device.node.id)}`}
      >
        <span className="analysis-device-row__icon">
          <Router size={16} />
        </span>
        <span className="analysis-device-row__name">
          <strong>{device.node.data.label}</strong>
          <small>{device.node.data.model}</small>
        </span>
        <span className="analysis-device-row__rate">
          <strong>{formatRate(rate)}</strong>
          <small>Nominální propustnost</small>
        </span>
        <span className="analysis-device-row__interfaces">
          {device.configuredInterfaces}/{device.totalInterfaces}
          <small>IP rozhraní</small>
        </span>
        <span aria-hidden="true" className="analysis-device-row__arrow">
          →
        </span>
      </Link>
      <div
        aria-label={`Nominální propustnost ${barWidth} procent`}
        className="analysis-device-row__bar"
        role="img"
      >
        <span style={{ width: `${barWidth}%` }} />
      </div>
      <Link
        aria-label={`Konfigurovat ${device.node.data.label}`}
        className="analysis-device-row__configure"
        to={`/node/${encodeURIComponent(device.node.id)}`}
      >
        <Settings2 size={15} />
      </Link>
    </article>
  )
}

export function AnalysisPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const project = useProjectStore(
    (state) => state.projects.find((item) => item.id === id) ?? null,
  )

  if (!project) {
    return (
      <div className="empty-panel analysis-empty">
        <span className="empty-panel__icon"><CircleAlert size={20} /></span>
        <h3>Projekt nebyl nalezen</h3>
        <p>Vyberte existující projekt a zkuste analýzu znovu.</p>
        <Link className="button button--primary" to="/dashboard">
          Zpět na přehled →
        </Link>
      </div>
    )
  }

  const analysis = analyzeProject(project)
  const selectedNodeId = searchParams.get('node')
  const selectedDevice =
    analysis.devices.find((device) => device.node.id === selectedNodeId) ?? null
  const maxThroughput = Math.max(
    0,
    ...analysis.devices.map((device) => device.nominalThroughputMbps ?? 0),
  )
  const unconfiguredInterfaces =
    analysis.totalInterfaces - analysis.configuredInterfaces
  const firstDeviceNeedingConfiguration = analysis.devices.find(
    (device) => device.configuredInterfaces < device.totalInterfaces,
  )

  return (
    <div className="analysis-page">
      <section className="analysis-heading">
        <div className="analysis-heading__copy">
          <div className="breadcrumbs">
            <Link to="/dashboard">Projekty</Link>
            <span>/</span>
            <Link to={`/workspace/${project.id}`}>{project.name}</Link>
            <span>/</span>
            <span>Analýza</span>
          </div>
          <span className="eyebrow">~/topolab/analysis</span>
          <h2>Analýza topologie</h2>
          <p>
            Přehled konfigurace a katalogových parametrů projektu{' '}
            <strong>{project.name}</strong>.
          </p>
        </div>
        <div className="analysis-heading__actions">
          <Link
            className="button button--secondary"
            to={`/workspace/${project.id}`}
          >
            <GitBranch size={16} />
            Zpět do editoru →
          </Link>
        </div>
      </section>

      <div className="analysis-content">
        <section aria-label="Souhrn projektu" className="analysis-metrics">
          <Metric
            detail="v aktuální topologii"
            icon={Router}
            label="Zařízení"
            value={String(analysis.deviceCount).padStart(2, '0')}
          />
          <Metric
            detail="propojení mezi uzly"
            icon={Cable}
            label="Spojení"
            value={String(analysis.connectionCount).padStart(2, '0')}
          />
          <Metric
            detail={`${analysis.configuredInterfaces} z ${analysis.totalInterfaces} platně nastavených`}
            icon={Activity}
            label="IP rozhraní"
            value={`${analysis.configurationCoverage}%`}
          />
          <Metric
            detail="VLAN v konfiguracích zařízení"
            icon={Server}
            label="VLAN"
            value={String(analysis.vlanCount).padStart(2, '0')}
          />
        </section>

        <div className="analysis-main-grid">
          <section aria-labelledby="analysis-devices-title" className="analysis-device-list">
            <div className="analysis-section-heading">
              <div>
                <span className="eyebrow">MODEL / PORTY / IP</span>
                <h3 id="analysis-devices-title">Zařízení v projektu</h3>
              </div>
              <span className="analysis-section-heading__count">
                {analysis.deviceCount} uzlů
              </span>
            </div>

            {analysis.devices.length > 0 ? (
              <div className="analysis-device-list__rows">
                {analysis.devices.map((device) => (
                  <DeviceRow
                    device={device}
                    isSelected={device.node.id === selectedNodeId}
                    key={device.node.id}
                    maxThroughput={maxThroughput}
                    projectId={project.id}
                  />
                ))}
              </div>
            ) : (
              <div className="analysis-list-empty">
                <span>--</span>
                <p>Do projektu zatím nebylo přidáno žádné zařízení.</p>
                <Link
                  className="text-button"
                  to={`/workspace/${project.id}`}
                >
                  Přidat zařízení →
                </Link>
              </div>
            )}
          </section>

          <aside className="analysis-insights">
            <div className="analysis-section-heading">
              <div>
                <span className="eyebrow">KONTROLA TOPOLOGIE</span>
                <h3>Doporučení</h3>
              </div>
              <CircleAlert aria-hidden="true" size={17} />
            </div>

            {analysis.isolatedDevices.length > 0 ? (
              <div className="analysis-insight">
                <strong>
                  {analysis.isolatedDevices.length} nepřipojených zařízení
                </strong>
                <p>
                  Uzly bez spojení nejsou součástí žádné cesty v nakreslené
                  topologii.
                </p>
                <Link className="text-button" to={`/workspace/${project.id}`}>
                  Otevřít editor →
                </Link>
              </div>
            ) : analysis.deviceCount > 0 ? (
              <div className="analysis-insight">
                <strong>Všechna zařízení jsou propojená</strong>
                <p>
                  Každý uzel má alespoň jedno spojení v aktuálním grafu.
                </p>
              </div>
            ) : (
              <div className="analysis-insight">
                <strong>Začněte přidáním zařízení</strong>
                <p>Po přidání uzlů se zde zobrazí kontrola topologie.</p>
              </div>
            )}

            {unconfiguredInterfaces > 0 && (
              <div className="analysis-insight">
                <strong>{unconfiguredInterfaces} rozhraní bez platné IP</strong>
                <p>
                  Platně nakonfigurovaná rozhraní mají zapnutý port, IPv4
                  adresu a souvislou masku.
                </p>
                {firstDeviceNeedingConfiguration && (
                  <Link
                    className="text-button"
                    to={`/node/${firstDeviceNeedingConfiguration.node.id}`}
                  >
                    Otevřít konfiguraci →
                  </Link>
                )}
              </div>
            )}

            {analysis.lowestRatedDevice && (
              <div className="analysis-insight analysis-insight--rate">
                <span className="eyebrow">NEJNIŽŠÍ KATALOGOVÝ PARAMETR</span>
                <strong>{analysis.lowestRatedDevice.node.data.label}</strong>
                <p>
                  {analysis.lowestRatedDevice.node.data.throughput} ·{' '}
                  {analysis.lowestRatedDevice.node.data.model}
                </p>
                <small>
                  Jde o údaj ze specifikace zařízení, nikoli o živé měření
                  propustnosti sítě.
                </small>
              </div>
            )}
          </aside>
        </div>

        <section className="analysis-data-note">
          <Activity aria-hidden="true" size={18} />
          <p>
            <strong>
              {selectedDevice
                ? `Detail uzlu: ${selectedDevice.node.data.label}`
                : 'Modelová analýza, ne živý monitoring'}
            </strong>
            <span>
              {selectedDevice
                ? `${selectedDevice.node.data.model} · ${selectedDevice.node.data.portCount} portů · ${selectedDevice.configuredInterfaces}/${selectedDevice.totalInterfaces} platně nastavených rozhraní · ${selectedDevice.node.data.configuration.staticRoutes.length} statických tras`
                : 'Aplikace vyhodnocuje propojení a konfiguraci projektu spolu se specifikacemi katalogu. Nemá přístup k reálné telemetrii zařízení.'}
            </span>
          </p>
          {selectedDevice && (
            <Link
              className="button button--secondary"
              to={`/node/${selectedDevice.node.id}`}
            >
              Konfigurovat uzel →
            </Link>
          )}
        </section>
      </div>
    </div>
  )
}

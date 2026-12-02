import {
  ArrowUpRight,
  Check,
  Database,
  FileDown,
  FileUp,
  HardDrive,
  ShieldCheck,
} from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BrandTileRow } from '../../components/BrandTileRow'
import { parseProjectFile, serializeProject } from '../../services/importExport'
import { useProjectStore } from '../../store/projectStore'

type Message = {
  tone: 'success' | 'error'
  text: string
}

export function SettingsPage() {
  const projects = useProjectStore((state) => state.projects)
  const activeProjectId = useProjectStore((state) => state.activeProjectId)
  const importProject = useProjectStore((state) => state.importProject)
  const activeProject =
    projects.find((project) => project.id === activeProjectId) ?? null
  const navigate = useNavigate()
  const [message, setMessage] = useState<Message | null>(null)

  function exportProject() {
    if (!activeProject) {
      setMessage({
        tone: 'error',
        text: 'Nejprve vyberte projekt, který chcete exportovat.',
      })
      return
    }

    try {
      const contents = serializeProject(activeProject)
      const file = new Blob([contents], { type: 'application/json' })
      const url = URL.createObjectURL(file)
      const link = document.createElement('a')
      link.href = url
      link.download = `${activeProject.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9-]+/g, '-')
        .replace(/^-|-$/g, '') || 'topologie'}.json`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
      setMessage({
        tone: 'success',
        text: `Projekt „${activeProject.name}“ byl připraven k exportu.`,
      })
    } catch (error) {
      setMessage({
        tone: 'error',
        text:
          error instanceof Error
            ? `Export se nepodařil: ${error.message}`
            : 'Export se nepodařil.',
      })
    }
  }

  async function importProjectFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    try {
      const importedProject = parseProjectFile(await file.text())
      const projectId = importProject(importedProject)
      setMessage({
        tone: 'success',
        text: `Projekt „${importedProject.name}“ byl importován.`,
      })
      navigate(`/workspace/${projectId}`)
    } catch (error) {
      setMessage({
        tone: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Soubor se nepodařilo importovat.',
      })
    } finally {
      input.value = ''
    }
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <span className="eyebrow">PREFERENCE A DATA</span>
          <h2>Nastavení projektu</h2>
          <p>Spravujte uložení a přenos topologií mezi zařízeními.</p>
          <BrandTileRow className="page-intro__tiles" />
        </div>
        <span className="settings-local-badge">
          <ShieldCheck size={16} /> Soukromí na prvním místě
        </span>
      </section>

      {message && (
        <div
          className="inline-alert"
          role={message.tone === 'error' ? 'alert' : 'status'}
        >
          <span>{message.text}</span>
          {message.tone === 'success' && <Check size={17} />}
        </div>
      )}

      <div className="settings-grid">
        <section className="settings-card settings-card--wide">
          <div className="settings-card__heading">
            <span className="settings-card__icon">
              <FileDown size={19} />
            </span>
            <div>
              <span className="eyebrow">PŘENOS DAT</span>
              <h3>Import a export topologie</h3>
            </div>
          </div>
          <p>
            Exportujte aktivní projekt jako JSON nebo obnovte topologii z dříve
            uloženého souboru.
          </p>
          <div className="settings-project-summary">
            <div className="settings-project-summary__icon"><Database size={17} /></div>
            <div>
              <strong>{activeProject?.name ?? 'Není vybraný projekt'}</strong>
              <span>
                {activeProject
                  ? `${activeProject.nodes.length} zařízení · ${activeProject.edges.length} propojení`
                  : 'Vytvořte nebo vyberte projekt na přehledu'}
              </span>
            </div>
            {activeProject && (
              <Link
                aria-label="Otevřít aktivní projekt"
                className="icon-button"
                to={`/workspace/${activeProject.id}`}
              >
                <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
          <div className="settings-card__actions">
            <button
              className="button button--primary"
              disabled={!activeProject}
              onClick={exportProject}
              type="button"
            >
              <FileDown size={16} /> Exportovat aktivní projekt
            </button>
            <label className="button button--secondary file-picker">
              <FileUp size={16} /> Importovat JSON
              <input
                accept="application/json,.json"
                onChange={importProjectFile}
                type="file"
              />
            </label>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-card__heading">
            <span className="settings-card__icon">
              <HardDrive size={19} />
            </span>
            <div>
              <span className="eyebrow">ÚLOŽIŠTĚ</span>
              <h3>Data v prohlížeči</h3>
            </div>
          </div>
          <p>
            Projekty jsou ukládány do LocalStorage tohoto prohlížeče. Nikam se
            neodesílají.
          </p>
          <div className="settings-info-row">
            <span className="settings-info-row__dot" />
            <span>LocalStorage</span>
            <strong>Aktivní</strong>
          </div>
          <div className="settings-info-row">
            <span className="settings-info-row__dot" />
            <span>Projekty</span>
            <strong>{projects.length}</strong>
          </div>
          <div className="settings-info-row">
            <span className="settings-info-row__dot" />
            <span>Aktivní projekt</span>
            <strong>{activeProject ? 'Vybraný' : 'Žádný'}</strong>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-card__heading">
            <span className="settings-card__icon">
              <Database size={19} />
            </span>
            <div>
              <span className="eyebrow">KATALOG ZAŘÍZENÍ</span>
              <h3>Mock API</h3>
            </div>
          </div>
          <p>
            Katalog je načítán z lokálního JSON souboru přes HTTP službu, takže
            ho lze později nahradit skutečným API.
          </p>
          <div className="settings-code">/data/devices.json</div>
          <Link className="settings-text-link" to="/catalog">
            Zobrazit katalog <ArrowUpRight size={14} />
          </Link>
        </section>

        <section className="settings-card settings-card--wide settings-help-card">
          <div className="settings-card__heading">
            <span className="settings-card__icon">
              <ShieldCheck size={19} />
            </span>
            <div>
              <span className="eyebrow">OCHRANA DAT</span>
              <h3>Bezpečné používání</h3>
            </div>
          </div>
          <p>
            Importovaný soubor je před uložením kontrolován podle schématu
            topologie. Nepoužívejte projekty z nedůvěryhodných zdrojů a
            pravidelně si exportujte zálohu.
          </p>
        </section>
      </div>
    </div>
  )
}

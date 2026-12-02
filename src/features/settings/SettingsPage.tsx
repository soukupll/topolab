import {
  ArrowUpRight,
  Database,
  FileDown,
  FileUp,
  HardDrive,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandTileRow } from '../../components/BrandTileRow'
import { useProjectStore } from '../../store/projectStore'

export function SettingsPage() {
  const projects = useProjectStore((state) => state.projects)
  const activeProjectId = useProjectStore((state) => state.activeProjectId)
  const activeProject =
    projects.find((project) => project.id === activeProjectId) ?? null

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <span className="eyebrow">PREFERENCE A DATA</span>
          <h2>Nastavení projektu</h2>
          <p>Zkontrolujte lokální uložení a přehled dat projektu.</p>
          <BrandTileRow className="page-intro__tiles" />
        </div>
        <span className="settings-local-badge">
          <ShieldCheck size={16} /> Soukromí na prvním místě
        </span>
      </section>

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
            Náhled plánovaných funkcí. Import ani export souborů zatím není
            dostupný.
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
              disabled
              type="button"
            >
              <FileDown size={16} /> Exportovat aktivní projekt (připravujeme)
            </button>
            <button
              className="button button--secondary"
              disabled
              type="button"
            >
              <FileUp size={16} /> Importovat JSON (připravujeme)
            </button>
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
            Projekty zůstávají v LocalStorage tohoto prohlížeče. Tlačítka
            importu a exportu jsou pouze vizuální náhledy a soubory
            nenačítají ani nevytvářejí.
          </p>
        </section>
      </div>
    </div>
  )
}

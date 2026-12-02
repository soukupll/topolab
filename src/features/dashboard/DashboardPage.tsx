import {
  ArrowUpRight,
  Cable,
  Clock3,
  FolderPlus,
  Network,
  Plus,
  Router,
  Server,
  X,
} from 'lucide-react'
import { useState, useSyncExternalStore, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BrandTileRow } from '../../components/BrandTileRow'
import { useProjectStore } from '../../store/projectStore'
import type { NetworkProject } from '../../types/network'

function formatUpdatedAt(value: string): string {
  const timestamp = new Date(value)
  if (Number.isNaN(timestamp.getTime())) return 'Nedávno upraveno'

  return `Upraveno ${new Intl.DateTimeFormat('cs-CZ', {
    day: 'numeric',
    month: 'short',
  }).format(timestamp)}`
}

function ProjectPreview({ project }: { project: NetworkProject }) {
  return (
    <div className="project-preview" aria-hidden="true">
      <span className="project-preview__line project-preview__line--one" />
      <span className="project-preview__line project-preview__line--two" />
      <span className="project-preview__line project-preview__line--three" />
      <span className="project-preview__node project-preview__node--router">
        <Router size={14} />
      </span>
      <span className="project-preview__node project-preview__node--switch">
        <Network size={14} />
      </span>
      <span className="project-preview__node project-preview__node--server">
        <Server size={13} />
      </span>
      <span className="project-preview__node project-preview__node--client">
        <Network size={12} />
      </span>
      <span className="project-preview__count">
        {project.nodes.length} zařízení
      </span>
    </div>
  )
}

function CreateProjectDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (name: string, description: string) => void
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) return
    onCreate(name.trim(), description.trim())
  }

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        aria-labelledby="create-project-title"
        aria-modal="true"
        className="dialog-card"
        role="dialog"
      >
        <div className="dialog-card__top">
          <span className="dialog-icon">
            <FolderPlus size={19} />
          </span>
          <button
            aria-label="Zavřít dialog"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </div>
        <span className="eyebrow">NOVÁ TOPOLOGIE</span>
        <h2 id="create-project-title">Začněte nový projekt</h2>
        <p className="dialog-card__description">
          Připravíme prázdnou plochu, do které přidáte zařízení z katalogu.
        </p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="field-control">
            <span>Název projektu</span>
            <input
              autoFocus
              maxLength={60}
              onChange={(event) => setName(event.target.value)}
              placeholder="Např. Síť pro novou kancelář"
              required
              value={name}
            />
          </label>
          <label className="field-control">
            <span>Popis <small>volitelné</small></span>
            <textarea
              maxLength={180}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Krátká poznámka k topologii"
              rows={3}
              value={description}
            />
          </label>
          <div className="dialog-card__actions">
            <button className="button button--secondary" onClick={onClose} type="button">
              Zrušit
            </button>
            <button
              className="button button--primary"
              disabled={!name.trim()}
              type="submit"
            >
              <Plus size={16} />
              Vytvořit projekt
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function HeroMedia() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
  )

  if (prefersReducedMotion) {
    return (
      <img
        alt=""
        aria-hidden="true"
        className="welcome-panel__media"
        src="/assets/topolab-ascii-header.png"
      />
    )
  }

  return (
    <video
      aria-hidden="true"
      autoPlay
      className="welcome-panel__media"
      loop
      muted
      playsInline
      poster="/assets/topolab-ascii-header.png"
      preload="metadata"
      src="/assets/ascii-art.mp4"
    />
  )
}

export function DashboardPage() {
  const projects = useProjectStore((state) => state.projects)
  const activeProjectId = useProjectStore((state) => state.activeProjectId)
  const createProject = useProjectStore((state) => state.createProject)
  const navigate = useNavigate()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const analysisProject =
    projects.find((project) => project.id === activeProjectId) ?? projects[0]

  const totalNodes = projects.reduce(
    (total, project) => total + project.nodes.length,
    0,
  )
  const totalConnections = projects.reduce(
    (total, project) => total + project.edges.length,
    0,
  )

  function handleCreate(name: string, description: string) {
    const projectId = createProject(name, description)
    setIsDialogOpen(false)
    navigate(`/workspace/${projectId}`)
  }

  return (
    <div className="page-stack">
      <section className="welcome-panel">
        <HeroMedia />
        <div className="welcome-panel__copy">
          <span className="eyebrow">SÍŤOVÝ NÁVRHÁŘ · BETA</span>
          <h2>
            <span>Vaše síť.</span>
            <span>Váš plán.</span>
          </h2>
          <p>
            Navrhujte topologie, propojujte zařízení a připravte konfiguraci
            přehledně na jednom místě.
          </p>
          <div className="welcome-panel__actions">
            <button
              className="button button--primary"
              onClick={() => setIsDialogOpen(true)}
              type="button"
            >
              <Plus size={17} />
              Nový projekt
            </button>
            <Link className="button button--ghost" to="/catalog">
              Projít katalog <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <div className="dashboard-main-band">
      <section aria-label="Souhrn projektů" className="metrics-grid">
        <article className="metric-card">
          <div className="metric-card__icon">
            <Network size={17} />
          </div>
          <span>Celkem projektů</span>
          <strong>{projects.length.toString().padStart(2, '0')}</strong>
          <small>lokálně uložené topologie</small>
        </article>
        <article className="metric-card">
          <div className="metric-card__icon">
            <Router size={17} />
          </div>
          <span>Zařízení</span>
          <strong>{totalNodes.toString().padStart(2, '0')}</strong>
          <small>napříč všemi projekty</small>
        </article>
        <article className="metric-card">
          <div className="metric-card__icon">
            <Cable size={17} />
          </div>
          <span>Propojení</span>
          <strong>{totalConnections.toString().padStart(2, '0')}</strong>
          <small>aktivní vazby v topologiích</small>
        </article>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">VAŠE PRÁCE</span>
            <h2>Poslední projekty</h2>
          </div>
          <button
            className="button button--secondary button--small"
            onClick={() => setIsDialogOpen(true)}
            type="button"
          >
            <Plus size={15} />
            Vytvořit projekt
          </button>
        </div>

        {projects.length > 0 ? (
          <div className="projects-grid">
            {projects.map((project, index) => (
              <Link
                className="project-card"
                key={project.id}
                to={`/workspace/${project.id}`}
              >
                <ProjectPreview project={project} />
                <div className="project-card__body">
                  <div className="project-card__heading">
                    <span className="project-card__number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>
                      {formatUpdatedAt(project.updatedAt)}
                    </span>
                  </div>
                  <h3>{project.name}</h3>
                  <p>{project.description || 'Bez popisu'}</p>
                  <div className="project-card__footer">
                    <span><Router size={14} /> {project.nodes.length} zařízení</span>
                    <span><Cable size={14} /> {project.edges.length} propojení</span>
                    <span className="project-card__open">Otevřít <ArrowUpRight size={14} /></span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <span className="empty-panel__icon"><Network size={22} /></span>
            <h3>Zatím tu není žádný projekt</h3>
            <p>Založte první topologii a přidejte do ní síťová zařízení.</p>
            <button
              className="button button--primary"
              onClick={() => setIsDialogOpen(true)}
              type="button"
            >
              <Plus size={16} /> Vytvořit první projekt
            </button>
          </div>
        )}
      </section>
      </div>

      <section className="dashboard-note">
        <div className="dashboard-note__icon"><Clock3 size={17} /></div>
        <p>
          <strong>Tip na začátek</strong>
          <span>Zařízení můžete v editoru přetáhnout z katalogu přímo na plátno.</span>
        </p>
        {analysisProject ? (
          <Link to={`/analysis/${analysisProject.id}`}>
            Otevřít analýzu →
          </Link>
        ) : (
          <Link to="/catalog">Otevřít katalog →</Link>
        )}
        <BrandTileRow className="dashboard-note__tiles" />
      </section>

      {isDialogOpen && (
        <CreateProjectDialog
          onClose={() => setIsDialogOpen(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  )
}

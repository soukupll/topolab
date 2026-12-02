import {
  GitBranch,
  Monitor,
  Router,
  Server,
  ShieldCheck,
} from 'lucide-react'

const brandIcons = [
  { id: 'router', Icon: Router },
  { id: 'connections', Icon: GitBranch },
  { id: 'server', Icon: Server },
  { id: 'workstation', Icon: Monitor },
  { id: 'security', Icon: ShieldCheck },
]

export function BrandTileRow({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`brand-tile-row${className ? ` ${className}` : ''}`}
    >
      {brandIcons.map(({ id, Icon }) => (
        <span className="brand-tile" key={id}>
          <Icon aria-hidden="true" size={18} strokeWidth={2.2} />
        </span>
      ))}
    </div>
  )
}

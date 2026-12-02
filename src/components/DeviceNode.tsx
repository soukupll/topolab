import {
  GitBranch,
  Monitor,
  Router,
  Server,
  ShieldCheck,
  Wifi,
} from 'lucide-react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { DeviceCategory, DeviceFlowNode } from '../types/network'

const deviceIcons = {
  router: Router,
  switch: GitBranch,
  server: Server,
  endpoint: Monitor,
  wireless: Wifi,
  security: ShieldCheck,
} satisfies Record<DeviceCategory, typeof Router>

const categoryLabels: Record<DeviceCategory, string> = {
  router: 'ROUTER',
  switch: 'SWITCH',
  server: 'SERVER',
  endpoint: 'ENDPOINT',
  wireless: 'WIRELESS',
  security: 'SECURITY',
}

export function DeviceNodeComponent({
  data,
  selected,
}: NodeProps<DeviceFlowNode>) {
  const Icon = deviceIcons[data.category]
  const address =
    data.configuration.interfaces.find(
      (networkInterface) => networkInterface.ipAddress,
    )?.ipAddress ?? 'Čeká na konfiguraci'

  return (
    <div
      className={`device-node${selected ? ' device-node--selected' : ''}`}
    >
      <Handle className="device-node__handle" position={Position.Left} type="target" />
      <div className="device-node__header">
        <span className="device-node__icon">
          <Icon size={17} />
        </span>
        <span className="device-node__category">{categoryLabels[data.category]}</span>
        <span
          className={`device-node__status${data.status === 'offline' ? ' device-node__status--offline' : ''}`}
          title={data.status === 'online' ? 'Aktivní' : 'Neaktivní'}
        >
          {data.status === 'online' ? 'UP' : 'OFF'}
        </span>
      </div>
      <strong className="device-node__label">{data.label}</strong>
      <span className="device-node__model">{data.model}</span>
      <div className="device-node__footer">
        <span>{data.portCount} portů</span>
        <span className="device-node__address">{address}</span>
      </div>
      <Handle
        className="device-node__handle"
        id="output"
        position={Position.Right}
        type="source"
      />
    </div>
  )
}

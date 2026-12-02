import {
  isValidIPv4,
  isValidSubnetMask,
} from '../configuration/networkValidation'
import type { DeviceFlowNode, NetworkProject } from '../../types/network'

export interface AnalyzedDevice {
  node: DeviceFlowNode
  connections: number
  configuredInterfaces: number
  totalInterfaces: number
  nominalThroughputMbps: number | null
}

interface ProjectAnalysis {
  devices: AnalyzedDevice[]
  deviceCount: number
  connectionCount: number
  configuredInterfaces: number
  totalInterfaces: number
  configurationCoverage: number
  vlanCount: number
  dhcpPoolCount: number
  staticRouteCount: number
  isolatedDevices: AnalyzedDevice[]
  lowestRatedDevice: AnalyzedDevice | null
}

export function parseThroughputMbps(value: string): number | null {
  const match = /^(\d+(?:\.\d+)?)\s*(Mbps|Gbps)$/i.exec(value.trim())
  if (!match) return null

  const amount = Number(match[1])
  if (!Number.isFinite(amount) || amount <= 0) return null

  return match[2].toLowerCase() === 'gbps' ? amount * 1000 : amount
}

function countConfiguredInterfaces(node: DeviceFlowNode): number {
  return node.data.configuration.interfaces.filter(
    (networkInterface) =>
      networkInterface.enabled &&
      isValidIPv4(networkInterface.ipAddress) &&
      isValidSubnetMask(networkInterface.subnetMask),
  ).length
}

export function analyzeProject(project: NetworkProject): ProjectAnalysis {
  const devices = project.nodes.map((node) => {
    const connections = project.edges.filter(
      (edge) => edge.source === node.id || edge.target === node.id,
    ).length

    return {
      node,
      connections,
      configuredInterfaces: countConfiguredInterfaces(node),
      totalInterfaces: node.data.configuration.interfaces.length,
      nominalThroughputMbps: parseThroughputMbps(node.data.throughput),
    }
  })

  const configuredInterfaces = devices.reduce(
    (total, device) => total + device.configuredInterfaces,
    0,
  )
  const totalInterfaces = devices.reduce(
    (total, device) => total + device.totalInterfaces,
    0,
  )
  const ratedDevices = devices
    .map((device) => ({
      device,
      rate: device.nominalThroughputMbps,
    }))
    .filter(
      (
        entry,
      ): entry is { device: AnalyzedDevice; rate: number } =>
        entry.rate !== null,
    )
  const lowestRatedDevice =
    ratedDevices.reduce<(typeof ratedDevices)[number] | null>(
      (lowest, current) =>
        lowest === null || current.rate < lowest.rate ? current : lowest,
      null,
    )?.device ?? null

  return {
    devices,
    deviceCount: devices.length,
    connectionCount: project.edges.length,
    configuredInterfaces,
    totalInterfaces,
    configurationCoverage:
      totalInterfaces === 0
        ? 0
        : Math.round((configuredInterfaces / totalInterfaces) * 100),
    vlanCount: devices.reduce(
      (total, device) => total + device.node.data.configuration.vlans.length,
      0,
    ),
    dhcpPoolCount: devices.reduce(
      (total, device) => total + device.node.data.configuration.dhcpPools.length,
      0,
    ),
    staticRouteCount: devices.reduce(
      (total, device) =>
        total + device.node.data.configuration.staticRoutes.length,
      0,
    ),
    isolatedDevices: devices.filter((device) => device.connections === 0),
    lowestRatedDevice,
  }
}

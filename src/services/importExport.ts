import type {
  DeviceCategory,
  DeviceConfiguration,
  DeviceFlowNode,
  NetworkProject,
  TopologyEdge,
} from '../types/network'
import { createId } from '../utils/id'

const SCHEMA_VERSION = 1

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isDeviceCategory(value: unknown): value is DeviceCategory {
  return (
    value === 'router' ||
    value === 'switch' ||
    value === 'server' ||
    value === 'endpoint' ||
    value === 'wireless' ||
    value === 'security'
  )
}

function isConfiguration(value: unknown): value is DeviceConfiguration {
  if (!isRecord(value)) return false

  return (
    typeof value.hostname === 'string' &&
    Array.isArray(value.interfaces) &&
    value.interfaces.every(
      (item) =>
        isRecord(item) &&
        typeof item.name === 'string' &&
        typeof item.ipAddress === 'string' &&
        typeof item.subnetMask === 'string' &&
        typeof item.enabled === 'boolean' &&
        (item.mode === 'access' || item.mode === 'trunk') &&
        typeof item.vlanId === 'number',
    ) &&
    Array.isArray(value.vlans) &&
    value.vlans.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.vlanId === 'number' &&
        typeof item.name === 'string',
    ) &&
    Array.isArray(value.dhcpPools) &&
    value.dhcpPools.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.network === 'string' &&
        typeof item.subnetMask === 'string' &&
        typeof item.defaultGateway === 'string' &&
        typeof item.startAddress === 'string' &&
        typeof item.endAddress === 'string',
    ) &&
    Array.isArray(value.staticRoutes) &&
    value.staticRoutes.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.destination === 'string' &&
        typeof item.subnetMask === 'string' &&
        typeof item.nextHop === 'string',
    )
  )
}

function isDeviceNode(value: unknown): value is DeviceFlowNode {
  if (!isRecord(value) || !isRecord(value.position) || !isRecord(value.data)) {
    return false
  }

  return (
    typeof value.id === 'string' &&
    value.type === 'device' &&
    typeof value.position.x === 'number' &&
    Number.isFinite(value.position.x) &&
    typeof value.position.y === 'number' &&
    Number.isFinite(value.position.y) &&
    typeof value.data.deviceId === 'string' &&
    typeof value.data.label === 'string' &&
    typeof value.data.model === 'string' &&
    isDeviceCategory(value.data.category) &&
    value.data.icon === value.data.category &&
    typeof value.data.portCount === 'number' &&
    typeof value.data.throughput === 'string' &&
    (value.data.status === 'online' || value.data.status === 'offline') &&
    isConfiguration(value.data.configuration)
  )
}

function isTopologyEdge(value: unknown): value is TopologyEdge {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.source === 'string' &&
    typeof value.target === 'string'
  )
}

export function isNetworkProject(value: unknown): value is NetworkProject {
  if (!isRecord(value) || !Array.isArray(value.nodes) || !Array.isArray(value.edges)) {
    return false
  }

  if (
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.createdAt !== 'string' ||
    typeof value.updatedAt !== 'string' ||
    !value.nodes.every(isDeviceNode) ||
    !value.edges.every(isTopologyEdge)
  ) {
    return false
  }

  const nodeIds = new Set(value.nodes.map((node) => node.id))
  return value.edges.every(
    (edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target),
  )
}

export function serializeProject(project: NetworkProject): string {
  return JSON.stringify(
    {
      schemaVersion: SCHEMA_VERSION,
      project,
    },
    null,
    2,
  )
}

export function parseProjectFile(contents: string): NetworkProject {
  let parsed: unknown

  try {
    parsed = JSON.parse(contents)
  } catch {
    throw new Error('Soubor neobsahuje platný JSON.')
  }

  if (!isRecord(parsed) || parsed.schemaVersion !== SCHEMA_VERSION) {
    throw new Error('Soubor má nepodporovanou verzi formátu.')
  }

  const project = parsed.project
  if (!isNetworkProject(project)) {
    throw new Error('Soubor neobsahuje platnou síťovou topologii.')
  }

  const timestamp = new Date().toISOString()

  return {
    ...project,
    id: createId('project'),
    name: `${project.name} (import)`,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

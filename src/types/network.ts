import type { Edge, Node } from '@xyflow/react'

export type DeviceCategory =
  | 'router'
  | 'switch'
  | 'server'
  | 'endpoint'
  | 'wireless'
  | 'security'

export interface DeviceConfigurationCapabilities {
  dhcpPools: boolean
}

export interface CatalogDevice {
  id: string
  name: string
  model: string
  category: DeviceCategory
  icon: DeviceCategory
  portCount: number
  throughput: string
  description: string
  capabilities: string[]
  configurationCapabilities: DeviceConfigurationCapabilities
}

export interface NetworkInterfaceConfig {
  name: string
  ipAddress: string
  subnetMask: string
  enabled: boolean
  mode: 'access' | 'trunk'
  vlanId: number
}

interface VlanConfig {
  id: string
  vlanId: number
  name: string
}

interface DhcpPoolConfig {
  id: string
  name: string
  network: string
  subnetMask: string
  defaultGateway: string
  startAddress: string
  endAddress: string
}

interface StaticRouteConfig {
  id: string
  destination: string
  subnetMask: string
  nextHop: string
}

export interface DeviceConfiguration {
  hostname: string
  interfaces: NetworkInterfaceConfig[]
  vlans: VlanConfig[]
  dhcpPools: DhcpPoolConfig[]
  staticRoutes: StaticRouteConfig[]
}

interface DeviceNodeData extends Record<string, unknown> {
  deviceId: string
  label: string
  model: string
  category: DeviceCategory
  icon: DeviceCategory
  portCount: number
  throughput: string
  status: 'online' | 'offline'
  configurationCapabilities: DeviceConfigurationCapabilities
  configuration: DeviceConfiguration
}

export type DeviceFlowNode = Node<DeviceNodeData, 'device'>
export type TopologyEdge = Edge

export interface NetworkProject {
  id: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
  nodes: DeviceFlowNode[]
  edges: TopologyEdge[]
}

import { createDefaultConfiguration } from '../configuration/configurationFactory'
import type {
  DeviceFlowNode,
  NetworkProject,
} from '../../types/network'
import { analyzeProject, parseThroughputMbps } from './analysisMetrics'

function createNode(
  id: string,
  throughput: string,
  ipAddress: string,
): DeviceFlowNode {
  const configuration = createDefaultConfiguration(`${id}-host`, 1, 'router')
  configuration.interfaces[0] = {
    ...configuration.interfaces[0],
    ipAddress,
    subnetMask: '255.255.255.0',
    enabled: true,
  }

  return {
    id,
    type: 'device',
    position: { x: 0, y: 0 },
    data: {
      deviceId: id,
      label: id.toUpperCase(),
      model: id,
      category: 'router',
      icon: 'router',
      portCount: 1,
      throughput,
      status: 'online',
      configurationCapabilities: { dhcpPools: true },
      configuration,
    },
  }
}

const project: NetworkProject = {
  id: 'analysis-test',
  name: 'Test network',
  description: '',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:00:00.000Z',
  nodes: [
    createNode('router-a', '1 Gbps', '192.168.1.1'),
    createNode('router-b', '100 Mbps', ''),
    createNode('router-c', 'unsupported', ''),
  ],
  edges: [
    {
      id: 'connection-a-b',
      source: 'router-a',
      target: 'router-b',
    },
  ],
}

describe('parseThroughputMbps', () => {
  it('normalizes catalog rates to megabits per second', () => {
    expect(parseThroughputMbps('100 Mbps')).toBe(100)
    expect(parseThroughputMbps('1.2 Gbps')).toBe(1200)
    expect(parseThroughputMbps('unknown')).toBeNull()
  })
})

describe('analyzeProject', () => {
  it('summarizes connections, valid configuration, isolated devices, and rated bottlenecks', () => {
    const analysis = analyzeProject(project)

    expect(analysis.deviceCount).toBe(3)
    expect(analysis.connectionCount).toBe(1)
    expect(analysis.configuredInterfaces).toBe(1)
    expect(analysis.totalInterfaces).toBe(3)
    expect(analysis.configurationCoverage).toBe(33)
    expect(analysis.isolatedDevices.map(({ node }) => node.id)).toEqual([
      'router-c',
    ])
    expect(analysis.lowestRatedDevice?.node.id).toBe('router-b')
  })
})

import type { NetworkProject } from '../types/network'
import {
  isNetworkProject,
  migrateLegacyProjectCapabilities,
} from './projectValidation'

const project: NetworkProject = {
  id: 'test-project',
  name: 'Testovací síť',
  description: 'Testovací topologie',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:00:00.000Z',
  nodes: [],
  edges: [],
}

describe('stored project validation', () => {
  it('accepts a structurally valid project', () => {
    expect(isNetworkProject(project)).toBe(true)
  })

  it('rejects connections that point to missing nodes', () => {
    const invalidProject = {
      ...project,
      edges: [{ id: 'edge-1', source: 'missing-a', target: 'missing-b' }],
    }

    expect(isNetworkProject(invalidProject)).toBe(false)
  })

  it('rejects projects with invalid top-level data', () => {
    expect(isNetworkProject({ ...project, name: null })).toBe(false)
  })

  it('migrates older projects and removes unsupported DHCP pools', () => {
    const legacyNode = {
      id: 'pc-1',
      type: 'device',
      position: { x: 0, y: 0 },
      data: {
        deviceId: 'workstation-pc',
        label: 'PC-01',
        model: 'Desktop PC',
        category: 'endpoint',
        icon: 'endpoint',
        portCount: 1,
        throughput: '1 Gbps',
        status: 'online',
        configuration: {
          hostname: 'PC-01',
          interfaces: [],
          vlans: [],
          dhcpPools: [
            {
              id: 'pool-1',
              name: 'LAN',
              network: '192.168.1.0',
              subnetMask: '255.255.255.0',
              defaultGateway: '192.168.1.1',
              startAddress: '192.168.1.10',
              endAddress: '192.168.1.100',
            },
          ],
          staticRoutes: [],
        },
      },
    }
    const migrated = migrateLegacyProjectCapabilities([
      { ...project, nodes: [legacyNode] },
    ])

    expect(Array.isArray(migrated)).toBe(true)
    if (!Array.isArray(migrated) || !isNetworkProject(migrated[0])) {
      throw new Error('Legacy project did not migrate to the current schema.')
    }

    expect(migrated[0].nodes[0].data.configurationCapabilities).toEqual({
      dhcpPools: false,
    })
    expect(migrated[0].nodes[0].data.configuration.dhcpPools).toEqual([])
  })
})

import { create } from 'zustand'
import type {
  CatalogDevice,
  DeviceConfiguration,
  DeviceFlowNode,
  NetworkProject,
  TopologyEdge,
} from '../types/network'
import { createDefaultConfiguration } from '../features/configuration/configurationFactory'
import { isNetworkProject } from '../services/importExport'
import { createId } from '../utils/id'

const STORAGE_KEY = 'topolab.projects.v1'

function createDeviceNode(
  device: Pick<
    CatalogDevice,
    'id' | 'name' | 'model' | 'category' | 'icon' | 'portCount' | 'throughput'
  >,
  position: { x: number; y: number },
): DeviceFlowNode {
  const hostname = device.name.toUpperCase().replace(/[^A-Z0-9]+/g, '-')

  return {
    id: createId('node'),
    type: 'device',
    position,
    data: {
      deviceId: device.id,
      label: hostname,
      model: device.model,
      category: device.category,
      icon: device.icon,
      portCount: device.portCount,
      throughput: device.throughput,
      status: 'online',
      configuration: createDefaultConfiguration(
        hostname,
        device.portCount,
        device.category,
      ),
    },
  }
}

function setSeedNodeAddress(
  node: DeviceFlowNode,
  ipAddress: string,
): DeviceFlowNode {
  const [firstInterface, ...otherInterfaces] =
    node.data.configuration.interfaces

  return {
    ...node,
    data: {
      ...node.data,
      configuration: {
        ...node.data.configuration,
        interfaces: [
          {
            ...firstInterface,
            ipAddress,
            subnetMask: '255.255.255.0',
            enabled: true,
          },
          ...otherInterfaces,
        ],
      },
    },
  }
}

function createStarterProject(): NetworkProject {
  const router = setSeedNodeAddress(
    createDeviceNode(
      {
        id: 'router-isr-4331',
        name: 'RTR-EDGE',
        model: 'ISR 4331',
        category: 'router',
        icon: 'router',
        portCount: 3,
        throughput: '100 Mbps',
      },
      { x: 80, y: 170 },
    ),
    '192.168.10.1',
  )
  const switchNode = setSeedNodeAddress(
    createDeviceNode(
      {
        id: 'switch-catalyst-9200',
        name: 'SW-CORE',
        model: 'Catalyst 9200L',
        category: 'switch',
        icon: 'switch',
        portCount: 24,
        throughput: '1 Gbps',
      },
      { x: 390, y: 170 },
    ),
    '192.168.10.2',
  )
  const server = setSeedNodeAddress(
    createDeviceNode(
      {
        id: 'server-proliant-microserver',
        name: 'SRV-DHCP',
        model: 'ProLiant MicroServer',
        category: 'server',
        icon: 'server',
        portCount: 2,
        throughput: '1 Gbps',
      },
      { x: 700, y: 70 },
    ),
    '192.168.10.10',
  )
  const workstation = setSeedNodeAddress(
    createDeviceNode(
      {
        id: 'workstation-pc',
        name: 'PC-01',
        model: 'Desktop PC',
        category: 'endpoint',
        icon: 'endpoint',
        portCount: 1,
        throughput: '1 Gbps',
      },
      { x: 700, y: 270 },
    ),
    '192.168.10.21',
  )
  const accessPoint = createDeviceNode(
    {
      id: 'access-point-9100',
      name: 'AP-OFFICE',
      model: 'Catalyst 9100',
      category: 'wireless',
      icon: 'wireless',
      portCount: 2,
      throughput: '1.2 Gbps',
    },
    { x: 390, y: 390 },
  )

  router.data.configuration.staticRoutes.push({
    id: 'route-default',
    destination: '0.0.0.0',
    subnetMask: '0.0.0.0',
    nextHop: '192.168.10.254',
  })
  switchNode.data.configuration.vlans.push({
    id: 'vlan-20',
    vlanId: 20,
    name: 'Office',
  })

  const timestamp = new Date().toISOString()

  return {
    id: 'starter-topology',
    name: 'Kancelářská síť',
    description: 'Základní topologie malé kanceláře',
    createdAt: timestamp,
    updatedAt: timestamp,
    nodes: [router, switchNode, server, workstation, accessPoint],
    edges: [
      {
        id: 'connection-router-switch',
        source: router.id,
        target: switchNode.id,
        animated: true,
        type: 'smoothstep',
      },
      {
        id: 'connection-switch-server',
        source: switchNode.id,
        target: server.id,
        type: 'smoothstep',
      },
      {
        id: 'connection-switch-workstation',
        source: switchNode.id,
        target: workstation.id,
        type: 'smoothstep',
      },
      {
        id: 'connection-switch-access-point',
        source: switchNode.id,
        target: accessPoint.id,
        type: 'smoothstep',
      },
    ],
  }
}

function readProjects(): { projects: NetworkProject[]; error: string | null } {
  const starter = createStarterProject()

  if (typeof window === 'undefined') {
    return { projects: [starter], error: null }
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === null) return { projects: [starter], error: null }

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed) || !parsed.every(isNetworkProject)) {
      throw new Error('Uložená data nemají očekávaný formát.')
    }

    return { projects: parsed, error: null }
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : 'Neznámá chyba úložiště.'

    return {
      projects: [starter],
      error: `Uložené projekty se nepodařilo načíst: ${detail}`,
    }
  }
}

const initialData = readProjects()

interface ProjectStore {
  projects: NetworkProject[]
  activeProjectId: string | null
  storageError: string | null
  revision: number
  setActiveProject: (projectId: string) => void
  createProject: (name: string, description?: string) => string
  addNodeToProject: (projectId: string, node: DeviceFlowNode) => void
  updateProjectGraph: (
    projectId: string,
    nodes: DeviceFlowNode[],
    edges: TopologyEdge[],
  ) => void
  updateNodeConfiguration: (
    projectId: string,
    nodeId: string,
    configuration: DeviceConfiguration,
  ) => void
  importProject: (project: NetworkProject) => string
  persistProjects: () => void
  clearStorageError: () => void
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: initialData.projects,
  activeProjectId: initialData.projects[0]?.id ?? null,
  storageError: initialData.error,
  revision: 0,
  setActiveProject: (projectId) => set({ activeProjectId: projectId }),
  createProject: (name, description = '') => {
    const timestamp = new Date().toISOString()
    const project: NetworkProject = {
      id: createId('project'),
      name: name.trim(),
      description: description.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      nodes: [],
      edges: [],
    }

    set((state) => ({
      projects: [project, ...state.projects],
      activeProjectId: project.id,
      revision: state.revision + 1,
    }))

    return project.id
  },
  addNodeToProject: (projectId, node) =>
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              updatedAt: new Date().toISOString(),
              nodes: [...project.nodes, node],
            }
          : project,
      ),
      revision: state.revision + 1,
    })),
  updateProjectGraph: (projectId, nodes, edges) =>
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              updatedAt: new Date().toISOString(),
              nodes,
              edges,
            }
          : project,
      ),
      revision: state.revision + 1,
    })),
  updateNodeConfiguration: (projectId, nodeId, configuration) =>
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              updatedAt: new Date().toISOString(),
              nodes: project.nodes.map((node) =>
                node.id === nodeId
                  ? {
                      ...node,
                      data: {
                        ...node.data,
                        label: configuration.hostname,
                        configuration,
                      },
                    }
                  : node,
              ),
            }
          : project,
      ),
      revision: state.revision + 1,
    })),
  importProject: (project) => {
    const timestamp = new Date().toISOString()
    const imported: NetworkProject = {
      ...project,
      id: createId('project'),
      name: project.name.replace(/ \(import\)$/, ''),
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    set((state) => ({
      projects: [imported, ...state.projects],
      activeProjectId: imported.id,
      revision: state.revision + 1,
    }))

    return imported.id
  },
  persistProjects: () => {
    if (typeof window === 'undefined') return

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(get().projects))
      set({ storageError: null })
    } catch (error) {
      const detail =
        error instanceof Error ? error.message : 'Neznámá chyba úložiště.'
      set({
        storageError: `Projekty se nepodařilo uložit do LocalStorage: ${detail}`,
      })
    }
  },
  clearStorageError: () => set({ storageError: null }),
}))

export function createNodeForDevice(
  device: CatalogDevice,
  position: { x: number; y: number },
): DeviceFlowNode {
  return createDeviceNode(device, position)
}

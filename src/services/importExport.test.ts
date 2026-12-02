import {
  parseProjectFile,
  serializeProject,
} from './importExport'
import type { NetworkProject } from '../types/network'

const project: NetworkProject = {
  id: 'test-project',
  name: 'Testovací síť',
  description: 'Testovací topologie',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:00:00.000Z',
  nodes: [],
  edges: [],
}

describe('project JSON import and export', () => {
  it('round-trips a versioned project and assigns it a new identity', () => {
    const imported = parseProjectFile(serializeProject(project))

    expect(imported.name).toBe('Testovací síť (import)')
    expect(imported.id).not.toBe(project.id)
    expect(imported.nodes).toEqual([])
    expect(imported.edges).toEqual([])
  })

  it('rejects invalid JSON and unsupported schema versions', () => {
    expect(() => parseProjectFile('{')).toThrow('platný JSON')
    expect(() =>
      parseProjectFile(JSON.stringify({ schemaVersion: 2, project })),
    ).toThrow('nepodporovanou verzi')
  })

  it('rejects connections that point to missing nodes', () => {
    const invalidProject = {
      ...project,
      edges: [{ id: 'edge-1', source: 'missing-a', target: 'missing-b' }],
    }

    expect(() =>
      parseProjectFile(
        JSON.stringify({ schemaVersion: 1, project: invalidProject }),
      ),
    ).toThrow('platnou síťovou topologii')
  })
})

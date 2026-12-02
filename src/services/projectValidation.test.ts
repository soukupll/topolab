import type { NetworkProject } from '../types/network'
import { isNetworkProject } from './projectValidation'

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
})

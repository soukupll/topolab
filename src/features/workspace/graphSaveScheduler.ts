import type { NetworkProject } from '../../types/network'

type GraphSnapshot = Pick<NetworkProject, 'nodes' | 'edges'>

export function createGraphSaveScheduler(save: (graph: GraphSnapshot) => void) {
  let pendingGraph: GraphSnapshot | null = null
  let timeout: ReturnType<typeof setTimeout> | null = null

  return {
    schedule(graph: GraphSnapshot) {
      pendingGraph = graph
      if (timeout !== null) clearTimeout(timeout)
      timeout = setTimeout(() => {
        timeout = null
        const graphToSave = pendingGraph
        pendingGraph = null
        if (graphToSave !== null) save(graphToSave)
      }, 400)
    },
    flush() {
      if (timeout === null) return
      clearTimeout(timeout)
      timeout = null
      const graphToSave = pendingGraph
      pendingGraph = null
      if (graphToSave !== null) save(graphToSave)
    },
  }
}

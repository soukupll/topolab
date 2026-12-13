import { createGraphSaveScheduler } from './graphSaveScheduler'
import type { NetworkProject } from '../../types/network'

const graph: Pick<NetworkProject, 'nodes' | 'edges'> = {
  nodes: [],
  edges: [],
}

describe('graph save scheduler', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('coalesces edits and saves the latest graph after the delay', () => {
    const save = jest.fn()
    const scheduler = createGraphSaveScheduler(save)
    const latestGraph: typeof graph = {
      nodes: [],
      edges: [{ id: 'edge-1', source: 'node-a', target: 'node-b' }],
    }

    scheduler.schedule(graph)
    jest.advanceTimersByTime(200)
    scheduler.schedule(latestGraph)

    jest.advanceTimersByTime(399)
    expect(save).not.toHaveBeenCalled()

    jest.advanceTimersByTime(1)
    expect(save).toHaveBeenCalledTimes(1)
    expect(save).toHaveBeenCalledWith(latestGraph)
  })

  it('flushes the pending graph immediately without a duplicate save', () => {
    const save = jest.fn()
    const scheduler = createGraphSaveScheduler(save)
    scheduler.schedule(graph)

    scheduler.flush()
    jest.runOnlyPendingTimers()

    expect(save).toHaveBeenCalledTimes(1)
    expect(save).toHaveBeenCalledWith(graph)
  })
})

import { DeviceInfo, ConnectionState, TransferProtocol } from '../../types'

export interface LocalNetworkService {
  start(): Promise<void>
  stop(): Promise<void>
  broadcastPresence(device: DeviceInfo): void
  sendChunk(chunk: ArrayBuffer): Promise<void>
  onMessage(callback: (data: ArrayBuffer) => void): void
  getConnectionState(): ConnectionState
}

export function createLocalNetworkService(protocol: TransferProtocol = 'local-network'): LocalNetworkService {
  const state: ConnectionState = {
    deviceId: null,
    status: 'disconnected',
    protocol,
    latency: null,
    connectedAt: null,
  }

  const listeners = new Set<(data: ArrayBuffer) => void>()

  return {
    async start(): Promise<void> {
      state.status = 'discovering'
    },
    async stop(): Promise<void> {
      state.status = 'disconnected'
    },
    broadcastPresence(_device: DeviceInfo): void {
      state.status = 'connected'
    },
    async sendChunk(_chunk: ArrayBuffer): Promise<void> {
      state.status = 'connected'
    },
    onMessage(callback: (data: ArrayBuffer) => void): void {
      listeners.add(callback)
    },
    getConnectionState(): ConnectionState {
      return state
    },
  }
}

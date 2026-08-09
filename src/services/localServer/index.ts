import { ConnectionState } from '../../types'

export interface LocalServerService {
  start(port: number): Promise<void>
  stop(): Promise<void>
  sendToDevice(deviceId: string, data: ArrayBuffer): Promise<void>
  onConnection(callback: (deviceId: string) => void): void
  onData(callback: (deviceId: string, data: ArrayBuffer) => void): void
  getState(): ConnectionState
}

export function createLocalServerService(_port = 0): LocalServerService {
  const state: ConnectionState = {
    deviceId: null,
    status: 'disconnected',
    protocol: 'local-server',
    latency: null,
    connectedAt: null,
  }

  const connectionListeners = new Set<(deviceId: string) => void>()
  const dataListeners = new Set<(deviceId: string, data: ArrayBuffer) => void>()

return {
    async start(_p: number): Promise<void> {
      state.status = 'connected'
    },
    async stop(): Promise<void> {
      state.status = 'disconnected'
    },
    async sendToDevice(_deviceId: string, _data: ArrayBuffer): Promise<void> {
      // stub
    },
    onConnection(callback: (deviceId: string) => void): void {
      connectionListeners.add(callback)
    },
    onData(callback: (deviceId: string, data: ArrayBuffer) => void): void {
      dataListeners.add(callback)
    },
    getState(): ConnectionState {
      return state
    },
  }
}

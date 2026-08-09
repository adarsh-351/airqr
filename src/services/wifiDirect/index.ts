import { ConnectionState } from '../../types'

export interface WifiDirectService {
  start(): Promise<void>
  stop(): Promise<void>
  connectToDevice(deviceId: string): Promise<void>
  send(data: ArrayBuffer): Promise<void>
  onMessage(callback: (data: ArrayBuffer) => void): void
  getState(): ConnectionState
}

export function createWifiDirectService(): WifiDirectService {
  const state: ConnectionState = {
    deviceId: null,
    status: 'disconnected',
    protocol: 'wifi-direct',
    latency: null,
    connectedAt: null,
  }

  const listeners = new Set<(data: ArrayBuffer) => void>()
  const stateListeners = new Set<(s: ConnectionState) => void>()

  function notifyState() {
    stateListeners.forEach(cb => cb({ ...state }))
  }

  return {
    async start(): Promise<void> {
      state.status = 'discovering'
      notifyState()
    },
    async stop(): Promise<void> {
      state.status = 'disconnected'
      notifyState()
    },
    async connectToDevice(deviceId: string): Promise<void> {
      state.deviceId = deviceId
      state.status = 'connecting'
      notifyState()
    },
    async send(_data: ArrayBuffer): Promise<void> {
      state.status = 'connected'
      notifyState()
    },
    onMessage(callback: (data: ArrayBuffer) => void): void {
      listeners.add(callback)
    },
    getState(): ConnectionState {
      return state
    },
  }
}

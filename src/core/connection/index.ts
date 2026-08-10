import type { SignalingMessage } from './types'

const CHANNEL_NAME = 'airqr-signaling'

export interface SignalingService {
  start(): void
  stop(): void
  send(message: SignalingMessage): void
  onMessage(callback: (message: SignalingMessage) => void): () => void
  isAvailable(): boolean
}

export function createLocalSignaling(): SignalingService {
  let channel: BroadcastChannel | null = null
  const listeners = new Set<(message: SignalingMessage) => void>()

  return {
    start() {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(CHANNEL_NAME)
        channel.onmessage = (event) => {
          listeners.forEach(cb => cb(event.data as SignalingMessage))
        }
      }
    },

    stop() {
      channel?.close()
      channel = null
    },

    send(message: SignalingMessage) {
      channel?.postMessage(message)
    },

    onMessage(callback: (message: SignalingMessage) => void) {
      listeners.add(callback)
      return () => listeners.delete(callback)
    },

    isAvailable() {
      return typeof BroadcastChannel !== 'undefined'
    },
  }
}

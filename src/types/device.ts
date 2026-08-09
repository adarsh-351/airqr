export interface DeviceInfo {
  id: string
  name: string
  platform: 'android' | 'ios' | 'windows' | 'macos' | 'linux'
  osVersion: string
  ipAddress?: string
  port?: number
  isOnline: boolean
  lastSeen: Date
  capabilities: DeviceCapabilities
}

export interface DeviceCapabilities {
  supportsQR: boolean
  supportsCamera: boolean
  supportsWifiDirect: boolean
  supportsWebRTC: boolean
  maxFileSize: number
  supportedFormats: string[]
}

export interface ConnectionState {
  deviceId: string | null
  status: ConnectionStatus
  protocol: TransferProtocol | null
  latency: number | null
  connectedAt: Date | null
}

export type ConnectionStatus =
  | 'disconnected'
  | 'discovering'
  | 'connecting'
  | 'connected'
  | 'error'

export type TransferProtocol = 'local-network' | 'webrtc' | 'wifi-direct' | 'local-server'

import type { DeviceInfo, TransferProtocol } from './device'

export interface QRDataPayload {
  type: QRType
  device: DeviceInfo
  sessionId: string
  protocol: TransferProtocol
  nonce: string
  expiresAt: string
}

export type QRType =
  | 'device-announce'
  | 'transfer-request'
  | 'transfer-accept'
  | 'transfer-reject'
  | 'chunk-data'
  | 'transfer-complete'

export interface QRCodeConfig {
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H'
  size: number
  margin: number
  darkColor: string
  lightColor: string
}

export interface ScanResult {
  raw: string
  parsed?: QRDataPayload
  timestamp: Date
}

import type { QRDataPayload, DeviceInfo } from '../../types'

export type { QRDataPayload, QRType, QRCodeConfig, ScanResult } from '../../types/qr'

export function generatePairingQR(device: DeviceInfo, sessionId: string): string {
  const payload: QRDataPayload = {
    type: 'transfer-request',
    device,
    sessionId,
    protocol: 'webrtc',
    nonce: generateNonce(),
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  }
  return btoa(JSON.stringify(payload))
}

export function parseQRData(raw: string): QRDataPayload | null {
  try {
    const decoded = atob(raw)
    const parsed = JSON.parse(decoded) as QRDataPayload
    if (parsed.type && parsed.device && parsed.sessionId && parsed.protocol && parsed.nonce && parsed.expiresAt) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export function generateTextQR(text: string): string {
  return btoa(text)
}

export function generateDeviceAnnounceQR(device: DeviceInfo): string {
  const payload: QRDataPayload = {
    type: 'device-announce',
    device,
    sessionId: generateSessionId(),
    protocol: 'webrtc',
    nonce: generateNonce(),
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  }
  return btoa(JSON.stringify(payload))
}

function generateNonce(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

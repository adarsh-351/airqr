import type { DeviceInfo } from '../../types/device'
import { v4 as uuidv4 } from 'uuid'

export interface DiscoveryService {
  startDiscovery(): Promise<void>
  stopDiscovery(): Promise<void>
  getDiscoveredDevices(): DeviceInfo[]
  announceDevice(device: DeviceInfo): void
  onDeviceFound(callback: (device: DeviceInfo) => void): void
  onDeviceLost(callback: (deviceId: string) => void): void
}

export function createLocalDevice(): DeviceInfo {
  return {
    id: uuidv4(),
name: typeof navigator !== 'undefined' ? navigator.userAgent || 'Browser' : 'Browser',
    platform: getPlatform(),
    osVersion: getOSVersion(),
    isOnline: true,
    lastSeen: new Date(),
    capabilities: {
      supportsQR: true,
      supportsCamera: true,
      supportsWifiDirect: false,
      supportsWebRTC: true,
      maxFileSize: 4 * 1024 * 1024 * 1024,
      supportedFormats: ['*/*'],
    },
  }
}

function getPlatform(): DeviceInfo['platform'] {
  if (typeof navigator === 'undefined') return 'linux'
  const ua = navigator.userAgent.toLowerCase()
  if (ua.includes('windows')) return 'windows'
  if (ua.includes('mac')) return 'macos'
  if (ua.includes('linux')) return 'linux'
  if (ua.includes('android')) return 'android'
  if (ua.includes('iphone') || ua.includes('ipad')) return 'ios'
  return 'linux'
}

function getOSVersion(): string {
  if (typeof navigator === 'undefined') return 'unknown'
  return navigator.userAgent
}

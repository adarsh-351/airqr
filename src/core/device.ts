import type { DeviceInfo, DeviceCapabilities } from '@/types/device'

export const detectDevice = (): DeviceInfo => {
  const userAgent =
    typeof navigator !== 'undefined' ? navigator.userAgent : ''

  let platform: DeviceInfo['platform'] = 'windows'
  let osVersion = ''

  if (userAgent.includes('Android')) {
    platform = 'android'
    const match = userAgent.match(/Android\s([0-9.]+)/)
    osVersion = match ? match[1] : ''
  } else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) {
    platform = 'ios'
    const match = userAgent.match(/OS\s([0-9_]+)/)
    osVersion = match ? match[1].replace(/_/g, '.') : ''
  } else if (userAgent.includes('Mac OS X')) {
    platform = 'macos'
    const match = userAgent.match(/Mac OS X\s([0-9_]+)/)
    osVersion = match ? match[1].replace(/_/g, '.') : ''
  } else if (userAgent.includes('Windows')) {
    platform = 'windows'
    const match = userAgent.match(/Windows\sNT\s([0-9.]+)/)
    osVersion = match ? match[1] : ''
  } else if (userAgent.includes('Linux')) {
    platform = 'linux'
  }

  const deviceName =
    typeof navigator !== 'undefined' ? navigator.userAgent || 'Unknown Device' : 'Unknown Device'
  const id =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`

  return {
    id,
    name: deviceName,
    platform,
    osVersion,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : false,
    lastSeen: new Date(),
    capabilities: getDeviceCapabilities(),
  }
}

export const getDeviceCapabilities = (): DeviceCapabilities => {
  return {
    supportsQR: true,
    supportsCamera:
      typeof navigator !== 'undefined' && 'mediaDevices' in navigator,
    supportsWifiDirect: false,
    supportsWebRTC:
      typeof navigator !== 'undefined' && 'RTCPeerConnection' in window,
    maxFileSize: 500 * 1024 * 1024,
    supportedFormats: ['*/*'],
  }
}

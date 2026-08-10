import { create } from 'zustand'
import type { DeviceInfo } from '@/types/device'
import type { TransferSession, TransferStatus, FileTransferMeta } from '@/types/transfer'

type Platform = 'android' | 'ios' | 'windows' | 'macos' | 'linux'
type ConnectionStatus = 'disconnected' | 'discovering' | 'connecting' | 'connected' | 'error'
type Theme = 'light' | 'dark' | 'system'

interface Settings {
  autoAccept: boolean
  encryption: boolean
  compression: boolean
}

interface AppState {
  deviceName: string
  platform: Platform
  connectionStatus: ConnectionStatus
  connectedDevice: DeviceInfo | null
  currentSession: TransferSession | null
  transferHistory: TransferSession[]
  selectedFiles: FileTransferMeta[]
  theme: Theme
  settings: Settings
  setDeviceName: (name: string) => void
  setConnectionStatus: (status: ConnectionStatus) => void
  setConnectedDevice: (device: DeviceInfo | null) => void
  setCurrentSession: (session: TransferSession | null) => void
  updateSessionProgress: (currentFile: number, bytesTransferred: number, percentage: number) => void
  setSessionStatus: (status: TransferStatus) => void
  addToHistory: (session: TransferSession) => void
  clearHistory: () => void
  setSelectedFiles: (files: FileTransferMeta[]) => void
  removeSelectedFile: (id: string) => void
  clearSelectedFiles: () => void
  toggleTheme: () => void
  updateSetting: (key: keyof Settings, value: boolean) => void
}

const getDeviceName = (): string => {
  if (typeof navigator !== 'undefined') {
    return navigator.userAgent || 'Unknown Device'
  }
  return 'Unknown Device'
}

const detectPlatform = (): Platform => {
  if (typeof navigator === 'undefined') return 'windows'
  const ua = navigator.userAgent.toLowerCase()
  if (ua.includes('android')) return 'android'
  if (ua.includes('iphone') || ua.includes('ipad')) return 'ios'
  if (ua.includes('win')) return 'windows'
  if (ua.includes('mac')) return 'macos'
  if (ua.includes('linux')) return 'linux'
  return 'windows'
}

export const useStore = create<AppState>((set) => ({
  deviceName: getDeviceName(),
  platform: detectPlatform(),
  connectionStatus: 'disconnected',
  connectedDevice: null,
  currentSession: null,
  transferHistory: [],
  selectedFiles: [],
  theme: 'system',
  settings: {
    autoAccept: false,
    encryption: true,
    compression: true,
  },
  setDeviceName: (name) => set({ deviceName: name }),
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  setConnectedDevice: (device) => set({ connectedDevice: device }),
  setCurrentSession: (session) => set({ currentSession: session }),
  updateSessionProgress: (currentFile, bytesTransferred, percentage) =>
    set((state) => ({
      currentSession: state.currentSession
        ? {
            ...state.currentSession,
            progress: {
              ...state.currentSession.progress,
              currentFile,
              bytesTransferred,
              percentage,
            },
          }
        : null,
    })),
  setSessionStatus: (status) =>
    set((state) => ({
      currentSession: state.currentSession
        ? { ...state.currentSession, status }
        : null,
    })),
  addToHistory: (session) =>
    set((state) => ({
      transferHistory: [session, ...state.transferHistory],
    })),
  clearHistory: () => set({ transferHistory: [] }),
  setSelectedFiles: (files) => set({ selectedFiles: files }),
  removeSelectedFile: (id) =>
    set((state) => ({
      selectedFiles: state.selectedFiles.filter((file) => file.id !== id),
    })),
  clearSelectedFiles: () => set({ selectedFiles: [] }),
  toggleTheme: () =>
    set((state) => {
      const themes: Theme[] = ['light', 'dark', 'system']
      const currentIndex = themes.indexOf(state.theme)
      const nextIndex = (currentIndex + 1) % themes.length
      return { theme: themes[nextIndex] }
    }),
  updateSetting: (key, value) =>
    set((state) => ({
      settings: { ...state.settings, [key]: value },
    })),
}))

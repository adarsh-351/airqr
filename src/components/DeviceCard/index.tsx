import { DeviceInfo } from '../../types'

export interface DeviceCardProps {
  device: DeviceInfo
  onClick?: () => void
  selected?: boolean
}

export function DeviceCard({ device, onClick, selected }: DeviceCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full p-4 rounded-xl border-2 transition-colors text-left ${
        selected ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-primary-300'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-lg">
          {device.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <p className="font-medium text-gray-900">{device.name}</p>
          <p className="text-sm text-gray-500 capitalize">{device.platform}</p>
        </div>
        <div className="flex items-center gap-1">
          <div className={`w-2 h-2 rounded-full ${device.isOnline ? 'bg-green-500' : 'bg-gray-400'}`} />
          <span className="text-xs text-gray-500">{device.isOnline ? 'Online' : 'Offline'}</span>
        </div>
      </div>
      {device.ipAddress && (
        <p className="text-xs text-gray-400 mt-2 ml-15">{device.ipAddress}</p>
      )}
    </button>
  )
}

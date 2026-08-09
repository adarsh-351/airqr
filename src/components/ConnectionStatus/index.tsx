import { ConnectionState } from '../../types'

export interface ConnectionStatusProps {
  state: ConnectionState
}

export function ConnectionStatusDisplay({ state }: ConnectionStatusProps) {
  const statusColors: Record<ConnectionState['status'], { bg: string; text: string; label: string }> = {
    disconnected: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Disconnected' },
    discovering: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Discovering...' },
    connecting: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Connecting...' },
    connected: { bg: 'bg-green-100', text: 'text-green-700', label: 'Connected' },
    error: { bg: 'bg-red-100', text: 'text-red-700', label: 'Error' },
  }

  const { bg, text, label } = statusColors[state.status]

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${bg} ${text}`}>
      <div className={`w-2 h-2 rounded-full ${
        state.status === 'connected' ? 'bg-green-500 animate-pulse' :
        state.status === 'discovering' || state.status === 'connecting' ? 'bg-yellow-500 animate-pulse' :
        state.status === 'error' ? 'bg-red-500' : 'bg-gray-400'
      }`} />
      <span className="text-sm font-medium">{label}</span>
      {state.latency !== null && (
        <span className="text-xs opacity-75">{state.latency}ms</span>
      )}
    </div>
  )
}

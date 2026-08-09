import { formatBytes, formatSpeed, formatDuration } from '@/utils/formatters'

export interface TransferProgressProps {
  percentage: number
  bytesTransferred: number
  totalBytes: number
  currentFile?: number
  totalFiles?: number
  speed?: number
  eta?: number
}

export function TransferProgress({
  percentage,
  bytesTransferred,
  totalBytes,
  currentFile,
  totalFiles,
  speed,
  eta,
}: TransferProgressProps) {
  const speedVal = speed ?? 0
  const etaVal = eta ?? 0
  const remaining = totalBytes - bytesTransferred

  return (
    <div className="space-y-4">
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-2xl font-bold text-gray-900">{percentage}%</span>
          <span className="text-sm text-gray-500">
            {formatBytes(bytesTransferred)} / {formatBytes(totalBytes)}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          <div
            className="bg-gradient-to-r from-primary-500 to-accent-500 h-4 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-gray-50 rounded-xl text-center">
          <p className="text-xs text-gray-500 mb-1">Speed</p>
          <p className="font-semibold text-gray-900 text-sm">{formatSpeed(speedVal)}</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-xl text-center">
          <p className="text-xs text-gray-500 mb-1">Remaining</p>
          <p className="font-semibold text-gray-900 text-sm">{formatBytes(remaining)}</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-xl text-center">
          <p className="text-xs text-gray-500 mb-1">Time Left</p>
          <p className="font-semibold text-gray-900 text-sm">{formatDuration(etaVal)}</p>
        </div>
      </div>

      {currentFile !== undefined && totalFiles !== undefined && (
        <div className="p-3 bg-blue-50 rounded-xl">
          <p className="text-sm text-blue-700">
            File <span className="font-semibold">{currentFile}</span> of <span className="font-semibold">{totalFiles}</span>
          </p>
        </div>
      )}
    </div>
  )
}

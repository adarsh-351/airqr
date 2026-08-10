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
          <span className="text-3xl font-bold text-white">{percentage}%</span>
          <span className="text-sm text-purple-200">
            {formatBytes(bytesTransferred)} / {formatBytes(totalBytes)}
          </span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-primary-400 to-accent-400 h-3 rounded-full transition-all duration-300 ease-out shadow-lg"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-center">
          <p className="text-xs text-purple-300 mb-1">Speed</p>
          <p className="font-semibold text-white text-sm">{formatSpeed(speedVal)}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-center">
          <p className="text-xs text-purple-300 mb-1">Remaining</p>
          <p className="font-semibold text-white text-sm">{formatBytes(remaining)}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-center">
          <p className="text-xs text-purple-300 mb-1">Time Left</p>
          <p className="font-semibold text-white text-sm">{formatDuration(etaVal)}</p>
        </div>
      </div>

      {currentFile !== undefined && totalFiles !== undefined && (
        <div className="bg-white/5 rounded-xl p-3 border border-white/10">
          <p className="text-sm text-purple-200">
            File <span className="font-semibold text-white">{currentFile}</span> of <span className="font-semibold text-white">{totalFiles}</span>
          </p>
        </div>
      )}
    </div>
  )
}

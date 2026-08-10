import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/core/store'
import { TransferProgress } from '@/components/TransferProgress'

export function TransferPage() {
  const navigate = useNavigate()
  const currentSession = useStore((s) => s.currentSession)
  const setSessionStatus = useStore((s) => s.setSessionStatus)
  const addToHistory = useStore((s) => s.addToHistory)

  const [isPaused, setIsPaused] = useState(false)
  const [showComplete, setShowComplete] = useState(false)

  useEffect(() => {
    if (!currentSession) {
      navigate('/')
      return
    }
  }, [currentSession, navigate])

  useEffect(() => {
    if (currentSession && (currentSession.status === 'completed' || currentSession.status === 'failed' || currentSession.status === 'cancelled')) {
      if (currentSession.status === 'completed') {
        setShowComplete(true)
        addToHistory(currentSession)
      }
    }
  }, [currentSession, addToHistory])

  const handlePause = () => {
    setIsPaused(!isPaused)
    setSessionStatus(isPaused ? 'in-progress' : 'paused')
  }

  const handleCancel = () => {
    if (currentSession) {
      setSessionStatus('cancelled')
      addToHistory({ ...currentSession, status: 'cancelled', endTime: new Date() })
    }
    navigate('/')
  }

  if (!currentSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 text-center">
          <p className="text-purple-200 mb-4">No active transfer</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3.5 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
          >
            Go Home
          </button>
        </div>
      </div>
    )
  }

  const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    'pending': { bg: 'bg-yellow-500/20', text: 'text-yellow-300', label: 'PENDING' },
    'in-progress': { bg: 'bg-blue-500/20', text: 'text-blue-300', label: 'IN PROGRESS' },
    'paused': { bg: 'bg-orange-500/20', text: 'text-orange-300', label: 'PAUSED' },
    'completed': { bg: 'bg-green-500/20', text: 'text-green-300', label: 'COMPLETED' },
    'failed': { bg: 'bg-red-500/20', text: 'text-red-300', label: 'FAILED' },
    'cancelled': { bg: 'bg-gray-500/20', text: 'text-gray-300', label: 'CANCELLED' },
  }

  if (showComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
        <div className="max-w-md mx-auto pt-8 pb-24">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Transfer Complete!</h2>
            <p className="text-purple-200 mb-6">All files transferred successfully</p>
            <div className="p-4 bg-green-500/10 rounded-xl border border-green-400/30 mb-6">
              <div className="flex items-center justify-center gap-2 text-green-300">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">Files verified</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-md mx-auto pt-8 pb-24">
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => navigate('/')}
            className="p-2.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-white">Transfer</h1>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${statusColors[currentSession.status]?.bg || 'bg-gray-500/20'} ${statusColors[currentSession.status]?.text || 'text-gray-300'}`}>
              {statusColors[currentSession.status]?.label || currentSession.status.toUpperCase()}
            </span>
            <span className="text-sm text-purple-300">
              {currentSession.files.length} file{currentSession.files.length !== 1 ? 's' : ''}
            </span>
          </div>

          <TransferProgress
            percentage={currentSession.progress.percentage}
            bytesTransferred={currentSession.progress.bytesTransferred}
            totalBytes={currentSession.progress.totalBytes}
            currentFile={currentSession.progress.currentFile + 1}
            totalFiles={currentSession.progress.totalFiles}
          />

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-white/5 rounded-xl p-3 border border-white/10">
              <p className="text-xs text-purple-300 mb-1">Files</p>
              <p className="font-medium text-white">{currentSession.progress.currentFile + 1}/{currentSession.progress.totalFiles}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-3 border border-white/10">
              <p className="text-xs text-purple-300 mb-1">Status</p>
              <p className="font-medium text-white capitalize">{currentSession.status}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          {(currentSession.status === 'in-progress' || currentSession.status === 'paused') && (
            <>
              <button
                onClick={handlePause}
                className="flex-1 py-3.5 px-6 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all"
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 py-3.5 px-6 bg-red-500/20 backdrop-blur-sm border border-red-400/30 text-red-200 font-semibold rounded-2xl hover:bg-red-500/30 transition-all"
              >
                Cancel
              </button>
            </>
          )}
          {(currentSession.status === 'failed' || currentSession.status === 'cancelled') && (
            <button
              onClick={() => navigate('/')}
              className="flex-1 py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
            >
              Back to Home
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

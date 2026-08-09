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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No active transfer</p>
          <button onClick={() => navigate('/')} className="btn btn-primary mt-4">Go Home</button>
        </div>
      </div>
    )
  }

  const statusColors: Record<string, string> = {
    'pending': 'text-yellow-600 bg-yellow-50',
    'in-progress': 'text-blue-600 bg-blue-50',
    'paused': 'text-orange-600 bg-orange-50',
    'completed': 'text-green-600 bg-green-50',
    'failed': 'text-red-600 bg-red-50',
    'cancelled': 'text-gray-600 bg-gray-50',
  }

  if (showComplete) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-md mx-auto pt-8 pb-24">
          <div className="card text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Transfer Complete!</h2>
            <p className="text-gray-600 mb-6">All files transferred successfully</p>
            <div className="p-4 bg-green-50 rounded-xl mb-6">
              <div className="flex items-center gap-2 text-green-700">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">Files verified</span>
              </div>
            </div>
            <button onClick={() => navigate('/')} className="btn btn-primary w-full">
              Done
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto pt-8 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-lg">
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Transfer</h1>
        </div>

        <div className="card mb-4">
          <div className="flex items-center justify-between mb-4">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[currentSession.status] || 'text-gray-600 bg-gray-50'}`}>
              {currentSession.status.replace('-', ' ').toUpperCase()}
            </span>
            <span className="text-sm text-gray-500">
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
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Files</p>
              <p className="font-medium text-gray-900">{currentSession.progress.currentFile + 1}/{currentSession.progress.totalFiles}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Status</p>
              <p className="font-medium text-gray-900 capitalize">{currentSession.status}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          {currentSession.status === 'in-progress' && (
            <>
              <button onClick={handlePause} className="flex-1 btn border border-gray-300 text-gray-700 hover:bg-gray-50">
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button onClick={handleCancel} className="flex-1 btn border border-red-300 text-red-600 hover:bg-red-50">
                Cancel
              </button>
            </>
          )}
          {currentSession.status === 'paused' && (
            <>
              <button onClick={handlePause} className="flex-1 btn btn-primary">
                Resume
              </button>
              <button onClick={handleCancel} className="flex-1 btn border border-red-300 text-red-600 hover:bg-red-50">
                Cancel
              </button>
            </>
          )}
          {(currentSession.status === 'failed' || currentSession.status === 'cancelled') && (
            <button onClick={() => navigate('/')} className="flex-1 btn btn-primary">
              Back to Home
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

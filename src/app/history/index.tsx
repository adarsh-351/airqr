import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/core/store'
import { formatBytes, formatDate } from '@/utils/formatters'

export function HistoryPage() {
  const navigate = useNavigate()
  const transferHistory = useStore((s) => s.transferHistory)
  const clearHistory = useStore((s) => s.clearHistory)
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('airqr-history')
    if (saved && transferHistory.length === 0) {
      try {
        const parsed = JSON.parse(saved)
        parsed.forEach((session: any) => {
          useStore.getState().addToHistory(session)
        })
      } catch {
        // ignore
      }
    }
  }, [])

  useEffect(() => {
    if (transferHistory.length > 0) {
      localStorage.setItem('airqr-history', JSON.stringify(transferHistory))
    }
  }, [transferHistory])

  const handleClearHistory = () => {
    clearHistory()
    localStorage.removeItem('airqr-history')
    setConfirmClear(false)
  }

  const statusColors: Record<string, string> = {
    'completed': 'text-green-600 bg-green-50',
    'failed': 'text-red-600 bg-red-50',
    'cancelled': 'text-gray-600 bg-gray-50',
    'pending': 'text-yellow-600 bg-yellow-50',
    'in-progress': 'text-blue-600 bg-blue-50',
    'paused': 'text-orange-600 bg-orange-50',
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto pt-8 pb-24">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-lg">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Transfer History</h1>
          </div>
          {transferHistory.length > 0 && (
            <button onClick={() => setConfirmClear(true)} className="text-sm text-red-600 hover:text-red-700">
              Clear All
            </button>
          )}
        </div>

        {confirmClear && (
          <div className="card mb-4 border-2 border-red-200">
            <h3 className="font-semibold text-gray-900 mb-2">Clear All History?</h3>
            <p className="text-sm text-gray-600 mb-4">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmClear(false)} className="flex-1 btn border border-gray-300 text-gray-700">
                Cancel
              </button>
              <button onClick={handleClearHistory} className="flex-1 btn bg-red-600 text-white hover:bg-red-700">
                Clear All
              </button>
            </div>
          </div>
        )}

        {transferHistory.length === 0 ? (
          <div className="card text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No History Yet</h2>
            <p className="text-gray-600">Your completed transfers will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transferHistory.map((session) => (
              <div key={session.id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${session.status === 'completed' ? 'bg-green-100' : session.status === 'failed' ? 'bg-red-100' : 'bg-gray-100'}`}>
                      {session.status === 'completed' ? (
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : session.status === 'failed' ? (
                        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {session.files.length > 0 ? session.files[0].name : 'Transfer'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {session.files.length > 1 ? `+${session.files.length - 1} more` : 'Single file'}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[session.status] || 'text-gray-600 bg-gray-50'}`}>
                    {session.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{formatDate(session.startTime)}</span>
<span>{formatBytes(session.progress.totalBytes)}</span>
                </div>
                {session.status === 'completed' && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-green-600 text-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Verified</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

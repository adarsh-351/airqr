import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/core/store'
import { formatFileSize, formatDate } from '@/utils/formatters'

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
    'completed': 'text-green-300 bg-green-500/20',
    'failed': 'text-red-300 bg-red-500/20',
    'cancelled': 'text-gray-300 bg-gray-500/20',
    'pending': 'text-yellow-300 bg-yellow-500/20',
    'in-progress': 'text-blue-300 bg-blue-500/20',
    'paused': 'text-orange-300 bg-orange-500/20',
  }

  const statusIcons: Record<string, JSX.Element> = {
    'completed': (
      <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    'failed': (
      <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    'cancelled': (
      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-md mx-auto pt-8 pb-24">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-2.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-2xl font-bold text-white">Transfer History</h1>
          </div>
          {transferHistory.length > 0 && (
            <button
              onClick={() => setConfirmClear(true)}
              className="text-sm text-red-300 hover:text-red-200 font-medium"
            >
              Clear All
            </button>
          )}
        </div>

        {confirmClear && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-red-400/30 mb-6">
            <h3 className="font-semibold text-white mb-2">Clear All History?</h3>
            <p className="text-sm text-purple-200 mb-4">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmClear(false)}
                className="flex-1 py-3.5 px-6 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleClearHistory}
                className="flex-1 py-3.5 px-6 bg-red-500 text-white font-semibold rounded-2xl hover:bg-red-600 transition-all"
              >
                Clear All
              </button>
            </div>
          </div>
        )}

        {transferHistory.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 text-center">
            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">No History Yet</h2>
            <p className="text-purple-200">Your completed transfers will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transferHistory.map((session) => (
              <div key={session.id} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      session.status === 'completed' ? 'bg-green-500/20' :
                      session.status === 'failed' ? 'bg-red-500/20' : 'bg-white/10'
                    }`}>
                      {statusIcons[session.status] || (
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-white">
                        {session.files.length > 0 ? session.files[0].name : 'Transfer'}
                      </p>
                      <p className="text-sm text-purple-300">
                        {session.files.length > 1 ? `+${session.files.length - 1} more` : 'Single file'}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[session.status] || 'text-gray-300 bg-gray-500/20'}`}>
                    {session.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm text-purple-300">
                  <span>{formatDate(session.startTime)}</span>
                  <span>{formatFileSize(session.progress.totalBytes)}</span>
                </div>
                {session.status === 'completed' && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <div className="flex items-center gap-2 text-green-300 text-sm">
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

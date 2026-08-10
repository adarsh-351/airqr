import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/core/store'
import { createLocalDevice } from '@/core/discovery'
import { FilePicker } from '@/components/FilePicker'
import { formatFileSize } from '@/utils/fileUtils'

export function HomePage() {
  const navigate = useNavigate()
  const [device] = useState(() => createLocalDevice())
  const selectedFiles = useStore((s) => s.selectedFiles)
  const setSelectedFiles = useStore((s) => s.setSelectedFiles)
  const clearSelectedFiles = useStore((s) => s.clearSelectedFiles)

  const totalSize = selectedFiles.reduce((acc, f) => acc + f.size, 0)

  const handleFilesSelected = useCallback((files: File[]) => {
    const metas = files.map((f) => ({
      id: crypto.randomUUID(),
      name: f.name,
      size: f.size,
      mimeType: f.type,
      checksum: '',
    }))
    setSelectedFiles(metas)
  }, [setSelectedFiles])

  const startSend = () => {
    if (selectedFiles.length > 0) {
      navigate('/send')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-md mx-auto pt-12 pb-24">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-400 to-accent-400 rounded-3xl mb-6 shadow-2xl">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">AirQR</h1>
          <p className="text-purple-200 text-lg">Offline Device-to-Device Transfer</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-accent-400 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
              {device.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-white">{device.name.slice(0, 30)}</p>
              <p className="text-sm text-purple-300 capitalize">{device.platform}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50" />
              <span className="text-sm font-medium text-green-300">Online</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/send')}
              className="flex-1 py-4 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Send
            </button>
            <button
              onClick={() => navigate('/receive')}
              className="flex-1 py-4 px-6 bg-gradient-to-r from-accent-500 to-emerald-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Receive
            </button>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/scan')}
              className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-all border border-white/10"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12h-4.01M12 12V7m0 3h.01" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium text-white text-sm">Scan QR</p>
                <p className="text-xs text-purple-300">Pair device</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/quick-data')}
              className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-all border border-white/10"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-accent-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium text-white text-sm">Quick Data</p>
                <p className="text-xs text-purple-300">Text & URLs</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/history')}
              className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-all border border-white/10"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium text-white text-sm">History</p>
                <p className="text-xs text-purple-300">Past transfers</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/guide')}
              className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-all border border-white/10"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium text-white text-sm">Guide</p>
                <p className="text-xs text-purple-300">How to use</p>
              </div>
            </button>
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Selected Files</h2>
              <button onClick={clearSelectedFiles} className="text-sm text-red-300 hover:text-red-200">
                Clear All
              </button>
            </div>
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
              {selectedFiles.map((file) => (
                <div key={file.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-accent-400 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-white text-sm truncate">{file.name}</p>
                      <p className="text-xs text-purple-300">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10 mb-4">
              <span className="text-sm font-medium text-purple-200">Total Size</span>
              <span className="text-sm font-bold text-white">{formatFileSize(totalSize)}</span>
            </div>
            <FilePicker onFilesSelected={handleFilesSelected} multiple={true} />
            <button
              onClick={startSend}
              className="btn btn-primary w-full mt-3"
            >
              Start Transfer ({selectedFiles.length} files)
            </button>
          </div>
        )}

        {selectedFiles.length === 0 && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <FilePicker onFilesSelected={handleFilesSelected} multiple={true} />
            <p className="text-sm text-purple-300 text-center mt-4">
              Select files to send. Large files transfer directly between devices.
            </p>
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-xs text-purple-400">
            Privacy-first. Files stay between your devices. No cloud upload.
          </p>
        </div>
      </div>
    </div>
  )
}

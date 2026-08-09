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
    setSelectedFiles(files)
  }, [setSelectedFiles])

  const startSend = () => {
    if (selectedFiles.length > 0) {
      navigate('/send')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50 p-4">
      <div className="max-w-md mx-auto pt-8 pb-24">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-500 rounded-2xl mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">AirQR</h1>
          <p className="text-gray-600">Offline Device-to-Device Transfer</p>
        </div>

        <div className="card mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold">
              {device.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-gray-900">{device.name.slice(0, 30)}</p>
              <p className="text-sm text-gray-500 capitalize">{device.platform}</p>
            </div>
            <div className="ml-auto flex items-center gap-1 text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium">Online</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => navigate('/send')}
              className="flex-1 btn btn-primary flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Send
            </button>
            <button
              onClick={() => navigate('/receive')}
              className="flex-1 btn btn-accent flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Receive
            </button>
          </div>
        </div>

        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/scan')}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12h-4.01M12 12V7m0 3h.01" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-900 text-sm">Scan QR</p>
                <p className="text-xs text-gray-500">Pair device</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/quick-data')}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-900 text-sm">Quick Data</p>
                <p className="text-xs text-gray-500">Text & URLs</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/history')}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-900 text-sm">History</p>
                <p className="text-xs text-gray-500">Past transfers</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/guide')}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-900 text-sm">Guide</p>
                <p className="text-xs text-gray-500">How to use</p>
              </div>
            </button>
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="card border-2 border-primary-200">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-900">Selected Files</h2>
              <button onClick={clearSelectedFiles} className="text-sm text-red-600 hover:text-red-700">
                Clear All
              </button>
            </div>
            <div className="space-y-2 mb-4">
              {selectedFiles.map((file, index) => (
                <div key={`${file.name}-${file.size}-${index}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{file.name}</p>
                      <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg mb-4">
              <span className="text-sm font-medium text-gray-700">Total Size</span>
              <span className="text-sm font-bold text-primary-600">{formatFileSize(totalSize)}</span>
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
          <div className="card">
            <FilePicker onFilesSelected={handleFilesSelected} multiple={true} />
            <p className="text-sm text-gray-500 text-center mt-3">
              Select files to send. Large files transfer directly between devices.
            </p>
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">
            Privacy-first. Files stay between your devices. No cloud upload.
          </p>
        </div>
      </div>
    </div>
  )
}

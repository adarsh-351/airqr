import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { useStore } from '@/core/store'
import { createWebRTCService } from '@/services/webRTC'
import { createLocalSignaling } from '@/core/connection'
import { v4 as uuidv4 } from 'uuid'
import { encodeMessage, decodeMessage } from '@/core/transfer/protocol'

const formatFileSize = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'

  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** unitIndex

  return `${value >= 10 || unitIndex === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unitIndex]}`
}

export function ReceivePage() {
  const navigate = useNavigate()
  const setCurrentSession = useStore((s) => s.setCurrentSession)
  const setConnectedDevice = useStore((s) => s.setConnectedDevice)

  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'scanning' | 'verifying' | 'connected' | 'receiving' | 'complete' | 'error'>('idle')
  const [remoteDevice, setRemoteDevice] = useState<any>(null)
  const [transferProgress, setTransferProgress] = useState({ percentage: 0, currentFile: 0, totalFiles: 0, fileName: '', fileSize: 0 })
  const [incomingFiles, setIncomingFiles] = useState<any[]>([])
  const [showAccept, setShowAccept] = useState(false)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const containerId = 'receive-scanner-reader'
  const webrtcRef = useRef<ReturnType<typeof createWebRTCService> | null>(null)
  const signalingRef = useRef<ReturnType<typeof createLocalSignaling> | null>(null)
  const currentFileBufferRef = useRef<ArrayBuffer[]>([])
  const currentFileIndexRef = useRef(0)
  const currentFileSizeRef = useRef(0)
  const totalExpectedRef = useRef(0)
  const receivedBytesRef = useRef(0)
  const sessionIdRef = useRef('')

  useEffect(() => {
    return () => {
      stopScanner()
      webrtcRef.current?.disconnect()
      signalingRef.current?.stop()
    }
  }, [])

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
      } catch {
        // ignore
      }
      scannerRef.current = null
    }
    setScanning(false)
  }

  const startScanner = async () => {
    setError(null)
    setScanning(true)
    setStatus('scanning')
    try {
      const scanner = new Html5Qrcode(containerId)
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          handleQRScan(decodedText)
        },
        () => {},
      )
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to start camera'
      let friendly = msg
      if (/NotAllowed|Permission|denied/i.test(msg)) {
        friendly = 'Camera permission denied. Please allow camera access in your browser settings and try again.'
      } else if (/NotFound|No camera|NoDevice/i.test(msg)) {
        friendly = 'No camera found on this device. Please connect a camera and try again.'
      } else if (/insecure|https|localhost/i.test(msg)) {
        friendly = 'Camera access requires a secure (HTTPS) context or localhost.'
      }
      setError(friendly)
      setScanning(false)
      setStatus('idle')
    }
  }

  const handleQRScan = useCallback(async (raw: string) => {
    try {
      const parsed = JSON.parse(atob(raw))
      if (parsed.device && parsed.sessionId) {
        await stopScanner()
        sessionIdRef.current = parsed.sessionId
        setRemoteDevice(parsed.device)
        setStatus('verifying')
        await verifyAndConnect(parsed)
      } else {
        setError('Invalid QR code format')
        setStatus('idle')
      }
    } catch {
      setError('Invalid QR code')
      setStatus('idle')
    }
  }, [])

  const verifyAndConnect = useCallback(async (parsed: any) => {
    try {
      const signaling = createLocalSignaling()
      signalingRef.current = signaling
      signaling.start()

      const webrtc = createWebRTCService()
      webrtcRef.current = webrtc

      signaling.send({
        type: 'offer-request',
        sessionId: sessionIdRef.current,
        payload: {},
      })

      signaling.onMessage(async (msg) => {
        if (msg.sessionId !== sessionIdRef.current) return

        if (msg.type === 'offer') {
          try {
            const answer = await webrtc.createAnswer(msg.payload.offer)
            signaling.send({
              type: 'answer',
              sessionId: sessionIdRef.current,
              payload: { answer },
            })

            const iceCandidates = webrtc.getIceCandidates()
            for (const candidate of iceCandidates) {
              signaling.send({
                type: 'ice-candidate',
                sessionId: sessionIdRef.current,
                payload: { candidate },
              })
            }
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create answer')
            setStatus('error')
          }
        } else if (msg.type === 'ice-candidate' && msg.payload?.candidate) {
          try {
            await webrtc.addIceCandidate(msg.payload.candidate)
          } catch {
            // ignore
          }
        }
      })

      webrtc.onConnectionStateChange((state) => {
        if (state.status === 'connected') {
          setStatus('connected')
          setConnectedDevice(parsed.device)
          setShowAccept(true)
        } else if (state.status === 'error') {
          setStatus('error')
          setError('Connection failed')
        }
      })

      const timeout = setTimeout(() => {
        if (status === 'verifying' || status === 'connected') {
          setError('Connection timeout. Please try again.')
          setStatus('error')
        }
      }, 30000)

      return () => clearTimeout(timeout)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Connection failed')
    }
  }, [status, setConnectedDevice])

  useEffect(() => {
    if (status !== 'receiving' || !webrtcRef.current) return

    const webrtc = webrtcRef.current
    let fileCount = 0

    webrtc.onMessage((data: ArrayBuffer) => {
      const msg = decodeMessage(data)
      if (!msg) return

      if (msg.type === 'file-meta') {
        totalExpectedRef.current = msg.files.reduce((acc, f) => acc + f.size, 0)
        setIncomingFiles(msg.files)
        fileCount = msg.files.length
        setTransferProgress((prev) => ({ ...prev, totalFiles: fileCount }))
      } else if (msg.type === 'file-start') {
        currentFileIndexRef.current = msg.fileIndex
        currentFileSizeRef.current = msg.size
        currentFileBufferRef.current = []
        setTransferProgress((prev) => ({
          ...prev,
          currentFile: msg.fileIndex + 1,
          fileName: msg.name,
          fileSize: msg.size,
        }))
      } else if (msg.type === 'file-end') {
        const buffer = currentFileBufferRef.current
        const blob = new Blob(buffer)
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = incomingFiles[msg.fileIndex]?.name || `file_${msg.fileIndex}`
        a.click()
        URL.revokeObjectURL(url)
        currentFileBufferRef.current = []
      } else if (msg.type === 'complete') {
        setStatus('complete')
      } else if (msg.type === 'progress') {
        const percentage = totalExpectedRef.current > 0
          ? Math.min(Math.round((msg.bytesReceived / totalExpectedRef.current) * 100), 100)
          : 0
        setTransferProgress((prev) => ({ ...prev, percentage }))
      } else {
        currentFileBufferRef.current.push(data)
        receivedBytesRef.current += data.byteLength
        const percentage = totalExpectedRef.current > 0
          ? Math.min(Math.round((receivedBytesRef.current / totalExpectedRef.current) * 100), 100)
          : 0
        setTransferProgress((prev) => ({ ...prev, percentage }))
      }
    })
  }, [status, incomingFiles])

  const acceptTransfer = useCallback(() => {
    setShowAccept(false)
    setStatus('receiving')

    const sessionId = uuidv4()
    const session = {
      id: sessionId,
      status: 'in-progress' as const,
      files: incomingFiles,
      progress: {
        currentFile: 0,
        totalFiles: incomingFiles.length,
        bytesTransferred: 0,
        totalBytes: incomingFiles.reduce((acc, f) => acc + f.size, 0),
        percentage: 0,
      },
      startTime: new Date(),
    }
    setCurrentSession(session)

    if (webrtcRef.current) {
      const readyMsg = encodeMessage({ type: 'ready' } as const)
      webrtcRef.current.sendChunk(readyMsg)
    }
  }, [incomingFiles, setCurrentSession])

  const rejectTransfer = useCallback(() => {
    webrtcRef.current?.disconnect()
    signalingRef.current?.stop()
    setStatus('idle')
    setRemoteDevice(null)
    setShowAccept(false)
    setError(null)
  }, [])

  const cancel = useCallback(() => {
    webrtcRef.current?.disconnect()
    signalingRef.current?.stop()
    setStatus('idle')
    setRemoteDevice(null)
    setError(null)
    navigate('/')
  }, [navigate])

  const retry = useCallback(() => {
    setStatus('idle')
    setError(null)
    startScanner()
  }, [startScanner])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-md mx-auto pt-8 pb-24">
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={cancel}
            className="p-2.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">Receive Files</h1>
            <p className="text-sm text-purple-200">Scan QR to start receiving</p>
          </div>
        </div>

        {status === 'idle' && !error && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-accent-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Ready to Receive</h2>
            <p className="text-purple-200 mb-8">Scan a QR code from the sender to start receiving files</p>
            <button
              onClick={startScanner}
              className="w-full py-4 px-6 bg-gradient-to-r from-accent-500 to-emerald-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12h-4.01M12 12V7m0 3h.01" />
              </svg>
              Scan QR Code
            </button>
          </div>
        )}

        {(status === 'scanning' || status === 'verifying') && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <div
              id={containerId}
              className="w-full rounded-2xl overflow-hidden mb-4 bg-black/20"
              style={{ minHeight: 280 }}
            />
            {scanning && (
              <button
                onClick={stopScanner}
                className="w-full py-3.5 px-6 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all"
              >
                Cancel Scanning
              </button>
            )}
            {status === 'verifying' && (
              <div className="text-center mt-6">
                <div className="w-10 h-10 border-4 border-primary-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-purple-200">Verifying device and establishing connection...</p>
              </div>
            )}
          </div>
        )}

        {showAccept && remoteDevice && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-1">Incoming Transfer</h2>
              <p className="text-sm text-purple-200">Review and accept the transfer</p>
            </div>

            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {remoteDevice.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="text-left">
                  <p className="font-medium text-white">{remoteDevice.name || 'Unknown Device'}</p>
                  <p className="text-sm text-purple-300 capitalize">{remoteDevice.platform || 'Unknown'}</p>
                </div>
              </div>
            </div>

            {incomingFiles.length > 0 && (
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10 mb-6">
                <p className="text-sm font-medium text-white mb-3">Files to receive:</p>
                <div className="space-y-2">
                  {incomingFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-purple-200 truncate flex-1">{file.name}</span>
                      <span className="text-purple-300 text-xs ml-2">{formatFileSize(file.size)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-purple-200">Total</span>
                    <span className="font-semibold text-white">
                      {formatFileSize(incomingFiles.reduce((acc, f) => acc + f.size, 0))}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={rejectTransfer}
                className="flex-1 py-3.5 px-6 bg-red-500/20 backdrop-blur-sm border border-red-400/30 text-red-200 font-semibold rounded-2xl hover:bg-red-500/30 transition-all"
              >
                Reject
              </button>
              <button
                onClick={acceptTransfer}
                className="flex-1 py-3.5 px-6 bg-gradient-to-r from-accent-500 to-emerald-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                Accept
              </button>
            </div>
          </div>
        )}

        {status === 'receiving' && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-white">Receiving Files</span>
              </div>
              <span className="text-xs text-purple-300">
                {transferProgress.currentFile}/{transferProgress.totalFiles}
              </span>
            </div>

            {transferProgress.fileName && (
              <div className="bg-white/5 rounded-xl p-3 border border-white/10 mb-4">
                <p className="text-xs text-purple-300 mb-1">Current File</p>
                <p className="text-sm text-white truncate">{transferProgress.fileName}</p>
                <p className="text-xs text-purple-300 mt-1">{formatFileSize(transferProgress.fileSize)}</p>
              </div>
            )}

            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-purple-200">Progress</span>
                <span className="font-bold text-white">{transferProgress.percentage}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-accent-400 to-emerald-400 h-3 rounded-full transition-all duration-300 shadow-lg"
                  style={{ width: `${transferProgress.percentage}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-accent-300 mb-6">
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="font-medium">Receiving data...</span>
            </div>

            <button
              onClick={cancel}
              className="w-full py-3.5 px-6 bg-red-500/20 backdrop-blur-sm border border-red-400/30 text-red-200 font-semibold rounded-2xl hover:bg-red-500/30 transition-all"
            >
              Cancel
            </button>
          </div>
        )}

        {status === 'complete' && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Transfer Complete!</h2>
            <p className="text-purple-200 mb-6">Files received and saved</p>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-accent-500 to-emerald-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Done
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-red-400 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Transfer Failed</h2>
            <p className="text-purple-200 mb-6">{error || 'An error occurred'}</p>
            <div className="flex gap-3">
              <button
                onClick={retry}
                className="flex-1 py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
              >
                Try Again
              </button>
              <button
                onClick={cancel}
                className="flex-1 py-3.5 px-6 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all"
              >
                Back to Home
              </button>
            </div>
          </div>
        )}

        {error && status === 'idle' && !showAccept && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 text-center">
            <p className="text-red-300 mb-4">{error}</p>
            <button
              onClick={retry}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

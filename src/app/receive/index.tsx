import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { useStore } from '@/core/store'
import { createWebRTCService } from '@/services/webRTC'
import { v4 as uuidv4 } from 'uuid'

export function ReceivePage() {
  const navigate = useNavigate()
const setCurrentSession = useStore((s) => s.setCurrentSession)
  const setConnectedDevice = useStore((s) => s.setConnectedDevice)

  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'scanning' | 'verifying' | 'connected' | 'receiving' | 'complete' | 'error'>('idle')
  const [remoteDevice, setRemoteDevice] = useState<any>(null)
  const [transferProgress, setTransferProgress] = useState({ percentage: 0, currentFile: 0, totalFiles: 0 })
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const containerId = 'receive-scanner-reader'
  const webrtcRef = useRef<ReturnType<typeof createWebRTCService> | null>(null)
const receivedChunksRef = useRef<Map<number, ArrayBuffer>>(new Map())
  const totalExpectedRef = useRef(0)
  const receivedBytesRef = useRef(0)

  useEffect(() => {
    return () => {
      stopScanner()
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
    // Ensure the container has dimensions before starting
    await new Promise((resolve) => setTimeout(resolve, 50))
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
        friendly = 'Camera access requires a secure (HTTPS) context or localhost. Please open this app over HTTPS or localhost.'
      }
      setError(friendly)
      setScanning(false)
      setStatus('idle')
    }
  }

  const handleQRScan = async (raw: string) => {
    try {
      const parsed = JSON.parse(atob(raw))
      if (parsed.device && parsed.sessionId) {
        await stopScanner()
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
  }

  const verifyAndConnect = async (parsed: any) => {
    try {
      const webrtc = createWebRTCService()
      webrtcRef.current = webrtc

      webrtc.onConnectionStateChange((state) => {
        if (state.status === 'connected') {
          setStatus('connected')
          setConnectedDevice(parsed.device)
          startReceiving(webrtc)
        } else if (state.status === 'error') {
          setStatus('error')
          setError('Connection failed')
        }
      })

      webrtc.onMessage((data: ArrayBuffer) => {
        handleIncomingChunk(data)
      })

await webrtc.createAnswer(parsed)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Connection failed')
    }
  }

  const handleIncomingChunk = (data: ArrayBuffer) => {
    receivedChunksRef.current.set(receivedBytesRef.current, data)
    receivedBytesRef.current += data.byteLength
    const percentage = totalExpectedRef.current > 0
      ? Math.min(Math.round((receivedBytesRef.current / totalExpectedRef.current) * 100), 100)
      : 0
    setTransferProgress((prev) => ({ ...prev, percentage }))
  }

const startReceiving = (_webrtc: ReturnType<typeof createWebRTCService>) => {
    setStatus('receiving')
    const sessionId = uuidv4()
    const session = {
      id: sessionId,
      status: 'in-progress' as const,
      files: [],
      progress: {
        currentFile: 0,
        totalFiles: 0,
        bytesTransferred: 0,
        totalBytes: 0,
        percentage: 0,
      },
      startTime: new Date(),
    }
    setCurrentSession(session)
  }

  const acceptTransfer = () => {
    setStatus('receiving')
  }

  const rejectTransfer = () => {
    webrtcRef.current?.disconnect()
    setStatus('idle')
    setRemoteDevice(null)
    setError(null)
  }

  const cancel = () => {
    webrtcRef.current?.disconnect()
    setStatus('idle')
    setRemoteDevice(null)
    setError(null)
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto pt-8 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={cancel} className="p-2 hover:bg-gray-100 rounded-lg">
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Receive Files</h1>
        </div>

        {status === 'idle' && (
          <div className="card text-center">
            <div className="w-20 h-20 bg-accent-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Ready to Receive</h2>
            <p className="text-gray-600 mb-6">Scan a QR code from the sender to start receiving files</p>
            <button onClick={startScanner} className="btn btn-primary w-full flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12h-4.01M12 12V7m0 3h.01" />
              </svg>
              Scan QR Code
            </button>
          </div>
        )}

        {(status === 'scanning' || status === 'verifying') && (
          <div className="card">
<div id={containerId} className="w-full rounded-lg overflow-hidden mb-4" style={{ minHeight: 280 }} />
            {scanning && (
              <button onClick={stopScanner} className="btn w-full border border-gray-300 text-gray-700">
                Cancel Scanning
              </button>
            )}
            {status === 'verifying' && (
              <div className="text-center mt-4">
                <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-2" />
                <p className="text-sm text-gray-600">Verifying device...</p>
              </div>
            )}
          </div>
        )}

        {status === 'connected' && remoteDevice && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Incoming Transfer</h2>
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl mb-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-lg">
                {remoteDevice.name?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div>
                <p className="font-medium text-gray-900">{remoteDevice.name || 'Unknown Device'}</p>
                <p className="text-sm text-gray-500 capitalize">{remoteDevice.platform || 'Unknown'}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={rejectTransfer} className="flex-1 btn border border-red-300 text-red-600 hover:bg-red-50">
                Reject
              </button>
              <button onClick={acceptTransfer} className="flex-1 btn btn-primary">
                Accept
              </button>
            </div>
          </div>
        )}

        {status === 'receiving' && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Receiving Files...</h2>
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Progress</span>
                <span className="font-medium text-gray-900">{transferProgress.percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-accent-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${transferProgress.percentage}%` }}
                />
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 text-accent-600">
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="font-medium">Receiving data...</span>
            </div>
            <button onClick={cancel} className="btn w-full mt-4 border border-red-300 text-red-600 hover:bg-red-50">
              Cancel
            </button>
          </div>
        )}

        {status === 'complete' && (
          <div className="card text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Transfer Complete!</h2>
            <p className="text-gray-600 mb-6">Files received successfully</p>
            <button onClick={() => navigate('/')} className="btn btn-primary w-full">
              Done
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="card text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Transfer Failed</h2>
            <p className="text-gray-600 mb-6">{error || 'An error occurred'}</p>
            <button onClick={cancel} className="btn btn-primary w-full">
              Back to Home
            </button>
          </div>
        )}

        {error && status === 'idle' && (
          <div className="card text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button onClick={startScanner} className="btn btn-primary w-full">
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

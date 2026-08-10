import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/core/store'
import { QRGenerator } from '@/components/QRGenerator'
import { generatePairingQR } from '@/core/qr'
import { createWebRTCService } from '@/services/webRTC'
import { createLocalSignaling } from '@/core/connection'
import { v4 as uuidv4 } from 'uuid'
import type { DeviceInfo } from '@/types'
import { encodeMessage, decodeMessage, type TransferMessage } from '@/core/transfer/protocol'

export function SendPage() {
  const navigate = useNavigate()
  const selectedFiles = useStore((s) => s.selectedFiles)
  const setCurrentSession = useStore((s) => s.setCurrentSession)
  const setSessionStatus = useStore((s) => s.setSessionStatus)
  const addToHistory = useStore((s) => s.addToHistory)
  const clearSelectedFiles = useStore((s) => s.clearSelectedFiles)

  const [qrData, setQrData] = useState<string | null>(null)
  const [pairingCode, setPairingCode] = useState<string>('')
  const [status, setStatus] = useState<'idle' | 'pairing' | 'waiting' | 'transferring' | 'complete' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const webrtcRef = useRef<ReturnType<typeof createWebRTCService> | null>(null)
  const signalingRef = useRef<ReturnType<typeof createLocalSignaling> | null>(null)
  const currentFileRef = useRef(0)
  const sessionIdRef = useRef('')
  const [transferSpeed, setTransferSpeed] = useState(0)
  const [isSignalingReady, setIsSignalingReady] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    if (selectedFiles.length === 0) {
      navigate('/')
      return
    }
  }, [selectedFiles, navigate])

  useEffect(() => {
    return () => {
      webrtcRef.current?.disconnect()
      signalingRef.current?.stop()
    }
  }, [])

  const generatePairing = useCallback(() => {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase()
    setPairingCode(code)
    const sessionId = uuidv4()
    sessionIdRef.current = sessionId
    const device: DeviceInfo = {
      id: 'local-' + sessionId,
      name: useStore.getState().deviceName,
      platform: useStore.getState().platform,
      osVersion: '',
      isOnline: true,
      lastSeen: new Date(),
      capabilities: {
        supportsQR: true,
        supportsCamera: true,
        supportsWifiDirect: false,
        supportsWebRTC: true,
        maxFileSize: 4 * 1024 * 1024 * 1024,
        supportedFormats: ['*/*'],
      },
    }
    const qrString = generatePairingQR(device, sessionId)
    setQrData(qrString)
    setStatus('pairing')

    const session = {
      id: sessionId,
      status: 'pending' as const,
      files: selectedFiles,
      progress: {
        currentFile: 0,
        totalFiles: selectedFiles.length,
        bytesTransferred: 0,
        totalBytes: selectedFiles.reduce((acc, f) => acc + f.size, 0),
        percentage: 0,
      },
      startTime: new Date(),
    }
    setCurrentSession(session)

    const signaling = createLocalSignaling()
    signalingRef.current = signaling
    signaling.start()
    setIsSignalingReady(true)

    signaling.onMessage(async (msg) => {
      if (msg.type === 'offer-request' && msg.sessionId === sessionId) {
        try {
          const webrtc = createWebRTCService()
          webrtcRef.current = webrtc

          const offer = await webrtc.createOffer(device.id)
          signaling.send({
            type: 'offer',
            sessionId,
            payload: {
              offer,
              device: {
                name: device.name,
                platform: device.platform,
              },
            },
          })
          setStatus('waiting')
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to create offer')
          setStatus('error')
        }
      } else if (msg.type === 'answer' && msg.sessionId === sessionId) {
        try {
          const answer = msg.payload.answer
          if (webrtcRef.current) {
            await webrtcRef.current.setRemoteDescription(answer)
            setStatus('transferring')
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to accept answer')
          setStatus('error')
        }
      } else if (msg.type === 'ice-candidate' && msg.sessionId === sessionId) {
        try {
          if (webrtcRef.current) {
            await webrtcRef.current.addIceCandidate(msg.payload.candidate)
          }
        } catch {
          // ignore
        }
      }
    })
  }, [selectedFiles, setCurrentSession, navigate])

  useEffect(() => {
    if (status !== 'transferring' || !webrtcRef.current) return

    const webrtc = webrtcRef.current
    const totalBytes = selectedFiles.reduce((acc, f) => acc + f.size, 0)
    let bytesTransferred = 0
    let lastTime = Date.now()
    let lastBytes = 0

    webrtc.onMessage((data: ArrayBuffer) => {
      const msg = decodeMessage(data)
      if (msg && msg.type === 'ready') {
        sendFiles(webrtc, totalBytes)
      }
    })

    webrtc.onConnectionStateChange((state) => {
      if (state.status === 'connected') {
        const readyMsg = encodeMessage({ type: 'ready' } as const)
        webrtc.sendChunk(readyMsg)
      } else if (state.status === 'error') {
        setError('Connection failed')
        setStatus('error')
      }
    })

    const sendFiles = async (webrtc: ReturnType<typeof createWebRTCService>, total: number) => {
      try {
        for (let i = 0; i < selectedFiles.length; i++) {
          currentFileRef.current = i
          const file = selectedFiles[i]

          const startMsg: TransferMessage = {
            type: 'file-start',
            fileIndex: i,
            name: file.name,
            size: file.size,
            mimeType: file.mimeType,
          }
          webrtc.sendChunk(encodeMessage(startMsg))

          const chunkSize = 64 * 1024
          const totalChunks = Math.ceil(file.size / chunkSize)

          for (let c = 0; c < totalChunks; c++) {
            const start = c * chunkSize
            const end = Math.min(start + chunkSize, file.size)
            const blob = file.slice(start, end)
            const buffer = await blob.arrayBuffer()
            webrtc.sendChunk(buffer)
            bytesTransferred += buffer.byteLength
            const percentage = Math.round((bytesTransferred / total) * 100)
            useStore.getState().updateSessionProgress(i, bytesTransferred, percentage)

            const now = Date.now()
            if (now - lastTime >= 1000) {
              const speed = (bytesTransferred - lastBytes) / ((now - lastTime) / 1000)
              setTransferSpeed(speed)
              lastTime = now
              lastBytes = bytesTransferred
            }
          }

          const endMsg: TransferMessage = { type: 'file-end', fileIndex: i }
          webrtc.sendChunk(encodeMessage(endMsg))
        }

        const completeMsg: TransferMessage = { type: 'complete' }
        webrtc.sendChunk(encodeMessage(completeMsg))

        setStatus('complete')
        setSessionStatus('completed')
        addToHistory(useStore.getState().currentSession!)
      } catch (err) {
        setStatus('error')
        setError(err instanceof Error ? err.message : 'Transfer failed')
      }
    }

    const timeout = setTimeout(() => {
      if (status === 'waiting' || status === 'transferring') {
        setError('Connection timeout. Please try again.')
        setStatus('error')
      }
    }, 60000)

    return () => clearTimeout(timeout)
  }, [status, selectedFiles, addToHistory])

  const cancelTransfer = useCallback(() => {
    webrtcRef.current?.disconnect()
    signalingRef.current?.stop()
    setStatus('idle')
    clearSelectedFiles()
    navigate('/')
  }, [clearSelectedFiles, navigate])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      const metas = files.map((f) => ({
        id: crypto.randomUUID(),
        name: f.name,
        size: f.size,
        mimeType: f.type,
        checksum: '',
      }))
      useStore.getState().setSelectedFiles(metas)
    }
  }, [])

  const sendClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) {
        const metas = [{
          id: crypto.randomUUID(),
          name: 'clipboard.txt',
          size: text.length,
          mimeType: 'text/plain',
          checksum: '',
        }]
        useStore.getState().setSelectedFiles(metas)
      }
    } catch {
      alert('Unable to read clipboard. Please check permissions.')
    }
  }, [])

  const pairingDevice: DeviceInfo = {
    id: 'local-' + (useStore.getState().currentSession?.id || ''),
    name: useStore.getState().deviceName,
    platform: useStore.getState().platform,
    osVersion: '',
    isOnline: true,
    lastSeen: new Date(),
    capabilities: {
      supportsQR: true,
      supportsCamera: true,
      supportsWifiDirect: false,
      supportsWebRTC: true,
      maxFileSize: 4 * 1024 * 1024 * 1024,
      supportedFormats: ['*/*'],
    },
  }

  const qrPayload = qrData ? JSON.parse(atob(qrData)) : null

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="fixed inset-0 bg-primary-500/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border-2 border-dashed border-primary-400 text-center">
            <svg className="w-16 h-16 text-primary-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-xl font-bold text-white">Drop files to send</p>
          </div>
        </div>
      )}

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
          <div>
            <h1 className="text-2xl font-bold text-white">Send Files</h1>
            <p className="text-sm text-purple-200">{selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected</p>
          </div>
        </div>

        {status === 'idle' && (
          <div className="space-y-4">
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-accent-400 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-white">Ready to Send</p>
                  <p className="text-sm text-purple-200">Generate a pairing QR code</p>
                </div>
              </div>

              {qrData && qrPayload && (
                <div className="flex flex-col items-center py-4">
                  <div className="bg-white rounded-2xl p-4 shadow-2xl mb-4">
                    <QRGenerator data={qrPayload} config={{ size: 220, errorCorrectionLevel: 'H' }} />
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-purple-300 mb-1">Pairing Code</p>
                    <p className="text-3xl font-mono font-bold text-white tracking-widest">{pairingCode || '------'}</p>
                  </div>
                  <p className="text-xs text-purple-300 mt-3 text-center">
                    Scan with receiving device
                  </p>
                </div>
              )}

              <button
                onClick={generatePairing}
                className="w-full py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                {qrData ? 'Regenerate QR' : 'Generate Pairing QR'}
              </button>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
              <h3 className="text-sm font-semibold text-purple-200 mb-3">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={sendClipboard}
                  className="flex items-center gap-2 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all border border-white/10"
                >
                  <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <span className="text-sm text-white">Send Clipboard</span>
                </button>
                <button
                  onClick={() => navigate('/quick-data')}
                  className="flex items-center gap-2 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all border border-white/10"
                >
                  <svg className="w-5 h-5 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <span className="text-sm text-white">Quick Data</span>
                </button>
              </div>
            </div>

            {isSignalingReady && !qrData && (
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-2 text-green-300">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-sm font-medium">Signaling ready</span>
                </div>
              </div>
            )}
          </div>
        )}

        {status === 'pairing' && qrData && qrPayload && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-400 to-accent-400 rounded-2xl mb-4 shadow-lg">
                <svg className="w-8 h-8 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Waiting for Receiver</h2>
              <p className="text-sm text-purple-200">Share this QR code with the receiving device</p>
            </div>

            <div className="flex justify-center mb-6">
              <div className="bg-white rounded-2xl p-4 shadow-2xl">
                <QRGenerator data={qrPayload} config={{ size: 220, errorCorrectionLevel: 'H' }} />
              </div>
            </div>

            <div className="text-center mb-6">
              <p className="text-xs text-purple-300 mb-1">Pairing Code</p>
              <p className="text-2xl font-mono font-bold text-white tracking-widest">{pairingCode}</p>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-purple-200 mb-6">
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
              <span>Waiting for connection...</span>
            </div>

            <button
              onClick={cancelTransfer}
              className="w-full py-3.5 px-6 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all"
            >
              Cancel
            </button>
          </div>
        )}

        {(status === 'waiting' || status === 'transferring') && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${status === 'transferring' ? 'bg-green-400 animate-pulse' : 'bg-yellow-400 animate-pulse'}`} />
                <span className="text-sm font-medium text-white">
                  {status === 'waiting' ? 'Connecting...' : 'Transferring...'}
                </span>
              </div>
              <span className="text-xs text-purple-300">
                {currentFileRef.current + 1}/{selectedFiles.length} files
              </span>
            </div>

            {status === 'transferring' && useStore.getState().currentSession && (
              <>
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-purple-200">Progress</span>
                    <span className="font-bold text-white">{useStore.getState().currentSession!.progress.percentage}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-primary-400 to-accent-400 h-3 rounded-full transition-all duration-300 shadow-lg"
                      style={{ width: `${useStore.getState().currentSession!.progress.percentage}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                    <p className="text-xs text-purple-300 mb-1">Speed</p>
                    <p className="font-semibold text-white text-sm">{transferSpeed > 0 ? `${(transferSpeed / 1024 / 1024).toFixed(1)} MB/s` : 'Calculating...'}</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                    <p className="text-xs text-purple-300 mb-1">Transferred</p>
                    <p className="font-semibold text-white text-sm">
                      {((useStore.getState().currentSession!.progress.bytesTransferred || 0) / 1024 / 1024).toFixed(1)} MB
                    </p>
                  </div>
                </div>
              </>
            )}

            {status === 'waiting' && (
              <div className="flex justify-center py-8">
                <div className="w-12 h-12 border-4 border-primary-400 border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            <button
              onClick={cancelTransfer}
              className="w-full py-3.5 px-6 bg-red-500/20 backdrop-blur-sm border border-red-400/30 text-red-200 font-semibold rounded-2xl hover:bg-red-500/30 transition-all"
            >
              Cancel Transfer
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
            <p className="text-purple-200 mb-6">All files sent successfully</p>
            <button
              onClick={() => { clearSelectedFiles(); navigate('/') }}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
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
            <p className="text-purple-200 mb-6">{error || 'An error occurred during transfer'}</p>
            <div className="flex gap-3">
              <button
                onClick={generatePairing}
                className="flex-1 py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
              >
                Retry
              </button>
              <button
                onClick={cancelTransfer}
                className="flex-1 py-3.5 px-6 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

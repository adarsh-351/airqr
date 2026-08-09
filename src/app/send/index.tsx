import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/core/store'
import { QRGenerator } from '@/components/QRGenerator'
import { generatePairingQR } from '@/core/qr'
import { createWebRTCService } from '@/services/webRTC'
import { v4 as uuidv4 } from 'uuid'
import type { DeviceInfo } from '@/types'

export function SendPage() {
  const navigate = useNavigate()
  const selectedFiles = useStore((s) => s.selectedFiles)
  const setCurrentSession = useStore((s) => s.setCurrentSession)
  const clearSelectedFiles = useStore((s) => s.clearSelectedFiles)

  const [qrData, setQrData] = useState<string | null>(null)
  const [pairingCode, setPairingCode] = useState<string>('')
  const [status, setStatus] = useState<'idle' | 'pairing' | 'connecting' | 'connected' | 'transferring' | 'complete' | 'error'>('idle')
  const [error] = useState<string | null>(null)
  const webrtcRef = useRef<ReturnType<typeof createWebRTCService> | null>(null)
  const currentFileRef = useRef(0)
  const pairingPayloadRef = useRef<{ device: DeviceInfo; sessionId: string } | null>(null)

  useEffect(() => {
    if (selectedFiles.length === 0) {
      navigate('/')
      return
    }
  }, [selectedFiles, navigate])

  const generatePairing = useCallback(() => {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase()
    setPairingCode(code)
    const sessionId = uuidv4()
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
    pairingPayloadRef.current = { device, sessionId }
    const qrString = generatePairingQR(device, sessionId)
    setQrData(qrString)
    setStatus('pairing')

    const session = {
      id: sessionId,
      status: 'pending' as const,
      files: selectedFiles.map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
        checksum: '',
      })),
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
  }, [selectedFiles, setCurrentSession])

  const cancelTransfer = () => {
    webrtcRef.current?.disconnect()
    setStatus('idle')
    clearSelectedFiles()
    navigate('/')
  }

  const payload = pairingPayloadRef.current || {
    device: {
      id: 'local',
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
    } as DeviceInfo,
    sessionId: useStore.getState().currentSession?.id || uuidv4(),
  }

  const qrPayload = {
    type: 'transfer-request' as const,
    device: payload.device,
    sessionId: payload.sessionId,
    protocol: 'webrtc' as const,
    nonce: Date.now().toString(36) + Math.random().toString(36).slice(2),
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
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
          <h1 className="text-2xl font-bold text-gray-900">Send Files</h1>
        </div>

        {status === 'idle' && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Ready to Send</h2>
            <p className="text-gray-600 mb-4">{selectedFiles.length} files selected</p>
            <div className="p-4 bg-primary-50 rounded-xl mb-4">
              <p className="text-sm text-primary-700 mb-2">Share this QR code with the receiver:</p>
              <div className="text-center">
                <QRGenerator data={qrPayload} />
              </div>
              <div className="mt-3 text-center">
                <p className="text-sm text-gray-600">Pairing Code:</p>
                <p className="text-2xl font-mono font-bold text-primary-600 tracking-widest">{pairingCode || '------'}</p>
              </div>
            </div>
            <button onClick={generatePairing} className="btn btn-primary w-full">
              Generate Pairing QR
            </button>
          </div>
        )}

        {status === 'pairing' && qrData && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 text-center">Waiting for Receiver</h2>
            <div className="flex justify-center mb-4">
              <QRGenerator data={qrPayload} />
            </div>
            <p className="text-center text-gray-600 mb-2">Scan this QR code with the receiving device</p>
            <p className="text-center text-sm text-gray-500 mb-4">Pairing Code: <span className="font-mono font-bold text-primary-600">{pairingCode}</span></p>
            <button onClick={cancelTransfer} className="btn w-full border border-gray-300 text-gray-700">
              Cancel
            </button>
          </div>
        )}

        {status === 'connecting' && (
          <div className="card text-center">
            <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Connecting...</h2>
            <p className="text-gray-600">Establishing a secure connection with the receiver.</p>
          </div>
        )}

        {status === 'transferring' && useStore.getState().currentSession && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Transferring...</h2>
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Progress</span>
                <span className="font-medium text-gray-900">{useStore.getState().currentSession!.progress.percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-primary-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${useStore.getState().currentSession!.progress.percentage}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-500">Files</p>
                <p className="font-medium text-gray-900">{currentFileRef.current + 1}/{selectedFiles.length}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-500">Status</p>
                <p className="font-medium text-green-600">Sending</p>
              </div>
            </div>
            <button onClick={cancelTransfer} className="btn w-full mt-4 border border-red-300 text-red-600 hover:bg-red-50">
              Cancel Transfer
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
            <p className="text-gray-600 mb-6">All files sent successfully</p>
            <button onClick={() => { clearSelectedFiles(); navigate('/') }} className="btn btn-primary w-full">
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
            <p className="text-gray-600 mb-2">{error || 'An error occurred during transfer'}</p>
            <div className="flex gap-3">
              <button onClick={generatePairing} className="flex-1 btn btn-primary">Retry</button>
              <button onClick={cancelTransfer} className="flex-1 btn border border-gray-300">Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

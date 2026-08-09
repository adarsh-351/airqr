import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { parseQRData } from '@/core/qr'

export function ScanPage() {
  const navigate = useNavigate()
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [scannedData, setScannedData] = useState<string | null>(null)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const containerId = 'scan-page-reader'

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
    setScannedData(null)
    setScanning(true)
    // Ensure the container has dimensions before starting
    await new Promise((resolve) => setTimeout(resolve, 50))
    try {
      const scanner = new Html5Qrcode(containerId)
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          setScannedData(decodedText)
          stopScanner()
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
    }
  }

  const copyToClipboard = async () => {
    if (scannedData) {
      await navigator.clipboard.writeText(scannedData)
      alert('Copied to clipboard!')
    }
  }

  const parsedData = scannedData ? parseQRData(scannedData) : null

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto pt-8 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-lg">
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Scan QR Code</h1>
        </div>

<div className="card mb-6">
          <div id={containerId} className="w-full rounded-lg overflow-hidden mb-4" style={{ minHeight: 280 }} />
          {scanning ? (
            <button onClick={stopScanner} className="btn w-full border border-gray-300 text-gray-700">
              Stop Scanning
            </button>
          ) : (
            <button onClick={startScanner} className="btn btn-primary w-full">
              Start Camera
            </button>
          )}
          {error && <p className="text-sm text-red-500 mt-3 text-center">{error}</p>}
        </div>

        {scannedData && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Scanned Result</h2>
            {parsedData ? (
              <div className="space-y-3">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Type</p>
                  <p className="font-medium text-gray-900 capitalize">{parsedData.type}</p>
                </div>
                {parsedData.device && (
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-500 mb-1">Device</p>
                    <p className="font-medium text-gray-900">{parsedData.device.name}</p>
                  </div>
                )}
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Protocol</p>
                  <p className="font-medium text-gray-900 capitalize">{parsedData.protocol}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Raw Data</p>
                  <p className="text-xs text-gray-700 break-all font-mono">{scannedData.slice(0, 100)}...</p>
                </div>
                <button onClick={copyToClipboard} className="btn btn-primary w-full">
                  Copy to Clipboard
                </button>
                <button onClick={() => navigate('/send')} className="btn btn-accent w-full">
                  Start Transfer
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Raw Text</p>
                  <p className="text-sm text-gray-900 break-all">{scannedData}</p>
                </div>
                <button onClick={copyToClipboard} className="btn btn-primary w-full">
                  Copy to Clipboard
                </button>
              </div>
            )}
            <button onClick={() => setScannedData(null)} className="btn w-full mt-4 border border-gray-300 text-gray-700">
              Scan Again
            </button>
          </div>
        )}

        {!scanning && !scannedData && !error && (
          <div className="card text-center">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12h-4.01M12 12V7m0 3h.01" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Scan QR Code</h2>
            <p className="text-gray-600 mb-6">Point your camera at a QR code to scan it</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900">Pairing</p>
                <p className="text-xs text-gray-500">Device connection</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900">Text/URL</p>
                <p className="text-xs text-gray-500">Quick data</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

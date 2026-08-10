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
      setError(msg)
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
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
          <h1 className="text-2xl font-bold text-white">Scan QR Code</h1>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <div
            id={containerId}
            className="rounded-2xl overflow-hidden mb-4 bg-black/20"
            style={{ minHeight: 280 }}
          />
          {scanning ? (
            <button
              onClick={stopScanner}
              className="w-full py-3.5 px-6 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all"
            >
              Stop Scanning
            </button>
          ) : (
            <button
              onClick={startScanner}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Start Camera
            </button>
          )}
          {error && <p className="text-sm text-red-300 mt-3 text-center">{error}</p>}
        </div>

        {scannedData && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <h2 className="text-lg font-semibold text-white mb-4">Scanned Result</h2>
            {parsedData ? (
              <div className="space-y-3">
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <p className="text-xs text-purple-300 mb-1">Type</p>
                  <p className="font-medium text-white capitalize">{parsedData.type}</p>
                </div>
                {parsedData.device && (
                  <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <p className="text-xs text-purple-300 mb-1">Device</p>
                    <p className="font-medium text-white">{parsedData.device.name}</p>
                  </div>
                )}
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <p className="text-xs text-purple-300 mb-1">Protocol</p>
                  <p className="font-medium text-white capitalize">{parsedData.protocol}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <p className="text-xs text-purple-300 mb-1">Raw Data</p>
                  <p className="text-xs text-purple-200 break-all font-mono">{scannedData.slice(0, 100)}...</p>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="w-full py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
                >
                  Copy to Clipboard
                </button>
                <button
                  onClick={() => navigate('/send')}
                  className="w-full py-3.5 px-6 bg-gradient-to-r from-accent-500 to-emerald-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
                >
                  Start Transfer
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <p className="text-xs text-purple-300 mb-1">Raw Text</p>
                  <p className="text-sm text-white break-all">{scannedData}</p>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="w-full py-3.5 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
                >
                  Copy to Clipboard
                </button>
              </div>
            )}
            <button
              onClick={() => setScannedData(null)}
              className="w-full py-3.5 px-6 mt-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all"
            >
              Scan Again
            </button>
          </div>
        )}

        {!scanning && !scannedData && !error && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12h-4.01M12 12V7m0 3h.01" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Scan QR Code</h2>
            <p className="text-purple-200 mb-6">Point your camera at a QR code to scan it</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <p className="text-sm font-medium text-white">Pairing</p>
                <p className="text-xs text-purple-300">Device connection</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <p className="text-sm font-medium text-white">Text/URL</p>
                <p className="text-xs text-purple-300">Quick data</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

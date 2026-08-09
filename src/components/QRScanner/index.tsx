import { useState, useRef } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { ScanResult, parseQRData } from '../../core/qr'

export interface QRScannerProps {
  onScan: (result: ScanResult) => void
  onError?: (error: string) => void
}

export function QRScanner({ onScan, onError }: QRScannerProps) {
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const containerId = 'qr-scanner-reader'

  const startScanning = async () => {
    setError(null)
    setScanning(true)
    try {
      const scanner = new Html5Qrcode(containerId)
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          const parsed = parseQRData(decodedText)
          onScan({ raw: decodedText, parsed: parsed ?? undefined, timestamp: new Date() })
          stopScanning()
        },
        () => {},
      )
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to start camera'
      setError(msg)
      onError?.(msg)
      setScanning(false)
    }
  }

  const stopScanning = async () => {
    if (scannerRef.current && scanning) {
      try {
        await scannerRef.current.stop()
      } catch {
        // ignore
      }
      scannerRef.current = null
      setScanning(false)
    }
  }

  return (
    <div className="w-full">
      <div id={containerId} className="rounded-lg overflow-hidden" />
      {scanning ? (
        <button onClick={stopScanning} className="btn w-full mt-3 border border-gray-300">
          Stop Scanning
        </button>
      ) : (
        <button onClick={startScanning} className="btn btn-primary w-full mt-3">
          Start Camera
        </button>
      )}
      {error && <p className="text-sm text-red-500 mt-2 text-center">{error}</p>}
    </div>
  )
}

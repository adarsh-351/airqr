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
    // Ensure the container has dimensions before starting
    await new Promise((resolve) => setTimeout(resolve, 50))
    try {
      const scanner = new Html5Qrcode(containerId)
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          const parsed = parseQRData(decodedText)
          onScan({ raw: decodedText, parsed: parsed ?? undefined, timestamp: new Date() })
          stopScanning()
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
      onError?.(friendly)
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
      <div id={containerId} className="w-full rounded-lg overflow-hidden" style={{ minHeight: 280 }} />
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

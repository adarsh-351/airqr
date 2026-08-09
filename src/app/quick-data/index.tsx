import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QRGenerator } from '@/components/QRGenerator'
import { generateTextQR } from '@/core/qr'
import { createLocalDevice } from '@/core/discovery'
import { v4 as uuidv4 } from 'uuid'

export function QuickDataPage() {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [mode, setMode] = useState<'text' | 'url'>('text')
  const [qrValue, setQrValue] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [device] = useState(() => createLocalDevice())

  const generateQR = () => {
    const content = mode === 'url' ? text : text
    if (!content.trim()) return
    const qrString = generateTextQR(content)
    setQrValue(qrString)
  }

  const copyToClipboard = async () => {
    if (text) {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const shareQR = async () => {
    if (navigator.share && text) {
      try {
        await navigator.share({
          title: 'AirQR Quick Data',
          text: text,
        })
      } catch {
        // ignore
      }
    }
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
          <h1 className="text-2xl font-bold text-gray-900">Quick Data</h1>
        </div>

        <div className="card mb-6">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setMode('text')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${mode === 'text' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              Text
            </button>
            <button
              onClick={() => setMode('url')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${mode === 'url' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              URL
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={mode === 'url' ? 'Enter URL (e.g., https://example.com)' : 'Enter text to share...'}
            className="w-full p-4 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            rows={4}
          />
          <p className="text-sm text-gray-500 mt-2">
            {mode === 'url' ? 'Enter a URL to share' : 'Enter text, notes, or any small data'}
          </p>
        </div>

        <button
          onClick={generateQR}
          disabled={!text.trim()}
          className="btn btn-primary w-full mb-6 disabled:opacity-50"
        >
          Generate QR Code
        </button>

        {qrValue && (
          <div className="card text-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Your QR Code</h2>
            <div className="flex justify-center mb-4">
              <QRGenerator data={{ type: 'device-announce', device: device as any, sessionId: uuidv4(), protocol: 'webrtc', nonce: '', expiresAt: '' }} />
            </div>
            <div className="p-3 bg-gray-50 rounded-xl mb-4">
              <p className="text-sm text-gray-600 break-all">{text}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={copyToClipboard} className="flex-1 btn border border-gray-300 text-gray-700 hover:bg-gray-50">
                {copied ? 'Copied!' : 'Copy Text'}
              </button>
{typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button onClick={shareQR} className="flex-1 btn btn-accent">
                  Share
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Scan this QR code with another device to read the text
            </p>
          </div>
        )}

        {!qrValue && (
          <div className="card text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Quick Data Transfer</h2>
            <p className="text-gray-600">Share text, URLs, or small data via QR code</p>
          </div>
        )}
      </div>
    </div>
  )
}

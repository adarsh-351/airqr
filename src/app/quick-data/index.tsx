import { useState, useEffect, useRef } from 'react'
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
  const canvasRef = useRef<HTMLCanvasElement>(null)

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
          <h1 className="text-2xl font-bold text-white">Quick Data</h1>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setMode('text')}
              className={`flex-1 py-2.5 px-4 rounded-xl font-medium transition-all ${
                mode === 'text'
                  ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg'
                  : 'bg-white/5 text-purple-200 hover:bg-white/10 border border-white/10'
              }`}
            >
              Text
            </button>
            <button
              onClick={() => setMode('url')}
              className={`flex-1 py-2.5 px-4 rounded-xl font-medium transition-all ${
                mode === 'url'
                  ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg'
                  : 'bg-white/5 text-purple-200 hover:bg-white/10 border border-white/10'
              }`}
            >
              URL
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={mode === 'url' ? 'Enter URL (e.g., https://example.com)' : 'Enter text to share...'}
            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent text-white placeholder-purple-300"
            rows={4}
          />
          <p className="text-sm text-purple-300 mt-2">
            {mode === 'url' ? 'Enter a URL to share' : 'Enter text, notes, or any small data'}
          </p>
        </div>

        <button
          onClick={generateQR}
          disabled={!text.trim()}
          className="w-full py-4 px-6 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-6"
        >
          Generate QR Code
        </button>

        {qrValue && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
            <h2 className="text-lg font-semibold text-white mb-4 text-center">Your QR Code</h2>
            <div className="flex justify-center mb-4">
              <div className="bg-white rounded-2xl p-4 shadow-2xl">
                <QRGenerator
                  data={{
                    type: 'device-announce',
                    device: device as any,
                    sessionId: uuidv4(),
                    protocol: 'webrtc',
                    nonce: '',
                    expiresAt: '',
                  }}
                  config={{ size: 220, errorCorrectionLevel: 'H' }}
                />
              </div>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 mb-4">
              <p className="text-sm text-purple-200 break-all">{text}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={copyToClipboard}
                className="flex-1 py-3.5 px-6 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all"
              >
                {copied ? 'Copied!' : 'Copy Text'}
              </button>
              {navigator.share && (
                <button
                  onClick={shareQR}
                  className="flex-1 py-3.5 px-6 bg-gradient-to-r from-accent-500 to-emerald-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
                >
                  Share
                </button>
              )}
            </div>
            <p className="text-xs text-purple-300 mt-3 text-center">
              Scan this QR code with another device to read the text
            </p>
          </div>
        )}

        {!qrValue && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Quick Data Transfer</h2>
            <p className="text-purple-200">Share text, URLs, or small data via QR code</p>
          </div>
        )}
      </div>
    </div>
  )
}

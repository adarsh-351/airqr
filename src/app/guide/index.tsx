import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function GuidePage() {
  const navigate = useNavigate()

  const steps = [
    {
      title: 'Prepare to Send',
      description: 'On the sender device, tap "Send" and select the files you want to transfer. The app generates a unique pairing QR code.',
      icon: '📤',
    },
    {
      title: 'Scan QR Code',
      description: 'On the receiver device, tap "Receive" and scan the QR code displayed on the sender device using your camera.',
      icon: '📷',
    },
    {
      title: 'Verify & Connect',
      description: 'Review the device information and connection method, then tap "Accept" to establish a secure local connection.',
      icon: '🔗',
    },
    {
      title: 'Transfer Files',
      description: 'Files transfer directly between devices over WebRTC. Monitor progress, speed, and estimated time remaining.',
      icon: '⚡',
    },
    {
      title: 'Complete',
      description: 'Once the transfer is complete, verify the files and access them from your device. No cloud storage involved!',
      icon: '✅',
    },
  ]

  const tips = [
    'Both devices must be on the same local network or have internet for WebRTC signaling',
    'Large files transfer directly and are never stored on any server',
    'Your files stay private - they never leave your devices',
    'QR codes contain only connection information, never file contents',
    'Transfers are encrypted using WebRTC DTLS security',
  ]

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
          <h1 className="text-2xl font-bold text-white">How to Use AirQR</h1>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Getting Started</h2>
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full flex items-center justify-center text-lg shadow-lg">
                  {step.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-1">{step.title}</h3>
                  <p className="text-sm text-purple-200">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Quick Data Mode</h2>
          <p className="text-purple-200 mb-4">For small data like text, URLs, or contact info, you can use Quick Data mode:</p>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-accent-400 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg">1</div>
              <div>
                <p className="font-medium text-white text-sm">Enter Text or URL</p>
                <p className="text-xs text-purple-300">Type your message or paste a link</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-accent-400 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg">2</div>
              <div>
                <p className="font-medium text-white text-sm">Generate QR</p>
                <p className="text-xs text-purple-300">Create a QR code with your data</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-accent-400 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg">3</div>
              <div>
                <p className="font-medium text-white text-sm">Scan to Receive</p>
                <p className="text-xs text-purple-300">Other device scans and reads the data</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Pro Tips</h2>
          <ul className="space-y-3">
            {tips.map((tip, index) => (
              <li key={index} className="flex items-start gap-3">
                <svg className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm text-purple-200">{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gradient-to-br from-primary-500/20 to-accent-500/20 backdrop-blur-md rounded-3xl p-6 border border-primary-400/30">
          <h2 className="text-lg font-semibold text-white mb-2">Privacy First</h2>
          <p className="text-sm text-purple-100 mb-3">
            AirQR is designed with privacy as the top priority. Your files never leave your devices and are never uploaded to any server.
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 text-green-300">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              No cloud storage
            </div>
            <div className="flex items-center gap-2 text-green-300">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              No external servers
            </div>
            <div className="flex items-center gap-2 text-green-300">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Encrypted transfer
            </div>
            <div className="flex items-center gap-2 text-green-300">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              No permanent storage
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

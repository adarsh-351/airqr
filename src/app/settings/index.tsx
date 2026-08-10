import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/core/store'
import { createLocalDevice } from '@/core/discovery'

export function SettingsPage() {
  const navigate = useNavigate()
  const theme = useStore((s) => s.theme)
  const toggleTheme = useStore((s) => s.toggleTheme)
  const settings = useStore((s) => s.settings)
  const updateSetting = useStore((s) => s.updateSetting)
  const deviceName = useStore((s) => s.deviceName)
  const platform = useStore((s) => s.platform)

  const [device] = useState(() => createLocalDevice())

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
          <h1 className="text-2xl font-bold text-white">Settings</h1>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Device Information</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-white/10">
              <span className="text-purple-200">Name</span>
              <span className="font-medium text-white text-sm">{deviceName.slice(0, 30)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-white/10">
              <span className="text-purple-200">Platform</span>
              <span className="font-medium text-white capitalize">{platform}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-white/10">
              <span className="text-purple-200">Device ID</span>
              <span className="font-mono text-xs text-purple-300">{device.id.slice(0, 12)}...</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-purple-200">WebRTC</span>
              <span className="text-green-300 text-sm font-medium">Supported</span>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Appearance</h2>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-white">Theme</p>
              <p className="text-sm text-purple-300">Current: {theme}</p>
            </div>
            <button
              onClick={toggleTheme}
              className="px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-medium rounded-xl hover:bg-white/20 transition-all"
            >
              {theme === 'light' ? 'Light' : theme === 'dark' ? 'Dark' : 'System'}
            </button>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Transfer Preferences</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-white">Auto-Accept Transfers</p>
                <p className="text-sm text-purple-300">Automatically accept from known devices</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoAccept}
                  onChange={(e) => updateSetting('autoAccept', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
              </label>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-white">Encryption</p>
                <p className="text-sm text-purple-300">Encrypt transfers when possible</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.encryption}
                  onChange={(e) => updateSetting('encryption', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
              </label>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-white">Compression</p>
                <p className="text-sm text-purple-300">Compress data during transfer</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.compression}
                  onChange={(e) => updateSetting('compression', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Privacy & Security</h2>
          <div className="space-y-3">
            <div className="p-4 bg-green-500/10 rounded-xl border border-green-400/20">
              <div className="flex items-center gap-2 text-green-300 mb-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="font-medium">No Cloud Upload</p>
              </div>
              <p className="text-sm text-green-200">Files transfer directly between devices</p>
            </div>
            <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-400/20">
              <div className="flex items-center gap-2 text-blue-300 mb-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <p className="font-medium">Encrypted Connection</p>
              </div>
              <p className="text-sm text-blue-200">WebRTC uses secure DTLS encryption</p>
            </div>
            <div className="p-4 bg-purple-500/10 rounded-xl border border-purple-400/20">
              <div className="flex items-center gap-2 text-purple-300 mb-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="font-medium">Temporary Sessions</p>
              </div>
              <p className="text-sm text-purple-200">No permanent data stored on servers</p>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
          <h2 className="text-lg font-semibold text-white mb-4">About</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-white/10">
              <span className="text-purple-200">Version</span>
              <span className="font-medium text-white">0.1.0</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/10">
              <span className="text-purple-200">Transfer Method</span>
              <span className="font-medium text-white">WebRTC</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-purple-200">Privacy First</span>
              <span className="font-medium text-green-300">Yes</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

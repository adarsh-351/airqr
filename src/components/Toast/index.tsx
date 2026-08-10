import { useState, useCallback, useEffect } from 'react'

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

let addToast: ((toast: Omit<Toast, 'id'>) => void) | null = null

export function showToast(message: string, type: Toast['type'] = 'info') {
  if (addToast) {
    addToast({ message, type })
  }
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    addToast = (toast) => {
      const id = crypto.randomUUID()
      setToasts((prev) => [...prev, { ...toast, id }])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3000)
    }
    return () => {
      addToast = null
    }
  }, [])

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 left-4 right-4 z-50 flex flex-col gap-2 max-w-md mx-auto">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-slide-up backdrop-blur-md rounded-2xl p-4 border shadow-lg ${
            toast.type === 'success'
              ? 'bg-green-500/20 border-green-400/30 text-green-200'
              : toast.type === 'error'
              ? 'bg-red-500/20 border-red-400/30 text-red-200'
              : 'bg-primary-500/20 border-primary-400/30 text-primary-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' && (
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {toast.type === 'error' && (
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

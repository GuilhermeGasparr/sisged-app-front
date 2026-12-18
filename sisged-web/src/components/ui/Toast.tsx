import { useCallback, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { ToastContext } from './toastContext'
import type { ToastContextValue, ToastInput, ToastTone } from './toastContext'

type ToastItem = {
  id: number
  tone: ToastTone
  message: string
}

const STYLES: Record<ToastTone, { box: string; icon: ReactNode }> = {
  success: {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />,
  },
  error: {
    box: 'border-red-200 bg-red-50 text-red-900',
    icon: <AlertCircle size={18} className="shrink-0 text-red-600" />,
  },
  warning: {
    box: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: <TriangleAlert size={18} className="shrink-0 text-amber-600" />,
  },
  info: {
    box: 'border-blue-200 bg-blue-50 text-blue-900',
    icon: <Info size={18} className="shrink-0 text-blue-600" />,
  },
}

const AUTO_DISMISS_MS = 4000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback(
    ({ tone = 'info', message }: ToastInput) => {
      const id = nextId.current++
      setItems((current) => [...current.slice(-1), { id, tone, message }])
      window.setTimeout(() => dismiss(id), AUTO_DISMISS_MS)
    },
    [dismiss],
  )

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (message) => showToast({ tone: 'success', message }),
      error: (message) => showToast({ tone: 'error', message }),
      info: (message) => showToast({ tone: 'info', message }),
      warning: (message) => showToast({ tone: 'warning', message }),
    }),
    [showToast],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
      >
        {items.map((item) => {
          const style = STYLES[item.tone]
          return (
            <div
              key={item.id}
              role={item.tone === 'error' ? 'alert' : 'status'}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${style.box}`}
            >
              {style.icon}
              <span className="min-w-0 flex-1">{item.message}</span>
              <button
                type="button"
                aria-label="Fechar notificação"
                onClick={() => dismiss(item.id)}
                className="rounded p-0.5 opacity-60 transition hover:opacity-100"
              >
                <X size={15} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

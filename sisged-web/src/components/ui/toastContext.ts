import { createContext } from 'react'

export type ToastTone = 'success' | 'error' | 'info' | 'warning'

export type ToastInput = {
  tone?: ToastTone
  message: string
}

export type ToastContextValue = {
  showToast: (toast: ToastInput) => void
  success: (message: string) => void
  error: (message: string) => void
  info: (message: string) => void
  warning: (message: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

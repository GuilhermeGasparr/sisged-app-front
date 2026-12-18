import { useContext } from 'react'
import { ToastContext } from './toastContext'
import type { ToastContextValue } from './toastContext'

const NOOP_TOAST: ToastContextValue = {
  showToast: () => undefined,
  success: () => undefined,
  error: () => undefined,
  info: () => undefined,
  warning: () => undefined,
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext) ?? NOOP_TOAST
}

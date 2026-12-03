import { useState } from 'react'

const DEFAULT_ERROR = 'Não foi possível concluir. Tente novamente.'

export function useFormSubmit<T>(onSubmit: (values: T) => Promise<void>) {
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function submit(values: T) {
    setError(null)
    setIsSubmitting(true)

    try {
      await onSubmit(values)
    } catch (err) {
      setError(err instanceof Error ? err.message : DEFAULT_ERROR)
    } finally {
      setIsSubmitting(false)
    }
  }

  return { submit, error, isSubmitting }
}
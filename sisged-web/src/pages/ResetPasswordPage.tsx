import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { AuthLayout } from '../components/auth/AuthLayout'
import { AuthPanel } from '../components/auth/AuthPanel'
import { AuthSwitchLink } from '../components/auth/AuthSwitchLink'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { FormError } from '../components/ui/FormError'
import { TextField } from '../components/ui/TextField'
import { MIN_PASSWORD_LENGTH } from '../constants/auth'
import { useFormSubmit } from '../hooks/useFormSubmit'
import { supabase, supabaseConfigured } from '../lib/supabase'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [concluido, setConcluido] = useState(false)

  const { submit, error, isSubmitting } = useFormSubmit(async () => {
    if (!supabaseConfigured) {
      throw new Error('Serviço de autenticação não configurado neste ambiente (.env ausente).')
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`A nova senha deve possuir no mínimo ${MIN_PASSWORD_LENGTH} caracteres.`)
    }
    if (password !== confirmPassword) {
      throw new Error('A confirmação de senha não coincide com a nova senha.')
    }
    const { error: supaError } = await supabase.auth.updateUser({ password })
    if (supaError) throw new Error(supaError.message)
    setConcluido(true)
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(undefined)
  }

  return (
    <AuthLayout>
      <AuthPanel title="Redefinir senha" subtitle="Escolha uma nova senha para acessar sua conta no Sisgedi.">
        {concluido ? (
          <div className="mt-8 space-y-4">
            <Alert tone="success">Sua senha foi atualizada com sucesso.</Alert>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <TextField
              label="Nova senha"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              minLength={MIN_PASSWORD_LENGTH}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <TextField
              label="Confirmar nova senha"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              minLength={MIN_PASSWORD_LENGTH}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <FormError message={error} />
            <Button type="submit" disabled={isSubmitting} icon={<ArrowRight size={18} />}>
              {isSubmitting ? 'Salvando...' : 'Salvar nova senha'}
            </Button>
          </form>
        )}
        <AuthSwitchLink text="Ir para o acesso?" to="/" linkLabel="Ir para o início →" />
      </AuthPanel>
    </AuthLayout>
  )
}

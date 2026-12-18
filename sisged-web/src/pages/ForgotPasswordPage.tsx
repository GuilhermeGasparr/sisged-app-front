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
import { useFormSubmit } from '../hooks/useFormSubmit'
import { supabase, supabaseConfigured } from '../lib/supabase'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)

  const { submit, error, isSubmitting } = useFormSubmit(async (targetEmail: string) => {
    if (!supabaseConfigured) {
      throw new Error('Serviço de autenticação não configurado neste ambiente (.env ausente).')
    }
    const { error: supaError } = await supabase.auth.resetPasswordForEmail(targetEmail, {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    })
    if (supaError) throw new Error(supaError.message)
    setEnviado(true)
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(email.trim())
  }

  return (
    <AuthLayout>
      <AuthPanel
        title="Recuperar senha"
        subtitle="Informe seu e-mail universitário para receber o link de redefinição."
        showHelp
      >
        {enviado ? (
          <div className="mt-8 space-y-4">
            <Alert tone="success">
              Se houver uma conta vinculada a <strong>{email.trim()}</strong>, enviamos um link de redefinição de senha
              para a sua caixa de entrada.
            </Alert>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <TextField
              label="E-mail universitário"
              type="email"
              autoComplete="email"
              placeholder="seu.nome@aluno.uece.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <FormError message={error} />
            <Button type="submit" disabled={isSubmitting} icon={<ArrowRight size={18} />}>
              {isSubmitting ? 'Enviando...' : 'Enviar link de recuperação'}
            </Button>
          </form>
        )}
        <AuthSwitchLink text="Lembrou sua senha?" to="/" linkLabel="Voltar para o login →" />
      </AuthPanel>
    </AuthLayout>
  )
}

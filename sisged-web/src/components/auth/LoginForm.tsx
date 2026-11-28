import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { Checkbox } from '../ui/Checkbox'
import { FormError } from '../ui/FormError'
import { TextField } from '../ui/TextField'
import { RoleSwitch } from './RoleSwitch'
import { EMAIL_PLACEHOLDER } from '../../constants/auth'
import { useFormSubmit } from '../../hooks/useFormSubmit'
import type { LoginCredentials, UserRole } from '../../types/auth'

type LoginFormProps = {
  onSubmit: (credentials: LoginCredentials) => Promise<void>
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [role, setRole] = useState<UserRole>('aluno')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const { submit, error, isSubmitting } = useFormSubmit(onSubmit)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit({ role, email, password, remember })
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <RoleSwitch value={role} onChange={setRole} />

      <TextField
        label="E-mail universitário"
        type="email"
        autoComplete="email"
        placeholder={EMAIL_PLACEHOLDER[role]}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <TextField
        label="Senha"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <div className="flex items-center justify-between">
        <Checkbox
          label="Me lembre"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
        />
        <Link
          to="/esqueci-senha"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          Esqueceu a senha?
        </Link>
      </div>

      <FormError message={error} />

      <Button type="submit" disabled={isSubmitting} icon={<ArrowRight size={18} />}>
        {isSubmitting ? 'Entrando...' : 'Entrar'}
      </Button>
    </form>
  )
}
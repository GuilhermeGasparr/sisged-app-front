import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '../ui/Button'
import { FormError } from '../ui/FormError'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'
import { RoleSwitch } from './RoleSwitch'
import { EMAIL_PLACEHOLDER, MIN_PASSWORD_LENGTH } from '../../constants/auth'
import { useFormSubmit } from '../../hooks/useFormSubmit'
import type { RegisterData, UserRole } from '../../types/auth'
import type { Course } from '../../types/course'

type RegisterFormProps = {
  courses: Course[]
  onSubmit: (data: RegisterData) => Promise<void>
}

export function RegisterForm({ courses, onSubmit }: RegisterFormProps) {
  const [role, setRole] = useState<UserRole>('aluno')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [courseId, setCourseId] = useState('')
  const { submit, error, isSubmitting } = useFormSubmit(onSubmit)

  const isPasswordValid = password.length >= MIN_PASSWORD_LENGTH

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit({
      role,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
      courseId,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <RoleSwitch value={role} onChange={setRole} />

      <div className="grid grid-cols-2 gap-4">
        <TextField
          label="Nome"
          autoComplete="given-name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          required
        />
        <TextField
          label="Sobrenome"
          autoComplete="family-name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          required
        />
      </div>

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
        autoComplete="new-password"
        placeholder="••••••••"
        minLength={MIN_PASSWORD_LENGTH}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        hint={
          <span className={isPasswordValid ? 'text-emerald-600' : 'text-slate-500'}>
            {isPasswordValid && '✓ Senha forte · '}
            mínimo {MIN_PASSWORD_LENGTH} caracteres
          </span>
        }
      />

      <SelectField
        label="Curso"
        placeholder="Selecione seu curso"
        options={courses.map((course) => ({ value: course.id, label: course.name }))}
        value={courseId}
        onChange={(e) => setCourseId(e.target.value)}
        required
      />

      <FormError message={error} />

      <Button type="submit" disabled={isSubmitting} icon={<ArrowRight size={18} />}>
        {isSubmitting ? 'Criando...' : 'Criar'}
      </Button>
    </form>
  )
}
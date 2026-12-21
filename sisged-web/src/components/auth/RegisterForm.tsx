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
import type { Curso } from '../../types/curso'
import type { FluxoResumo } from '../../types/fluxo'

type LoadStatus = { loading: boolean; error: string | null }

type RegisterFormProps = {
  courses: Curso[]
  coursesStatus: LoadStatus
  fluxos: FluxoResumo[]
  fluxosStatus: LoadStatus
  /** Avisa a página qual curso o aluno escolheu, para buscar os fluxos dele. */
  onCourseChange: (courseId: string) => void
  onSubmit: (data: RegisterData) => Promise<void>
}

export function RegisterForm({
  courses,
  coursesStatus,
  fluxos,
  fluxosStatus,
  onCourseChange,
  onSubmit,
}: RegisterFormProps) {
  const [role, setRole] = useState<UserRole>('aluno')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [courseId, setCourseId] = useState('')
  const [fluxoId, setFluxoId] = useState('')
  const { submit, error, isSubmitting } = useFormSubmit(onSubmit)

  const isPasswordValid = password.length >= MIN_PASSWORD_LENGTH
  const isStudent = role === 'aluno'

  function changeRole(next: UserRole) {
    setRole(next)
    setCourseId('')
    setFluxoId('')
    onCourseChange('')
  }

  function changeCourse(id: string) {
    setCourseId(id)
    setFluxoId('')
    if (isStudent) onCourseChange(id)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit({
      role,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
      courseId,
      fluxoId: isStudent ? fluxoId : '',
    })
  }

  const courseOptions = courses.map((course) => ({
    value: course.id,
    label: `${course.nome} (${course.codigo})`,
  }))

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <RoleSwitch value={role} onChange={changeRole} />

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
            {isPasswordValid && '✓ '}
            mínimo {MIN_PASSWORD_LENGTH} caracteres
          </span>
        }
      />

      <SelectField
        label="Curso"
        placeholder={coursesStatus.loading ? 'Carregando cursos...' : 'Selecione o curso'}
        options={courseOptions}
        value={courseId}
        onChange={(e) => changeCourse(e.target.value)}
        required
      />
      {coursesStatus.error && <FormError message={coursesStatus.error} />}
      {!coursesStatus.loading && !coursesStatus.error && courses.length === 0 && (
        <p className="text-xs text-slate-500">
          Nenhum curso cadastrado ainda. Peça à administração da instituição para cadastrar o curso.
        </p>
      )}

      {isStudent && (
        <>
          <SelectField
            label="Fluxo curricular"
            placeholder={
              !courseId ? 'Escolha o curso primeiro' : fluxosStatus.loading ? 'Carregando fluxos...' : 'Selecione o fluxo'
            }
            options={fluxos.map((f) => ({ value: f.id, label: f.nome }))}
            value={fluxoId}
            onChange={(e) => setFluxoId(e.target.value)}
            disabled={!courseId || fluxosStatus.loading}
            required
          />
          {courseId && fluxosStatus.error && <FormError message={fluxosStatus.error} />}
          {courseId && !fluxosStatus.loading && !fluxosStatus.error && fluxos.length === 0 && (
            <p className="text-xs text-amber-700">
              Este curso ainda não possui nenhum fluxo curricular publicado. Peça ao coordenador do curso para publicar um fluxo antes de se cadastrar.
            </p>
          )}
        </>
      )}

      <FormError message={error} />

      <Button type="submit" disabled={isSubmitting} icon={<ArrowRight size={18} />}>
        {isSubmitting ? 'Criando...' : 'Criar'}
      </Button>
    </form>
  )
}

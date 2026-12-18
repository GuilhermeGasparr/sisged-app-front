import { Briefcase, GraduationCap } from 'lucide-react'
import type { ReactNode } from 'react'
import type { UserRole } from '../../types/auth'

const OPTIONS: { value: UserRole; label: string; icon: ReactNode }[] = [
  { value: 'aluno', label: 'Estudante', icon: <GraduationCap size={16} /> },
  { value: 'coordenador', label: 'Coordenador', icon: <Briefcase size={16} /> },
]

type RoleSwitchProps = {
  value: UserRole
  onChange: (role: UserRole) => void
}

export function RoleSwitch({ value, onChange }: RoleSwitchProps) {
  return (
    <div className="space-y-2">
      <span id="role-label" className="block text-sm font-semibold text-slate-900">
        Seu perfil
      </span>

      <div
        role="radiogroup"
        aria-labelledby="role-label"
        className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
      >
        {OPTIONS.map((option) => {
          const active = option.value === value

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={`flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition ${
                active
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {option.icon}
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

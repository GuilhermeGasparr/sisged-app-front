import type { StatusDisciplina } from '../../types/progresso'

export const STATUS_OPTIONS: { value: StatusDisciplina; label: string; activeClass: string }[] = [
  { value: 'PENDENTE', label: 'Pendente', activeClass: 'bg-slate-700 text-white' },
  { value: 'CURSANDO', label: 'Cursando', activeClass: 'bg-blue-600 text-white' },
  { value: 'CONCLUIDA', label: 'Concluída', activeClass: 'bg-emerald-600 text-white' },
]

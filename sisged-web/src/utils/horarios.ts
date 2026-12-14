import type { NovoHorario, PeriodoMatricula, Turno } from '../types/matricula'

export const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'] as const
export const SLOTS = ['A', 'B', 'C', 'D', 'E', 'F'] as const

export const TURNOS: { value: Turno; label: string }[] = [
  { value: 'MANHA', label: 'Manhã' },
  { value: 'TARDE', label: 'Tarde' },
  { value: 'NOITE', label: 'Noite' },
]

/** Pares de slots exibidos na grade semanal: AB, CD, EF. */
export const PARES_DE_SLOTS = [
  { label: 'AB', inicio: 0, fim: 1 },
  { label: 'CD', inicio: 2, fim: 3 },
  { label: 'EF', inicio: 4, fim: 5 },
] as const

export const turnoLabel = (turno: Turno) => TURNOS.find((t) => t.value === turno)?.label ?? turno

export function rotuloHorario(h: NovoHorario): string {
  const slots = h.slot_inicio === h.slot_fim ? SLOTS[h.slot_inicio] : `${SLOTS[h.slot_inicio]}–${SLOTS[h.slot_fim]}`
  return `${DIAS[h.dia_semana]} · ${turnoLabel(h.turno)} · ${slots}`
}

export function horariosConflitam(a: NovoHorario[], b: NovoHorario[]): boolean {
  return a.some((x) =>
    b.some(
      (y) =>
        x.dia_semana === y.dia_semana &&
        x.turno === y.turno &&
        x.slot_inicio <= y.slot_fim &&
        y.slot_inicio <= x.slot_fim,
    ),
  )
}

/** "2027-02-10" -> "10/02/2027" (sem passar por Date, evitando deslocamento de fuso). */
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

function hojeISO(): string {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

/** Mesma regra do backend: iniciado e dentro da janela de datas. */
export function periodoEstaAberto(p: PeriodoMatricula): boolean {
  const hoje = hojeISO()
  return p.iniciado && p.data_inicio <= hoje && hoje <= p.data_fim
}

export type EstadoPeriodo = 'ABERTO' | 'FORA_DO_PRAZO' | 'NAO_INICIADO'

export function estadoDoPeriodo(p: PeriodoMatricula): EstadoPeriodo {
  if (!p.iniciado) return 'NAO_INICIADO'
  return periodoEstaAberto(p) ? 'ABERTO' : 'FORA_DO_PRAZO'
}

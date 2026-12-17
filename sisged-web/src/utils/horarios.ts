import type { EstadoPeriodo, NovoHorario, PeriodoMatricula, Turno } from '../types/matricula'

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

/** Verifica se dois conjuntos de horários realmente se sobrepõem dentro de uma célula (dia, turno, [inicio..fim]). */
export function horariosConflitamNaCelula(
  a: NovoHorario[],
  b: NovoHorario[],
  dia: number,
  turno: Turno,
  inicio: number,
  fim: number,
): boolean {
  const recortar = (lista: NovoHorario[]) =>
    lista
      .filter((h) => h.dia_semana === dia && h.turno === turno && h.slot_inicio <= fim && inicio <= h.slot_fim)
      .map((h) => ({
        ...h,
        slot_inicio: Math.max(h.slot_inicio, inicio),
        slot_fim: Math.min(h.slot_fim, fim),
      }))

  return horariosConflitam(recortar(a), recortar(b))
}

/** Rótulo curto de sub-slot quando uma disciplina ocupa apenas metade do par AB/CD/EF. */
export function subSlotNaCelula(
  horarios: NovoHorario[],
  dia: number,
  turno: Turno,
  inicio: number,
  fim: number,
): string | null {
  const correspondentes = horarios.filter(
    (h) => h.dia_semana === dia && h.turno === turno && h.slot_inicio <= fim && inicio <= h.slot_fim,
  )
  if (correspondentes.length === 0) return null
  const cobreInicio = correspondentes.some((h) => h.slot_inicio <= inicio && h.slot_fim >= inicio)
  const cobreFim = correspondentes.some((h) => h.slot_inicio <= fim && h.slot_fim >= fim)
  if (cobreInicio && cobreFim) return null
  return cobreInicio ? SLOTS[inicio] : SLOTS[fim]
}

/** "2027-02-10" -> "10/02/2027" (sem passar por Date, evitando deslocamento de fuso). */
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

export type { EstadoPeriodo } from '../types/matricula'

<<<<<<< HEAD
/** Mesma regra do backend: iniciado, não finalizado e dentro da janela de datas. */
export function periodoEstaAberto(p: PeriodoMatricula): boolean {
  if (p.finalizado_em) return false
  const hoje = hojeISO()
  return p.iniciado && p.data_inicio <= hoje && hoje <= p.data_fim
}

export type EstadoPeriodo = 'ABERTO' | 'FORA_DO_PRAZO' | 'NAO_INICIADO' | 'FINALIZADO'

=======
export function periodoEstaAberto(p: PeriodoMatricula): boolean {
  return estadoDoPeriodo(p) === 'ABERTO'
}

>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
export function estadoDoPeriodo(p: PeriodoMatricula): EstadoPeriodo {
  if (p.finalizado_em) return 'FINALIZADO'
  if (!p.iniciado) return 'NAO_INICIADO'
  if (p.estado) return p.estado
  // Compatibilidade com respostas anteriores à inclusão do estado calculado pela API.
  const hoje = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Fortaleza' }).format(new Date())
  if (hoje < p.data_inicio) return 'AGENDADO'
  return hoje <= p.data_fim ? 'ABERTO' : 'FORA_DO_PRAZO'
}

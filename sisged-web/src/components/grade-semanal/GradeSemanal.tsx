import {
  DIAS,
  PARES_DE_SLOTS,
  TURNOS,
  horariosConflitamNaCelula,
  subSlotNaCelula,
} from '../../utils/horarios'
import type { NovoHorario, Turno } from '../../types/matricula'
import { BlocoHorario } from './BlocoHorario'

export type BlocoDaGrade = {
  id: string
  titulo: string
  horarios: NovoHorario[]
}

/**
 * Grade Manhã/Tarde/Noite × AB/CD/EF × Seg–Sex.
 * Só marca conflito em vermelho quando há sobreposição real de slots (ex.: A com A/AB).
 * Se uma disciplina ocupa apenas A e outra apenas B na célula AB, ambas aparecem sem erro.
 */
export function GradeSemanal({ blocos }: { blocos: BlocoDaGrade[] }) {
  function blocosDaCelula(dia: number, turno: Turno, inicio: number, fim: number) {
    const presentes = blocos
      .map((bloco, indice) => ({ bloco, indice }))
      .filter(({ bloco }) =>
        bloco.horarios.some(
          (h) => h.dia_semana === dia && h.turno === turno && h.slot_inicio <= fim && inicio <= h.slot_fim,
        ),
      )

    return presentes.map(({ bloco, indice }) => {
      const conflito = presentes.some(
        (outro) =>
          outro.bloco.id !== bloco.id &&
          horariosConflitamNaCelula(bloco.horarios, outro.bloco.horarios, dia, turno, inicio, fim),
      )
      const subSlot = subSlotNaCelula(bloco.horarios, dia, turno, inicio, fim)
      return { bloco, indice, conflito, subSlot }
    })
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-separate border-spacing-1 text-xs">
        <thead>
          <tr>
            <th className="w-20" />
            {DIAS.map((dia) => (
              <th key={dia} className="pb-1 text-center font-semibold text-slate-500">
                {dia}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TURNOS.flatMap((turno) =>
            PARES_DE_SLOTS.map((par) => (
              <tr key={`${turno.value}-${par.label}`}>
                <th className="pr-2 text-right font-medium text-slate-400">
                  {turno.label} {par.label}
                </th>
                {DIAS.map((dia, diaIndex) => {
                  const itens = blocosDaCelula(diaIndex, turno.value, par.inicio, par.fim)
                  return (
                    <td key={dia} className="h-9 rounded bg-slate-50 p-0.5 align-top">
                      <div className="flex gap-0.5">
                        {itens.map(({ bloco, indice, conflito, subSlot }) => (
                          <BlocoHorario
                            key={bloco.id}
                            titulo={subSlot ? `${bloco.titulo} (${subSlot})` : bloco.titulo}
                            cor={indice}
                            conflito={conflito}
                          />
                        ))}
                      </div>
                    </td>
                  )
                })}
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  )
}

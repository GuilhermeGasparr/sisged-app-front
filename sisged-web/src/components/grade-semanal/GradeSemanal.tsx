import { DIAS, PARES_DE_SLOTS, TURNOS } from '../../utils/horarios'
import type { NovoHorario } from '../../types/matricula'
import { BlocoHorario } from './BlocoHorario'

export type BlocoDaGrade = {
  id: string
  titulo: string
  horarios: NovoHorario[]
}

/** Grade Manhã/Tarde/Noite × AB/CD/EF × Seg–Sex. Conflitos aparecem lado a lado, em vermelho. */
export function GradeSemanal({ blocos }: { blocos: BlocoDaGrade[] }) {
  function blocosDaCelula(dia: number, turno: string, inicio: number, fim: number) {
    return blocos
      .map((bloco, indice) => ({ bloco, indice }))
      .filter(({ bloco }) =>
        bloco.horarios.some(
          (h) => h.dia_semana === dia && h.turno === turno && h.slot_inicio <= fim && inicio <= h.slot_fim,
        ),
      )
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
                        {itens.map(({ bloco, indice }) => (
                          <BlocoHorario
                            key={bloco.id}
                            titulo={bloco.titulo}
                            cor={indice}
                            conflito={itens.length > 1}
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

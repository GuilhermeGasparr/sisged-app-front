import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GradeSemanal } from './GradeSemanal'

describe('GradeSemanal', () => {
  it('não marca conflito quando duas disciplinas ocupam sub-slots distintos (A vs B) na mesma célula AB', () => {
    render(
      <GradeSemanal
        blocos={[
          {
            id: '1',
            titulo: 'Cálculo I',
            horarios: [{ dia_semana: 0, turno: 'MANHA', slot_inicio: 0, slot_fim: 0 }],
          },
          {
            id: '2',
            titulo: 'Álgebra',
            horarios: [{ dia_semana: 0, turno: 'MANHA', slot_inicio: 1, slot_fim: 1 }],
          },
        ]}
      />,
    )

    const calc = screen.getByText('Cálculo I (A)')
    const alg = screen.getByText('Álgebra (B)')
    expect(calc.className).not.toContain('bg-red-100')
    expect(alg.className).not.toContain('bg-red-100')
  })

  it('marca conflito em vermelho quando duas disciplinas realmente sobrepõem o mesmo slot', () => {
    render(
      <GradeSemanal
        blocos={[
          {
            id: '1',
            titulo: 'Cálculo I',
            horarios: [{ dia_semana: 0, turno: 'MANHA', slot_inicio: 0, slot_fim: 1 }],
          },
          {
            id: '2',
            titulo: 'Física I',
            horarios: [{ dia_semana: 0, turno: 'MANHA', slot_inicio: 1, slot_fim: 1 }],
          },
        ]}
      />,
    )

    expect(screen.getByText('Cálculo I').className).toContain('bg-red-100')
    expect(screen.getByText('Física I (B)').className).toContain('bg-red-100')
  })
})

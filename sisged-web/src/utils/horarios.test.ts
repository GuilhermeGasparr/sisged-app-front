import { describe, expect, it } from 'vitest'
import type { NovoHorario, PeriodoMatricula } from '../types/matricula'
import {
  estadoDoPeriodo,
  formatarData,
  horariosConflitam,
  horariosConflitamNaCelula,
  rotuloHorario,
  subSlotNaCelula,
} from './horarios'

describe('horarios utils', () => {
  it('formata rótulo de horário corretamente para intervalo e slot único', () => {
    const intervalo: NovoHorario = { dia_semana: 1, turno: 'MANHA', slot_inicio: 0, slot_fim: 1 }
    const unico: NovoHorario = { dia_semana: 3, turno: 'NOITE', slot_inicio: 2, slot_fim: 2 }

    expect(rotuloHorario(intervalo)).toBe('Ter · Manhã · A–B')
    expect(rotuloHorario(unico)).toBe('Qui · Noite · C')
  })

  it('detecta corretamente sobreposição e não-sobreposição dentro do mesmo par AB', () => {
    const slotA: NovoHorario[] = [{ dia_semana: 0, turno: 'MANHA', slot_inicio: 0, slot_fim: 0 }]
    const slotB: NovoHorario[] = [{ dia_semana: 0, turno: 'MANHA', slot_inicio: 1, slot_fim: 1 }]
    const slotAB: NovoHorario[] = [{ dia_semana: 0, turno: 'MANHA', slot_inicio: 0, slot_fim: 1 }]

    expect(horariosConflitam(slotA, slotB)).toBe(false)
    expect(horariosConflitamNaCelula(slotA, slotB, 0, 'MANHA', 0, 1)).toBe(false)
    expect(horariosConflitamNaCelula(slotA, slotAB, 0, 'MANHA', 0, 1)).toBe(true)
    expect(subSlotNaCelula(slotA, 0, 'MANHA', 0, 1)).toBe('A')
    expect(subSlotNaCelula(slotB, 0, 'MANHA', 0, 1)).toBe('B')
    expect(subSlotNaCelula(slotAB, 0, 'MANHA', 0, 1)).toBeNull()
  })

  it('formata datas ISO sem deslocamento de fuso', () => {
    expect(formatarData('2027-02-10')).toBe('10/02/2027')
    expect(formatarData('2026-12-31T23:59:59Z')).toBe('31/12/2026')
  })

  it('classifica corretamente período FINALIZADO mesmo com datas futuras', () => {
    const periodo: PeriodoMatricula = {
      id: 'p1',
      fluxo_id: 'f1',
      criado_por_id: null,
      semestre_letivo: '2027.1',
      data_inicio: '2020-01-01',
      data_fim: '2099-12-31',
      iniciado: false,
      finalizado_em: '2026-12-16T18:00:00Z',
      criado_em: '2026-12-01T00:00:00Z',
    }
    expect(estadoDoPeriodo(periodo)).toBe('FINALIZADO')
  })
})

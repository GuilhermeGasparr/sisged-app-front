import { describe, expect, it } from 'vitest'
import type { FluxoDisciplina } from '../../types/fluxo'
import { pendenciasPublicacao } from './pendenciasPublicacao'

function item(id: string, creditos: number, tipo: FluxoDisciplina['tipo']): FluxoDisciplina {
  return {
    id, fluxo_id: 'fluxo', disciplina_id: id, semestre: 1, tipo,
    disciplina: { id, nome: id, creditos }, pre_requisitos: [], areas: [],
  }
}

const regras = { max_creditos_semestre: 8, creditos_optativas_minimos: 4 }

describe('Avisos de publicação do fluxo', () => {
  it('orienta o preenchimento de uma matriz vazia', () => {
    expect(pendenciasPublicacao({ ...regras, disciplinas: [] })[0]).toMatch(/Adicione/)
  })

  it('exclui do mínimo as obrigatórias e as optativas que não cabem no semestre', () => {
    const disciplinas = [item('A', 6, 'OBRIGATORIA'), item('B', 9, 'OPTATIVA'), item('C', 2, 'OPTATIVA')]
    const avisos = pendenciasPublicacao({ ...regras, disciplinas })
    expect(avisos).toHaveLength(2)
    expect(avisos[0]).toContain('B tem 9 créditos')
    expect(avisos[1]).toContain('somam 2 créditos')
  })

  it('aceita o mínimo exato e permite distribuir o catálogo entre semestres', () => {
    const disciplinas = [item('A', 8, 'OBRIGATORIA'), item('B', 4, 'OPTATIVA')]
    expect(pendenciasPublicacao({ ...regras, disciplinas })).toEqual([])
  })
})

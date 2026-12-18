import { ArrowRight, ChevronRight, GitBranch } from 'lucide-react'
import { Link } from 'react-router-dom'
import { STATUS_OPTIONS } from '../../features/progresso/statusOptions'
import type { StatusDisciplina } from '../../types/progresso'
import { ActionButton } from '../ui/ActionButton'
import { Badge } from '../ui/Badge'
import { Modal } from '../ui/Modal'
import type { DisciplinaGrafoItem } from './grafoUtils'

type Props = {
  item: DisciplinaGrafoItem
  itens: DisciplinaGrafoItem[]
  aluno: boolean
  selecionada: boolean
  ocupado?: boolean
  onFechar: () => void
  onAbrir: (id: string) => void
  onFiltrar: (id: string) => void
  onMudarStatus?: (id: string, status: StatusDisciplina) => void
  onMudarPrioridade?: (id: string, peso: number | null) => void
}

export function DetalhesDisciplina({
  item, itens, aluno, selecionada, ocupado, onFechar, onAbrir, onFiltrar, onMudarStatus, onMudarPrioridade,
}: Props) {
  const anteriores = itens.filter(i => item.pre_requisitos.includes(i.id))
  const seguintes = itens.filter(i => i.pre_requisitos.includes(item.id))
  function relacoes(titulo: string, disciplinas: DisciplinaGrafoItem[]) {
    return (
      <section>
        <h3 className="mb-2 font-semibold text-slate-900">{titulo} ({disciplinas.length})</h3>
        {disciplinas.length === 0 ? <p className="text-xs text-slate-500">Nenhuma disciplina.</p> : (
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {disciplinas.map(d => (
              <li key={d.id}>
                <button type="button" onClick={() => onAbrir(d.id)}
                  className="flex w-full items-center gap-2 p-3 text-left text-xs hover:bg-blue-50">
                  <span className="min-w-0 grow font-semibold break-words text-slate-900">{d.nome}</span>
                  {aluno && <Badge tone={d.progresso === 'CONCLUIDA' ? 'green' : d.progresso ? 'blue' : 'slate'}>
                    {STATUS_OPTIONS.find(o => o.value === (d.progresso ?? 'PENDENTE'))?.label}
                  </Badge>}
                  <ChevronRight className="shrink-0" size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    )
  }

  return (
    <Modal open title={item.nome} onClose={onFechar} size="drawer">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {item.codigo && <Badge tone="blue">{item.codigo}</Badge>}
          <Badge>{item.semestre}º semestre</Badge>
          <Badge>{item.creditos} créditos</Badge>
          <Badge>{item.tipo === 'OPTATIVA' ? 'Optativa' : 'Obrigatória'}</Badge>
          {item.areas.map(area => <Badge key={area.id} tone="blue">{area.nome}</Badge>)}
        </div>
        {aluno && onMudarStatus && (
          <fieldset disabled={ocupado}>
            <legend className="mb-2 font-semibold text-slate-900">Status no histórico</legend>
            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {STATUS_OPTIONS.map(({ value, label, activeClass }) => {
                const ativo = (item.progresso ?? 'PENDENTE') === value
                return (
                  <button key={value} type="button" aria-pressed={ativo}
                    onClick={() => {
                      if (ativo) return
                      onFechar()
                      onMudarStatus(item.id, value)
                    }}
                    className={`grow rounded-md px-2 py-2.5 text-xs font-semibold ${ativo ? activeClass : 'hover:bg-white'}`}>
                    {label}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}
        {relacoes('Pré-requisitos', anteriores)}
        {relacoes('Disciplinas que dependem desta', seguintes)}
        {aluno && onMudarPrioridade && (
          <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-900">
            Prioridade na recomendação
            <select disabled={ocupado} value={item.prioridade ?? ''} className="rounded-lg border border-slate-200 p-2"
              onChange={e => onMudarPrioridade(item.id, e.target.value ? Number(e.target.value) : null)}>
              <option value="">Padrão</option>
              {[1, 2, 3, 4, 5].map(p => <option value={p} key={p}>P{p}</option>)}
            </select>
          </label>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <ActionButton variant={selecionada ? 'primary' : 'secondary'} aria-pressed={selecionada}
            onClick={() => onFiltrar(item.id)}>
            <GitBranch size={15} />{selecionada ? 'Remover do filtro' : 'Filtrar dependências'}
          </ActionButton>
          {aluno && <Link to="/aluno/matricula" className="inline-flex items-center gap-2 font-semibold text-blue-700">Ir para matrícula <ArrowRight size={15} /></Link>}
        </div>
      </div>
    </Modal>
  )
}

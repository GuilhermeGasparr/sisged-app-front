import { useState } from 'react'
import { X } from 'lucide-react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Badge } from '../../../components/ui/Badge'
import { CompactSelect } from '../../../components/ui/CompactSelect'
import { FormError } from '../../../components/ui/FormError'
import { ConfirmModal } from '../../../components/ui/Modal'
import { errorOrNull } from '../../../lib/errors'
import type { Area } from '../../../types/disciplina'
import type { Fluxo, FluxoDisciplina, TipoDisciplina } from '../../../types/fluxo'
import {
  useAdicionarAreaDaDisciplina,
  useAdicionarPreRequisito,
  useAtualizarDisciplina,
  useRemoverAreaDaDisciplina,
  useRemoverDisciplina,
  useRemoverPreRequisito,
} from '../useFluxos'

const TIPOS: { value: TipoDisciplina; label: string }[] = [
  { value: 'OBRIGATORIA', label: 'Obrigatória' },
  { value: 'OPTATIVA', label: 'Optativa' },
]

type Props = {
  fluxo: Fluxo
  item: FluxoDisciplina
  editavel: boolean
  areasDoCurso: Area[]
}

function Chip({ children, onRemove, label }: { children: string; onRemove?: () => void; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
      {children}
      {onRemove && (
        <button type="button" aria-label={label} onClick={onRemove} className="rounded hover:bg-blue-100">
          <X size={12} />
        </button>
      )}
    </span>
  )
}

export function DisciplinaDoFluxoCard({ fluxo, item, editavel, areasDoCurso }: Props) {
  const [confirmarRemocao, setConfirmarRemocao] = useState(false)
  const atualizar = useAtualizarDisciplina()
  const remover = useRemoverDisciplina()
  const addRequisito = useAdicionarPreRequisito()
  const delRequisito = useRemoverPreRequisito()
  const addArea = useAdicionarAreaDaDisciplina()
  const delArea = useRemoverAreaDaDisciplina()

  const mutacoes = [atualizar, remover, addRequisito, delRequisito, addArea, delArea]
  const ocupado = mutacoes.some((m) => m.isPending)
  const erro = errorOrNull(mutacoes.find((m) => m.error)?.error)

  const nome = item.disciplina?.nome ?? 'Disciplina'
  const nomePorId = new Map(fluxo.disciplinas.map((d) => [d.id, d.disciplina?.nome ?? 'Disciplina']))
  const ref = { fluxoId: fluxo.id, fluxoDisciplinaId: item.id }

  const opcoesRequisito = fluxo.disciplinas
    .filter(
      (d) =>
        d.id !== item.id &&
        d.semestre < item.semestre &&
        !item.pre_requisitos.includes(d.id),
    )
    .sort((a, b) =>
      (a.disciplina?.nome ?? 'Disciplina').localeCompare(
        b.disciplina?.nome ?? 'Disciplina',
        'pt-BR',
        { sensitivity: 'base' },
      ),
    )
    .map((d) => ({ value: d.id, label: d.disciplina?.nome ?? 'Disciplina' }))
  const idsAreas = new Set(item.areas.map((a) => a.id))
  const opcoesArea = areasDoCurso.filter((a) => !idsAreas.has(a.id)).map((a) => ({ value: a.id, label: a.nome }))
  const semestres = Array.from({ length: Math.min(30, Math.max(12, item.semestre + 2)) }, (_, i) => ({
    value: String(i + 1),
    label: `${i + 1}º sem.`,
  }))

  return (
    <article className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold leading-snug text-slate-900">{nome}</h3>
        {item.disciplina?.creditos !== undefined && <Badge>{item.disciplina.creditos} créd.</Badge>}
      </div>

      {editavel ? (
        <div className="flex flex-wrap items-center gap-2">
          <CompactSelect
            aria-label={`Semestre de ${nome}`}
            options={semestres}
            value={String(item.semestre)}
            disabled={ocupado}
            onChange={(e) => {
              atualizar.reset()
              atualizar.mutate({ ...ref, dados: { semestre: Number(e.target.value) } })
            }}
          />
          <CompactSelect
            aria-label={`Tipo de ${nome}`}
            options={TIPOS}
            value={item.tipo}
            disabled={ocupado}
            onChange={(e) => {
              atualizar.reset()
              atualizar.mutate({ ...ref, dados: { tipo: e.target.value as TipoDisciplina } })
            }}
          />
          <ActionButton
            variant="danger"
            className="ml-auto"
            disabled={ocupado}
            onClick={() => setConfirmarRemocao(true)}
          >
            Remover
          </ActionButton>
        </div>
      ) : (
        <Badge>{item.tipo === 'OBRIGATORIA' ? 'Obrigatória' : 'Optativa'}</Badge>
      )}

      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-slate-500">Pré-requisitos</p>
        <div className="flex flex-wrap gap-1.5">
          {item.pre_requisitos.length === 0 && <span className="text-xs text-slate-400">Nenhum</span>}
          {item.pre_requisitos.map((id) => (
            <Chip
              key={id}
              label="Remover pré-requisito"
              onRemove={editavel && !ocupado ? () => delRequisito.mutate({ ...ref, requisitoId: id }) : undefined}
            >
              {nomePorId.get(id) ?? 'Disciplina'}
            </Chip>
          ))}
        </div>
        {editavel && (
          <CompactSelect
            aria-label={`Adicionar pré-requisito a ${nome}`}
            className="w-full"
            placeholder="+ Pré-requisito"
            options={opcoesRequisito}
            value=""
            disabled={ocupado || opcoesRequisito.length === 0}
            onChange={(e) => e.target.value && addRequisito.mutate({ ...ref, requisitoId: e.target.value })}
          />
        )}
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-slate-500">Áreas de interesse</p>
        <div className="flex flex-wrap gap-1.5">
          {item.areas.length === 0 && <span className="text-xs text-slate-400">Nenhuma</span>}
          {item.areas.map((area) => (
            <Chip
              key={area.id}
              label="Remover área"
              onRemove={editavel && !ocupado ? () => delArea.mutate({ ...ref, areaId: area.id }) : undefined}
            >
              {area.nome}
            </Chip>
          ))}
        </div>
        {editavel && opcoesArea.length > 0 && (
          <CompactSelect
            aria-label={`Adicionar área a ${nome}`}
            className="w-full"
            placeholder="+ Área"
            options={opcoesArea}
            value=""
            disabled={ocupado}
            onChange={(e) => e.target.value && addArea.mutate({ ...ref, areaId: e.target.value })}
          />
        )}
      </div>

      <FormError message={erro} />

      <ConfirmModal
        open={confirmarRemocao}
        title="Remover disciplina do fluxo"
        message={`Remover "${nome}" deste fluxo curricular?`}
        confirmLabel="Remover"
        variant="danger"
        loading={remover.isPending}
        onConfirm={() =>
          remover.mutate(ref, {
            onSuccess: () => setConfirmarRemocao(false),
            onError: () => setConfirmarRemocao(false),
          })
        }
        onCancel={() => setConfirmarRemocao(false)}
      />
    </article>
  )
}

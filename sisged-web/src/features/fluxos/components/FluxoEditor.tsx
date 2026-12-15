import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Alert } from '../../../components/ui/Alert'
import { Badge } from '../../../components/ui/Badge'
import type { BadgeTone } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { CompactSelect } from '../../../components/ui/CompactSelect'
import { EmptyState } from '../../../components/ui/EmptyState'
import { FormError } from '../../../components/ui/FormError'
import { errorOrNull, getErrorMessage } from '../../../lib/errors'
import type { Fluxo, FluxoDisciplina, StatusFluxo, TipoDisciplina } from '../../../types/fluxo'
import {
  useAdicionarDisciplina,
  useArquivarFluxo,
  useDesarquivarFluxo,
  useDuplicarFluxo,
  useExcluirFluxo,
  useAtualizarFluxo,
  useCatalogoAreas,
  useCatalogoDisciplinas,
  usePublicarFluxo,
} from '../useFluxos'
import { CatalogoDisciplinas } from './CatalogoDisciplinas'
import { DisciplinaDoFluxoCard } from './DisciplinaDoFluxoCard'

export const STATUS_FLUXO: Record<StatusFluxo, { label: string; tone: BadgeTone }> = {
  RASCUNHO: { label: 'Rascunho', tone: 'amber' },
  PUBLICADO: { label: 'Publicado', tone: 'green' },
  ARQUIVADO: { label: 'Arquivado', tone: 'slate' },
}

const SEMESTRES = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: `${i + 1}º semestre` }))
const TIPOS = [
  { value: 'OBRIGATORIA', label: 'Obrigatória' },
  { value: 'OPTATIVA', label: 'Optativa' },
]
const inputClass =
  'h-9 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100'

/** Edita um fluxo. Use `key={fluxo.id}` ao trocar de fluxo, para reiniciar os campos. */
export function FluxoEditor({
  fluxo,
  onDeleted,
  onDuplicated,
}: {
  fluxo: Fluxo
  onDeleted: () => void
  onDuplicated: (id: string) => void
}) {
  const editavel = fluxo.status === 'RASCUNHO'

  const catalogo = useCatalogoDisciplinas(editavel)
  const areas = useCatalogoAreas(editavel)
  const atualizar = useAtualizarFluxo()
  const publicar = usePublicarFluxo()
  const arquivar = useArquivarFluxo()
  const desarquivar = useDesarquivarFluxo()
  const duplicar = useDuplicarFluxo()
  const excluir = useExcluirFluxo()
  const adicionar = useAdicionarDisciplina()

  const [nome, setNome] = useState(fluxo.nome)
  const [maxCreditos, setMaxCreditos] = useState(String(fluxo.max_creditos_semestre))
  const [disciplinaId, setDisciplinaId] = useState('')
  const [semestre, setSemestre] = useState('1')
  const [tipo, setTipo] = useState<TipoDisciplina>('OBRIGATORIA')
  const [gerenciando, setGerenciando] = useState(false)
  const [mostrarDuplicacao, setMostrarDuplicacao] = useState(false)
  const [novoNome, setNovoNome] = useState(`${fluxo.nome} - cópia`)
  const [novoIngresso, setNovoIngresso] = useState('')

  const status = STATUS_FLUXO[fluxo.status]
  const semestres = useMemo(() => {
    const grupos = new Map<number, FluxoDisciplina[]>()
    for (const d of fluxo.disciplinas) grupos.set(d.semestre, [...(grupos.get(d.semestre) ?? []), d])
    return [...grupos.entries()].sort(([a], [b]) => a - b)
  }, [fluxo.disciplinas])

  const noFluxo = new Set(fluxo.disciplinas.map((d) => d.disciplina_id))
  const disponiveis = (catalogo.data ?? []).filter((d) => !noFluxo.has(d.id))

  // Ignora a seleção se a disciplina tiver sido excluída do catálogo.
  const selecionada = disponiveis.some((d) => d.id === disciplinaId) ? disciplinaId : ''
  const catalogoVazio = catalogo.data?.length === 0

  function salvarDados(event: FormEvent) {
    event.preventDefault()
    atualizar.mutate({ id: fluxo.id, dados: { nome: nome.trim(), max_creditos_semestre: Number(maxCreditos) } })
  }

  function adicionarDisciplina(event: FormEvent) {
    event.preventDefault()
    adicionar.mutate(
      { fluxoId: fluxo.id, dados: { disciplina_id: selecionada, semestre: Number(semestre), tipo } },
      { onSuccess: () => setDisciplinaId('') },
    )
  }

  function publicarFluxo() {
    if (window.confirm('Publicar o fluxo? Depois disso ele não poderá mais ser editado.')) publicar.mutate(fluxo.id)
  }

  function arquivarFluxo() {
    if (window.confirm('Arquivar este fluxo?')) arquivar.mutate(fluxo.id)
  }

  function desarquivarFluxo() {
    if (window.confirm('Desarquivar este fluxo e devolvê-lo aos rascunhos para edição?')) {
      desarquivar.mutate(fluxo.id)
    }
  }

  function excluirFluxo() {
    if (window.confirm(`Excluir definitivamente o rascunho "${fluxo.nome}"? Esta ação não pode ser desfeita.`)) {
      excluir.mutate(fluxo.id, { onSuccess: onDeleted })
    }
  }

  function duplicarFluxo(event: FormEvent) {
    event.preventDefault()
    duplicar.mutate(
      { id: fluxo.id, nome: novoNome.trim(), ingresso: novoIngresso.trim() },
      { onSuccess: (copia) => onDuplicated(copia.id) },
    )
  }

  const ocupado = publicar.isPending || arquivar.isPending || desarquivar.isPending || excluir.isPending || duplicar.isPending
  const erroStatus = errorOrNull(publicar.error ?? arquivar.error ?? desarquivar.error ?? excluir.error ?? duplicar.error)

  return (
    <div className="space-y-6">
      <Card
        title={
          <span className="flex flex-wrap items-center gap-3">
            {fluxo.nome}
            <Badge tone={status.tone}>{status.label}</Badge>
          </span>
        }
        actions={
          <div className="flex gap-2">
            <ActionButton variant="secondary" onClick={() => setMostrarDuplicacao((v) => !v)} disabled={ocupado}>
              {mostrarDuplicacao ? 'Cancelar cópia' : 'Duplicar fluxo'}
            </ActionButton>
            {editavel && (
              <>
                <ActionButton variant="danger" onClick={excluirFluxo} disabled={ocupado}>
                  {excluir.isPending ? 'Excluindo...' : 'Excluir rascunho'}
                </ActionButton>
                <ActionButton onClick={publicarFluxo} disabled={ocupado}>
                  {publicar.isPending ? 'Publicando...' : 'Publicar'}
                </ActionButton>
              </>
            )}
            {fluxo.status === 'ARQUIVADO' ? (
              <ActionButton onClick={desarquivarFluxo} disabled={ocupado}>
                {desarquivar.isPending ? 'Desarquivando...' : 'Desarquivar'}
              </ActionButton>
            ) : (
              <ActionButton variant="danger" onClick={arquivarFluxo} disabled={ocupado}>
                {arquivar.isPending ? 'Arquivando...' : 'Arquivar'}
              </ActionButton>
            )}
          </div>
        }
      >
        {!editavel && (
          <Alert tone="info">
            Fluxos publicados ou arquivados são preservados. Para criar uma nova versão, duplique este fluxo e edite a cópia em rascunho.
          </Alert>
        )}
        {mostrarDuplicacao && (
          <form onSubmit={duplicarFluxo} className="mt-4 flex flex-wrap items-end gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-3">
            <label className="space-y-1 text-xs font-semibold text-slate-600">
              Nome da nova versão
              <input className={`${inputClass} block w-64 bg-white`} minLength={3} maxLength={150} value={novoNome} onChange={(e) => setNovoNome(e.target.value)} required />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-600">
              Ingresso
              <input className={`${inputClass} block w-28 bg-white`} placeholder="2027.1" pattern="\d{4}\.[12]" title="Use o formato AAAA.1 ou AAAA.2" value={novoIngresso} onChange={(e) => setNovoIngresso(e.target.value)} required />
            </label>
            <ActionButton type="submit" disabled={duplicar.isPending}>{duplicar.isPending ? 'Copiando...' : 'Criar cópia'}</ActionButton>
            <FormError message={errorOrNull(duplicar.error)} />
            <p className="w-full text-xs text-slate-500">A cópia será criada como rascunho, mantendo disciplinas, semestres, pré-requisitos e áreas de interesse.</p>
          </form>
        )}
        {fluxo.status === 'PUBLICADO' && (
          <p className="mt-3 text-sm text-slate-500">
            Este fluxo já pode ser usado para períodos de matrícula (menu "Modo matrícula").
          </p>
        )}

        {editavel && (
          <form onSubmit={salvarDados} className="flex flex-wrap items-end gap-3">
            <label className="space-y-1 text-xs font-semibold text-slate-600">
              Nome
              <input
                className={`${inputClass} block w-64`}
                minLength={3}
                maxLength={150}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-600">
              Máx. créditos/semestre
              <input
                type="number"
                min={1}
                max={100}
                className={`${inputClass} block w-28`}
                value={maxCreditos}
                onChange={(e) => setMaxCreditos(e.target.value)}
                required
              />
            </label>
            <ActionButton type="submit" variant="secondary" disabled={atualizar.isPending}>
              {atualizar.isPending ? 'Salvando...' : 'Salvar dados'}
            </ActionButton>
          </form>
        )}
        <div className="mt-3">
          <FormError message={erroStatus ?? errorOrNull(atualizar.error)} />
        </div>
      </Card>

      {editavel && (
        <Card
          title="Adicionar disciplina"
          actions={
            catalogo.data &&
            !catalogoVazio && (
              <ActionButton variant="secondary" aria-expanded={gerenciando} onClick={() => setGerenciando(!gerenciando)}>
                {gerenciando ? 'Fechar catálogo' : 'Criar ou editar disciplinas'}
              </ActionButton>
            )
          }
        >
          {catalogo.error && <Alert tone="error">{getErrorMessage(catalogo.error)}</Alert>}
          {catalogo.data?.length === 0 && (
            <EmptyState>O catálogo de disciplinas do curso está vazio. Crie a primeira disciplina abaixo.</EmptyState>
          )}
          {catalogo.data && catalogo.data.length > 0 && (
            <form onSubmit={adicionarDisciplina} className="flex flex-wrap items-center gap-2">
              <CompactSelect
                aria-label="Disciplina do catálogo"
                className="min-w-0 flex-1"
                placeholder={disponiveis.length ? 'Selecione a disciplina...' : 'Todas já estão no fluxo'}
                options={disponiveis.map((d) => ({
                  value: d.id,
                  label: `${d.codigo} - ${d.nome} (${d.creditos ?? '?'} créd.)`,
                }))}
                value={selecionada}
                onChange={(e) => setDisciplinaId(e.target.value)}
              />
              <CompactSelect
                aria-label="Semestre"
                options={SEMESTRES}
                value={semestre}
                onChange={(e) => setSemestre(e.target.value)}
              />
              <CompactSelect
                aria-label="Tipo"
                options={TIPOS}
                value={tipo}
                onChange={(e) => setTipo(e.target.value as TipoDisciplina)}
              />
              <ActionButton type="submit" disabled={!selecionada || adicionar.isPending}>
                {adicionar.isPending ? 'Adicionando...' : 'Adicionar'}
              </ActionButton>
            </form>
          )}
          <div className="mt-3">
            <FormError message={errorOrNull(adicionar.error)} />
          </div>
          {catalogo.data && (gerenciando || catalogoVazio) && (
            <CatalogoDisciplinas
              disciplinas={catalogo.data}
              onCriada={(id) => {
                setDisciplinaId(id)
                setGerenciando(true)
              }}
            />
          )}
        </Card>
      )}

      {fluxo.disciplinas.length === 0 ? (
        <EmptyState>Este fluxo ainda não possui disciplinas.</EmptyState>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-4">
            {semestres.map(([numero, itens]) => {
              const creditos = itens.reduce((soma, d) => soma + (d.disciplina?.creditos ?? 0), 0)
              return (
                <div key={numero} className="w-80 shrink-0 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{numero}º semestre</h2>
                    <Badge tone={creditos > fluxo.max_creditos_semestre ? 'red' : 'slate'}>
                      {creditos} / {fluxo.max_creditos_semestre} créd.
                    </Badge>
                  </div>
                  {itens.map((item) => (
                    <DisciplinaDoFluxoCard
                      key={item.id}
                      fluxo={fluxo}
                      item={item}
                      editavel={editavel}
                      areasDoCurso={areas.data ?? []}
                    />
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

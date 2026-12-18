import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Columns3, Network } from 'lucide-react'
import { Fluxograma } from '../../../components/fluxograma/Fluxograma'
import { adaptarFluxoParaGrafo } from '../../../components/fluxograma/grafoUtils'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Alert } from '../../../components/ui/Alert'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { CompactSelect } from '../../../components/ui/CompactSelect'
import { EmptyState } from '../../../components/ui/EmptyState'
import { FormError } from '../../../components/ui/FormError'
import { ConfirmModal } from '../../../components/ui/Modal'
import { useToast } from '../../../components/ui/useToast'
import { errorOrNull, getErrorMessage } from '../../../lib/errors'
import type { Fluxo, FluxoDisciplina, TipoDisciplina } from '../../../types/fluxo'
import { STATUS_FLUXO } from '../fluxoConstants'
import { pendenciasPublicacao } from '../pendenciasPublicacao'
import {
  useAdicionarDisciplina,
  useArquivarFluxo,
  useAtualizarFluxo,
  useCatalogoAreas,
  useCatalogoDisciplinas,
  useDesarquivarFluxo,
  useDuplicarFluxo,
  useExcluirFluxo,
  usePublicarFluxo,
} from '../useFluxos'
import { CatalogoAreas } from './CatalogoAreas'
import { CatalogoDisciplinas } from './CatalogoDisciplinas'
import { DisciplinaDoFluxoCard } from './DisciplinaDoFluxoCard'

const TIPOS = [
  { value: 'OBRIGATORIA', label: 'Obrigatória' },
  { value: 'OPTATIVA', label: 'Optativa' },
]
const inputClass =
  'h-9 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100'

type ConfirmAction = 'publicar' | 'arquivar' | 'desarquivar' | 'excluir' | null

/** Edita um fluxo. Use `key={fluxo.id}` ao trocar de fluxo, para reiniciar os campos. */
export function FluxoEditor({
  fluxo,
  onDeleted,
  onDuplicated,
  onTipoAlterado,
}: {
  fluxo: Fluxo
  onDeleted: () => void
  onDuplicated: (id: string) => void
  onTipoAlterado?: (id: string, modelo: boolean) => void
}) {
  const editavel = fluxo.status === 'RASCUNHO'
  const toast = useToast()

  const catalogo = useCatalogoDisciplinas(editavel)
  const areas = useCatalogoAreas(true)
  const atualizar = useAtualizarFluxo()
  const publicar = usePublicarFluxo()
  const arquivar = useArquivarFluxo()
  const desarquivar = useDesarquivarFluxo()
  const duplicar = useDuplicarFluxo()
  const excluir = useExcluirFluxo()
  const adicionar = useAdicionarDisciplina()

  const [nome, setNome] = useState(fluxo.nome)
  const [ingresso, setIngresso] = useState(fluxo.ingresso)
  const [maxCreditos, setMaxCreditos] = useState(String(fluxo.max_creditos_semestre))
  const [minOptativas, setMinOptativas] = useState(String(fluxo.creditos_optativas_minimos ?? 0))
  const [ehModeloBase, setEhModeloBase] = useState(fluxo.eh_modelo_base)
  const [disciplinaId, setDisciplinaId] = useState('')
  const [semestre, setSemestre] = useState('1')
  const [tipo, setTipo] = useState<TipoDisciplina>('OBRIGATORIA')
  const [gerenciando, setGerenciando] = useState(false)
  const [gerenciandoAreas, setGerenciandoAreas] = useState(false)
  const [mostrarDuplicacao, setMostrarDuplicacao] = useState(false)
  const [novoNome, setNovoNome] = useState(`${fluxo.nome} - cópia`)
  const [novoIngresso, setNovoIngresso] = useState('')
  const [confirmacao, setConfirmacao] = useState<ConfirmAction>(null)
  const [modoVisao, setModoVisao] = useState<'lista' | 'grafo'>('lista')

  const itensGrafo = useMemo(() => adaptarFluxoParaGrafo(fluxo.disciplinas), [fluxo.disciplinas])
  const areasDoFluxo = useMemo(() => {
    const mapa = new Map<string, { id: string; curso_id: string; nome: string }>()
    for (const a of areas.data ?? []) mapa.set(a.id, a)
    for (const d of fluxo.disciplinas) {
      for (const a of d.areas) mapa.set(a.id, a)
    }
    return [...mapa.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  }, [areas.data, fluxo.disciplinas])

  const status = STATUS_FLUXO[fluxo.status]
  const semestres = useMemo(() => {
    const grupos = new Map<number, FluxoDisciplina[]>()
    for (const d of fluxo.disciplinas) grupos.set(d.semestre, [...(grupos.get(d.semestre) ?? []), d])
    return [...grupos.entries()].sort(([a], [b]) => a - b)
  }, [fluxo.disciplinas])

  const totalSemestresSelect = useMemo(() => {
    const maior = fluxo.disciplinas.reduce((max, d) => Math.max(max, d.semestre), 10)
    return Math.min(30, Math.max(12, maior + 2))
  }, [fluxo.disciplinas])

  const opcoesSemestre = useMemo(
    () => Array.from({ length: totalSemestresSelect }, (_, i) => ({ value: String(i + 1), label: `${i + 1}º semestre` })),
    [totalSemestresSelect],
  )

  const noFluxo = new Set(fluxo.disciplinas.map((d) => d.disciplina_id))
  const disponiveis = (catalogo.data ?? []).filter((d) => !noFluxo.has(d.id))

  const selecionada = disponiveis.some((d) => d.id === disciplinaId) ? disciplinaId : ''
  const catalogoVazio = catalogo.data?.length === 0

  function limparErros() {
    atualizar.reset()
    publicar.reset()
    arquivar.reset()
    desarquivar.reset()
    duplicar.reset()
    excluir.reset()
    adicionar.reset()
  }

  function salvarDados(event: FormEvent) {
    event.preventDefault()
    limparErros()
    atualizar.mutate(
      {
        id: fluxo.id,
        dados: {
          nome: nome.trim(),
          ingresso: ingresso.trim(),
          max_creditos_semestre: Number(maxCreditos),
          creditos_optativas_minimos: Number(minOptativas),
          eh_modelo_base: ehModeloBase,
        },
      },
      {
        onSuccess: (salvo) => {
          toast.success('Dados da matriz atualizados.')
          if (salvo.eh_modelo_base !== fluxo.eh_modelo_base) onTipoAlterado?.(salvo.id, salvo.eh_modelo_base)
        },
      },
    )
  }

  function adicionarDisciplina(event: FormEvent) {
    event.preventDefault()
    limparErros()
    adicionar.mutate(
      { fluxoId: fluxo.id, dados: { disciplina_id: selecionada, semestre: Number(semestre), tipo } },
      {
        onSuccess: () => {
          setDisciplinaId('')
          toast.success('Disciplina adicionada ao fluxo.')
        },
      },
    )
  }

  function executarConfirmacao() {
    limparErros()
    if (confirmacao === 'publicar') {
      if (bloquearPublicacao) {
        setConfirmacao(null)
        return
      }
      publicar.mutate(fluxo.id, {
        onSuccess: () => {
          setConfirmacao(null)
          toast.success(fluxo.eh_modelo_base ? 'Modelo base publicado e compartilhado.' : 'Fluxo publicado com sucesso.')
        },
        onError: () => setConfirmacao(null),
      })
    } else if (confirmacao === 'arquivar') {
      arquivar.mutate(fluxo.id, {
        onSuccess: () => {
          setConfirmacao(null)
          toast.info('Fluxo arquivado.')
        },
        onError: () => setConfirmacao(null),
      })
    } else if (confirmacao === 'desarquivar') {
      desarquivar.mutate(fluxo.id, {
        onSuccess: (atualizado) => {
          setConfirmacao(null)
          toast.success(
            atualizado.status === 'PUBLICADO'
              ? 'Fluxo restaurado como Publicado para preservar o histórico vinculado.'
              : 'Fluxo restaurado como Rascunho para edição.',
          )
        },
        onError: () => setConfirmacao(null),
      })
    } else if (confirmacao === 'excluir') {
      excluir.mutate(fluxo.id, {
        onSuccess: () => {
          setConfirmacao(null)
          toast.success(`Rascunho "${fluxo.nome}" excluído.`)
          onDeleted()
        },
        onError: () => setConfirmacao(null),
      })
    }
  }

  function duplicarFluxo(event: FormEvent) {
    event.preventDefault()
    duplicar.mutate(
      { id: fluxo.id, nome: novoNome.trim(), ingresso: novoIngresso.trim() },
      {
        onSuccess: (copia) => {
          toast.success(`Cópia "${copia.nome}" criada em rascunho.`)
          onDuplicated(copia.id)
        },
      },
    )
  }

  const ocupado = publicar.isPending || arquivar.isPending || desarquivar.isPending || excluir.isPending || duplicar.isPending
  const erroStatus = errorOrNull(publicar.error ?? arquivar.error ?? desarquivar.error ?? excluir.error ?? duplicar.error)

  const dadosAlterados =
    nome.trim() !== fluxo.nome ||
    ingresso.trim() !== fluxo.ingresso ||
    Number(maxCreditos) !== fluxo.max_creditos_semestre ||
    minOptativas === '' ||
    Number(minOptativas) !== (fluxo.creditos_optativas_minimos ?? 0) ||
    ehModeloBase !== fluxo.eh_modelo_base
  const pendencias = editavel ? pendenciasPublicacao(fluxo) : []
  const bloquearPublicacao = ocupado || atualizar.isPending || adicionar.isPending || dadosAlterados || pendencias.length > 0

  const modalConfig = {
    publicar: {
      title: fluxo.eh_modelo_base ? 'Publicar modelo base' : 'Publicar fluxo curricular',
      message: fluxo.eh_modelo_base
        ? 'Outras coordenações poderão copiar este modelo. Ele ficará bloqueado para edição e não será oferecido aos alunos.'
        : 'Publicar o fluxo? Depois de publicado ele ficará disponível aos alunos e não poderá mais ser editado diretamente.',
      confirmLabel: 'Publicar',
      variant: 'primary' as const,
    },
    arquivar: {
      title: 'Arquivar fluxo curricular',
      message: fluxo.eh_modelo_base
        ? 'Arquivar este modelo? Ele deixará de aparecer entre os modelos disponíveis para outras coordenações.'
        : `Arquivar o fluxo "${fluxo.nome}"? Ele deixará de aparecer para novos cadastros de alunos.`,
      confirmLabel: 'Arquivar',
      variant: 'danger' as const,
    },
    desarquivar: {
      title: 'Desarquivar fluxo curricular',
      message:
        'Restaurar este fluxo? Se já houver alunos ou períodos vinculados, ele voltará como Publicado para preservar o histórico; caso contrário, voltará como Rascunho.',
      confirmLabel: 'Desarquivar',
      variant: 'primary' as const,
    },
    excluir: {
      title: 'Excluir rascunho',
      message: `Excluir definitivamente o rascunho "${fluxo.nome}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir rascunho',
      variant: 'danger' as const,
    },
  }

  const ativoModal = confirmacao ? modalConfig[confirmacao] : null

  return (
    <div className="space-y-6">
      <Card
        title={
          <span className="flex flex-wrap items-center gap-3">
            {fluxo.nome}
            <Badge tone={status.tone}>{status.label}</Badge>
            <Badge>{fluxo.ingresso}</Badge>
            {fluxo.eh_modelo_base && <Badge tone="amber">Modelo Base</Badge>}
          </span>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {(!fluxo.eh_modelo_base || fluxo.status === 'ARQUIVADO') && <ActionButton variant="secondary" onClick={() => setMostrarDuplicacao((v) => !v)} disabled={ocupado}>
              {mostrarDuplicacao ? 'Cancelar cópia' : 'Duplicar fluxo'}
            </ActionButton>}
            {editavel && (
              <>
                <ActionButton variant="danger" onClick={() => setConfirmacao('excluir')} disabled={ocupado}>
                  {excluir.isPending ? 'Excluindo...' : 'Excluir rascunho'}
                </ActionButton>
                <ActionButton onClick={() => setConfirmacao('publicar')} disabled={bloquearPublicacao}>
                  {publicar.isPending ? 'Publicando...' : 'Publicar'}
                </ActionButton>
              </>
            )}
            {fluxo.status === 'ARQUIVADO' ? (
              <ActionButton onClick={() => setConfirmacao('desarquivar')} disabled={ocupado}>
                {desarquivar.isPending ? 'Desarquivando...' : 'Desarquivar'}
              </ActionButton>
            ) : (
              <ActionButton variant="danger" onClick={() => setConfirmacao('arquivar')} disabled={ocupado}>
                {arquivar.isPending ? 'Arquivando...' : 'Arquivar'}
              </ActionButton>
            )}
          </div>
        }
      >
        {!editavel && (
          <Alert tone="info">
            {fluxo.eh_modelo_base
              ? fluxo.status === 'PUBLICADO' ? 'Use este modelo para criar um fluxo editável.' : 'Desarquive o modelo para usá-lo novamente.'
              : 'Para criar uma nova versão, duplique este fluxo e edite a cópia em rascunho.'}
          </Alert>
        )}
        {editavel && (dadosAlterados || pendencias.length > 0) && (
          <Alert tone="warning">
            <p className="font-semibold">Antes de publicar</p>
            <ul className="mt-1 list-disc pl-5">
              {dadosAlterados && <li>Salve os dados alterados para atualizar as regras do fluxo.</li>}
              {pendencias.map((texto) => <li key={texto}>{texto}</li>)}
            </ul>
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
            {fluxo.eh_modelo_base
              ? 'Este fluxo está publicado como Modelo Base reutilizável para criação de novas matrizes.'
              : 'Este fluxo já pode ser usado para períodos de matrícula (menu "Modo matrícula").'}
            {' '}Limite: <strong>{fluxo.max_creditos_semestre} créd./sem.</strong>
            {fluxo.creditos_optativas_minimos > 0 && (
              <> · Mín. optativas: <strong>{fluxo.creditos_optativas_minimos} créd.</strong></>
            )}
          </p>
        )}

        {editavel && (
          <form onSubmit={salvarDados} className="mt-2 flex flex-wrap items-end gap-3">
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
              Ingresso
              <input
                className={`${inputClass} block w-28`}
                placeholder="2027.1"
                pattern="\d{4}\.[12]"
                title="Use o formato AAAA.1 ou AAAA.2"
                value={ingresso}
                onChange={(e) => setIngresso(e.target.value)}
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
            <label className="space-y-1 text-xs font-semibold text-slate-600">
              Créd. optativas mín.
              <input
                type="number"
                min={0}
                max={300}
                className={`${inputClass} block w-28`}
                value={minOptativas}
                onChange={(e) => setMinOptativas(e.target.value)}
                required
              />
            </label>
            <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={ehModeloBase}
                onChange={(e) => setEhModeloBase(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Modelo Base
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
            <div className="flex flex-wrap gap-2">
              <ActionButton
                variant="secondary"
                aria-expanded={gerenciandoAreas}
                onClick={() => setGerenciandoAreas((v) => !v)}
              >
                {gerenciandoAreas ? 'Fechar áreas' : 'Gerenciar áreas de interesse'}
              </ActionButton>
              {catalogo.data && !catalogoVazio && (
                <ActionButton variant="secondary" aria-expanded={gerenciando} onClick={() => setGerenciando(!gerenciando)}>
                  {gerenciando ? 'Fechar catálogo' : 'Criar ou editar disciplinas'}
                </ActionButton>
              )}
            </div>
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
                className="min-w-0 grow basis-56"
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
                options={opcoesSemestre}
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
          {gerenciandoAreas && areas.error && <Alert tone="error">{getErrorMessage(areas.error)}</Alert>}
          {gerenciandoAreas && areas.data && <CatalogoAreas areas={areas.data} />}
        </Card>
      )}

      {fluxo.disciplinas.length === 0 ? (
        <EmptyState>Este fluxo ainda não possui disciplinas.</EmptyState>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-600">
              Visualização da matriz ({fluxo.disciplinas.length} {fluxo.disciplinas.length === 1 ? 'disciplina' : 'disciplinas'})
            </p>
            <div
              role="tablist"
              aria-label="Modo de visualização do editor de fluxos"
              className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={modoVisao === 'lista'}
                onClick={() => setModoVisao('lista')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  modoVisao === 'lista'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Columns3 size={14} />
                Edição em lista
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={modoVisao === 'grafo'}
                onClick={() => setModoVisao('grafo')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  modoVisao === 'grafo'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Network size={14} />
                Visualizar grafo
              </button>
            </div>
          </div>

          {modoVisao === 'grafo' ? (
            <Fluxograma
              itens={itensGrafo}
              areas={areasDoFluxo}
              modo="coordenador"
              maxCreditosSemestre={fluxo.max_creditos_semestre}
            />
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
      )}

      <ConfirmModal
        open={Boolean(ativoModal)}
        title={ativoModal?.title ?? ''}
        message={ativoModal?.message ?? ''}
        confirmLabel={ativoModal?.confirmLabel}
        variant={ativoModal?.variant}
        loading={ocupado}
        onConfirm={executarConfirmacao}
        onCancel={() => setConfirmacao(null)}
      />
    </div>
  )
}

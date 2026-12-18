import { useState } from 'react'
import { ArrowLeft, ArrowRight, CopyPlus, GitBranch, Layers, Pencil, Plus, Search, Tags } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { ActionButton } from '../../components/ui/ActionButton'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import { MeuCursoCard } from '../../features/cursos/components/MeuCursoCard'
import { CatalogoAreas } from '../../features/fluxos/components/CatalogoAreas'
import { FluxoEditor } from '../../features/fluxos/components/FluxoEditor'
import { NovoFluxoForm } from '../../features/fluxos/components/NovoFluxoForm'
import { STATUS_FLUXO } from '../../features/fluxos/fluxoConstants'
import { useCatalogoAreas, useFluxos, useModelosBase } from '../../features/fluxos/useFluxos'
import { getErrorMessage } from '../../lib/errors'
import type { Fluxo, ModeloBaseResumo } from '../../types/fluxo'

type Secao = 'fluxos' | 'modelos' | 'areas'
const textos = {
  fluxos: ['Fluxos curriculares', 'Organize as matrizes do curso por semestre de ingresso.'],
  modelos: ['Modelos base', 'Monte uma matriz reutilizável ou use um modelo para criar um novo fluxo.'],
  areas: ['Áreas de interesse', 'Cadastre os temas do curso para orientar as recomendações dos estudantes.'],
}

function AreasDoCurso() {
  const areas = useCatalogoAreas()
  return (
    <Card title={<span className="flex items-center gap-2"><Tags size={19} className="text-blue-600" />Catálogo do curso</span>}>
      {areas.isPending && <Spinner label="Carregando áreas..." />}
      {areas.error && <Alert tone="error">{getErrorMessage(areas.error)}</Alert>}
      {areas.data && <CatalogoAreas areas={areas.data} />}
    </Card>
  )
}

function Biblioteca({ modelos }: { modelos: boolean }) {
  const { perfil } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const fluxos = useFluxos()
  const bases = useModelosBase(modelos)
  const [busca, setBusca] = useState('')
  const [criacao, setCriacao] = useState<'novo' | Fluxo | ModeloBaseResumo | null>(null)
  const caminho = modelos ? '/coordenador/modelos' : '/coordenador'
  const selecionado = fluxos.data?.find(f => f.id === params.get('id') && f.eh_modelo_base === modelos)
  const proprios = (fluxos.data ?? []).filter(f => f.eh_modelo_base === modelos)
  const compartilhados = modelos ? (bases.data ?? []).filter(m => m.curso_id !== perfil?.curso_id && m.status === 'PUBLICADO') : []
  const termo = busca.trim().toLocaleLowerCase('pt-BR')
  const filtrar = (f: Fluxo | ModeloBaseResumo) =>
    [f.nome, f.ingresso, 'curso_nome' in f && f.curso_nome, 'curso_codigo' in f && f.curso_codigo]
      .filter(Boolean).join(' ').toLocaleLowerCase('pt-BR').includes(termo)
  const visiveis = proprios.filter(filtrar)
  const externos = compartilhados.filter(filtrar)
  const acao = modelos ? 'Novo modelo base' : 'Novo fluxo'
  const Icone = modelos ? CopyPlus : GitBranch

  function abrir(id: string, modelo = false) {
    setCriacao(null)
    setBusca('')
    navigate(`/coordenador${modelo ? '/modelos' : ''}?id=${id}`)
    window.scrollTo(0, 0)
  }

  function linha(item: Fluxo | ModeloBaseResumo) {
    const proprio = 'disciplinas' in item
    const n = proprio ? item.disciplinas.length : item.total_disciplinas
    const status = STATUS_FLUXO[item.status]
    return (
      <li key={item.id} className="flex flex-wrap items-center gap-3 py-4 first:pt-1 last:pb-0">
        <span className="hidden size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600 sm:grid">
          <Icone size={20} />
        </span>
        <div className="min-w-0 grow basis-52">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{item.nome}</h3>
            <Badge tone={status.tone}>{status.label}</Badge>
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {!proprio && (item.curso_nome ?? item.curso_codigo ?? 'Modelo compartilhado') + ' · '}
            {item.ingresso} · {n} {n === 1 ? 'disciplina' : 'disciplinas'} · Até {item.max_creditos_semestre} créditos por semestre
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {proprio && (
            <ActionButton variant="secondary" onClick={() => abrir(item.id, modelos)}>
              {item.status === 'RASCUNHO' ? <Pencil size={15} /> : <ArrowRight size={15} />}
              {item.status === 'RASCUNHO' ? 'Editar' : 'Abrir'}
            </ActionButton>
          )}
          {modelos && item.status !== 'ARQUIVADO' && (
            <ActionButton onClick={() => setCriacao(item)}><CopyPlus size={15} />Usar modelo</ActionButton>
          )}
        </div>
      </li>
    )
  }

  return (
    <>
      {fluxos.isPending && <Spinner label="Carregando matrizes..." />}
      {fluxos.error && <Alert tone="error">{getErrorMessage(fluxos.error)}</Alert>}
      {selecionado ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={() => navigate(caminho)} className="flex items-center gap-2 py-2 text-sm font-semibold text-blue-700">
              <ArrowLeft size={16} />Voltar para {modelos ? 'modelos base' : 'fluxos curriculares'}
            </button>
            {modelos && selecionado.status !== 'ARQUIVADO' && <ActionButton onClick={() => setCriacao(selecionado)}><CopyPlus size={16} />Usar modelo</ActionButton>}
          </div>
          <FluxoEditor key={selecionado.id} fluxo={selecionado} onDeleted={() => navigate(caminho, { replace: true })}
            onDuplicated={id => abrir(id)} onTipoAlterado={abrir} />
        </>
      ) : fluxos.data && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 grow basis-56">
              <Search size={16} className="pointer-events-none absolute top-3 left-3 text-slate-400" />
              <input className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-10 text-sm"
                type="search" value={busca} onChange={e => setBusca(e.target.value)} aria-label="Buscar por nome ou semestre"
                placeholder="Buscar por nome ou semestre" />
            </div>
            {!modelos && (
              <ActionButton variant="secondary" onClick={() => navigate('/coordenador/modelos')}>
                <Layers size={16} />Usar modelo base
              </ActionButton>
            )}
            <ActionButton onClick={() => setCriacao('novo')}><Plus size={17} />{acao}</ActionButton>
          </div>
          <Card title={modelos ? 'Modelos do curso' : 'Matrizes do curso'} actions={<Badge tone="blue">{visiveis.length}</Badge>}>
            {visiveis.length ? <ul className="divide-y divide-slate-100">{visiveis.map(linha)}</ul> : (
              <div className="flex flex-col items-center gap-3 border-t border-slate-100 px-3 py-8 text-center">
                <div className="grid size-14 place-items-center rounded-2xl bg-blue-50 text-blue-600"><Icone size={25} /></div>
                <h3 className="font-semibold">{termo ? 'Nenhum resultado no curso' : modelos ? 'Crie o primeiro modelo base' : 'Monte a primeira matriz curricular'}</h3>
                <p className="max-w-lg text-sm leading-6 text-slate-500">
                  {termo ? 'Tente outro nome ou semestre.' : modelos
                    ? 'Um modelo reúne disciplinas, pré-requisitos e áreas. Você pode reutilizá-lo em vários fluxos, sem matricular alunos no modelo.'
                    : 'Comece do zero ou use um modelo base. Você também pode cadastrar as áreas de interesse antes de criar o primeiro fluxo.'}
                </p>
                <ActionButton variant="secondary" onClick={() => termo ? setBusca('') : setCriacao('novo')}>
                  {termo ? 'Limpar busca' : modelos ? 'Criar modelo base' : 'Criar fluxo curricular'}
                </ActionButton>
              </div>
            )}
          </Card>
          {modelos && (
            <Card title="Modelos compartilhados" actions={<Badge>{externos.length}</Badge>}>
              {bases.isPending && <Spinner />}
              {bases.error && <Alert tone="error">{getErrorMessage(bases.error)}</Alert>}
              {bases.data && (externos.length ? <ul className="divide-y divide-slate-100">{externos.map(linha)}</ul> :
                <p className="text-sm text-slate-500">{termo ? 'Nenhum modelo corresponde à busca.' : 'Modelos publicados por outras coordenações aparecerão aqui.'}</p>)}
            </Card>
          )}
          {!modelos && (
            <button type="button" onClick={() => navigate('/coordenador/areas')}
              className="flex w-full items-center gap-4 rounded-xl border border-blue-100 bg-blue-50 p-4 text-left text-blue-800 transition hover:border-blue-300">
              <Tags size={20} className="shrink-0" />
              <span className="grow text-sm"><b className="block">Áreas de interesse</b>Crie áreas e associe cada tema às disciplinas do curso.</span>
              <ArrowRight size={18} className="shrink-0" />
            </button>
          )}
        </>
      )}
      {criacao && <NovoFluxoForm criarModelo={modelos && criacao === 'novo'}
        origem={criacao === 'novo' ? undefined : criacao} onClose={() => setCriacao(null)}
        onCriado={f => abrir(f.id, f.eh_modelo_base)} />}
    </>
  )
}

export default function EditorFluxosPage({ secao = 'fluxos' }: { secao?: Secao }) {
  const { perfil } = useAuth()
  const [titulo, descricao] = textos[secao]
  return (
    <>
      <div>
        <p className="eyebrow mb-2">Gestão curricular</p>
        <h1>{titulo}</h1>
        <p className="mt-1.5 text-sm text-slate-500">{descricao}</p>
      </div>
      <MeuCursoCard />
      {perfil?.aprovado && (secao === 'areas' ? <AreasDoCurso /> : <Biblioteca modelos={secao === 'modelos'} />)}
    </>
  )
}

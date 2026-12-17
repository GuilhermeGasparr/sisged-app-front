import { useState } from 'react'
import { useAuth } from '../../auth/useAuth'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { Spinner } from '../../components/ui/Spinner'
import { MeuCursoCard } from '../../features/cursos/components/MeuCursoCard'
import { FluxoEditor } from '../../features/fluxos/components/FluxoEditor'
import { NovoFluxoForm } from '../../features/fluxos/components/NovoFluxoForm'
import { STATUS_FLUXO } from '../../features/fluxos/fluxoConstants'
import { useFluxos } from '../../features/fluxos/useFluxos'
import { getErrorMessage } from '../../lib/errors'

export default function EditorFluxosPage() {
  const { perfil } = useAuth()
  const aprovado = Boolean(perfil?.aprovado)

  const fluxos = useFluxos(aprovado)
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null)

  const lista = fluxos.data ?? []
  const selecionado = lista.find((f) => f.id === selecionadoId) ?? lista[0] ?? null

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Fluxos curriculares</h1>
        <p className="mt-1 text-slate-500">
          Monte a matriz do curso, defina pré-requisitos e publique para liberar períodos de matrícula.
        </p>
      </div>

      <MeuCursoCard />

      {aprovado && (
        <>
          <NovoFluxoForm onCriado={setSelecionadoId} />

          {fluxos.isPending && <Spinner label="Carregando fluxos..." />}
          {fluxos.error && <Alert tone="error">{getErrorMessage(fluxos.error)}</Alert>}
          {fluxos.data && lista.length === 0 && <EmptyState>Nenhum fluxo criado ainda. Crie o primeiro acima.</EmptyState>}

          {lista.length > 0 && (
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Fluxos do curso">
              {lista.map((fluxo) => {
                const ativo = fluxo.id === selecionado?.id
                const status = STATUS_FLUXO[fluxo.status]
                return (
                  <button
                    key={fluxo.id}
                    type="button"
                    role="tab"
                    aria-selected={ativo}
                    onClick={() => setSelecionadoId(fluxo.id)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      ativo
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                    }`}
                  >
                    {fluxo.nome}
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </button>
                )
              })}
            </div>
          )}

          {selecionado && <FluxoEditor key={selecionado.id} fluxo={selecionado} onDeleted={() => setSelecionadoId(null)} onDuplicated={setSelecionadoId} />}
        </>
      )}
    </>
  )
}

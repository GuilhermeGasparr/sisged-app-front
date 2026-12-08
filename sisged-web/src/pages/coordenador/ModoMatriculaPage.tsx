import { useAuth } from '../../auth/useAuth'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Spinner } from '../../components/ui/Spinner'
import { MeuCursoCard } from '../../features/cursos/components/MeuCursoCard'
import { NovoPeriodoForm } from '../../features/matriculas/components/NovoPeriodoForm'
import { PeriodoCard } from '../../features/matriculas/components/PeriodoCard'
import { usePeriodos } from '../../features/matriculas/useMatriculas'
import { getErrorMessage } from '../../lib/errors'

export default function ModoMatriculaPage() {
  const { perfil } = useAuth()
  const aprovado = Boolean(perfil?.aprovado)
  const periodos = usePeriodos(aprovado)

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Modo matrícula</h1>
        <p className="mt-1 text-slate-500">Crie períodos, ofereça disciplinas e controle o início da matrícula.</p>
      </div>

      <MeuCursoCard />

      {aprovado && (
        <>
          <NovoPeriodoForm />

          {periodos.isPending && <Spinner label="Carregando períodos..." />}
          {periodos.error && <Alert tone="error">{getErrorMessage(periodos.error)}</Alert>}
          {periodos.data?.length === 0 && <EmptyState>Nenhum período criado ainda.</EmptyState>}
          <div className="space-y-4">
            {periodos.data?.map((periodo) => (
              <PeriodoCard key={periodo.id} periodo={periodo} />
            ))}
          </div>
        </>
      )}
    </>
  )
}

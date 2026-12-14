import { useAuth } from '../../../auth/useAuth'
import { Alert } from '../../../components/ui/Alert'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { Spinner } from '../../../components/ui/Spinner'
import { getErrorMessage } from '../../../lib/errors'
import { useMeuCurso } from '../useCursos'

/** Curso do coordenador + aviso enquanto o cadastro não for aprovado. */
export function MeuCursoCard() {
  const { perfil } = useAuth()
  const aprovado = Boolean(perfil?.aprovado)
  const curso = useMeuCurso()

  return (
    <>
      <Card title="Meu curso">
        {curso.isPending && <Spinner />}
        {curso.error && <Alert tone="error">{getErrorMessage(curso.error)}</Alert>}
        {curso.data && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-lg font-semibold text-slate-900">{curso.data.nome}</p>
            <Badge tone="blue">{curso.data.codigo}</Badge>
            <Badge tone={aprovado ? 'green' : 'amber'}>{aprovado ? 'Cadastro aprovado' : 'Aguardando aprovação'}</Badge>
          </div>
        )}
      </Card>
      {!aprovado && (
        <Alert tone="warning">
          Seu cadastro de coordenador ainda não foi aprovado. Assim que for liberado, você poderá gerenciar os
          fluxos e os períodos de matrícula do seu curso.
        </Alert>
      )}
    </>
  )
}

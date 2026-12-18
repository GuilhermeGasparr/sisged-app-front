import { useAuth } from '../../../auth/useAuth'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Alert } from '../../../components/ui/Alert'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { FormError } from '../../../components/ui/FormError'
import { Spinner } from '../../../components/ui/Spinner'
import { useToast } from '../../../components/ui/useToast'
import { errorOrNull, getErrorMessage } from '../../../lib/errors'
import {
  useAprovarCoordenador,
  useCoordenadoresPendentes,
  useRecusarCoordenador,
} from '../../perfil/usePerfil'
import { useMeuCurso } from '../useCursos'

/** Curso do coordenador + aviso enquanto o cadastro não for aprovado + gestão de solicitações de coordenação. */
export function MeuCursoCard() {
  const { perfil } = useAuth()
  const aprovado = Boolean(perfil?.aprovado)
  const curso = useMeuCurso()
  const pendentes = useCoordenadoresPendentes(aprovado)
  const aprovar = useAprovarCoordenador()
  const recusar = useRecusarCoordenador()
  const toast = useToast()

  const ocupado = aprovar.isPending || recusar.isPending

  return (
    <>
      {!aprovado && <Card title="Meu curso">
        {curso.isPending && <Spinner />}
        {curso.error && <Alert tone="error">{getErrorMessage(curso.error)}</Alert>}
        {curso.data && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-lg font-semibold text-slate-900">{curso.data.nome}</p>
            <Badge tone="blue">{curso.data.codigo}</Badge>
            <Badge tone={aprovado ? 'green' : 'amber'}>
              {aprovado ? 'Cadastro aprovado' : 'Aguardando aprovação'}
            </Badge>
          </div>
        )}
      </Card>}
      {pendentes.error && <Alert tone="error">{getErrorMessage(pendentes.error)}</Alert>}

      {!aprovado && (
        <Alert tone="warning">
          Seu cadastro de coordenador ainda não foi aprovado pelo coordenador atual deste curso. Assim que for liberado,
          você poderá gerenciar os fluxos e os períodos de matrícula.
        </Alert>
      )}

      {aprovado && pendentes.data && pendentes.data.length > 0 && (
        <Card title={`Solicitações de coordenação pendentes (${pendentes.data.length})`}>
          <p className="mb-3 text-xs text-slate-500">
            Novos cadastros de coordenador para este curso permanecem bloqueados até que você aprove o acesso.
          </p>
          <ul className="divide-y divide-slate-100">
            {pendentes.data.map((solicitante) => (
              <li key={solicitante.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{solicitante.nome}</p>
                  <p className="text-xs text-slate-500">
                    Solicitado em {new Date(solicitante.criado_em).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <ActionButton
                    disabled={ocupado}
                    onClick={() => {
                      aprovar.reset()
                      recusar.reset()
                      aprovar.mutate(solicitante.id, {
                        onSuccess: () => toast.success(`Coordenador "${solicitante.nome}" aprovado no curso.`),
                      })
                    }}
                  >
                    Aprovar
                  </ActionButton>
                  <ActionButton
                    variant="danger"
                    disabled={ocupado}
                    onClick={() => {
                      aprovar.reset()
                      recusar.reset()
                      recusar.mutate(solicitante.id, {
                        onSuccess: () => toast.info(`Solicitação de "${solicitante.nome}" removida.`),
                      })
                    }}
                  >
                    Recusar
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-2">
            <FormError message={errorOrNull(aprovar.error ?? recusar.error)} />
          </div>
        </Card>
      )}
    </>
  )
}

import { lazy, Suspense } from 'react'
import { Spinner } from '../components/ui/Spinner'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnly, RequireAuth } from '../auth/RouteGuard'
import LoginPage from '../pages/LoginPage'

const AppShell = lazy(() => import('../components/layout/AppShell').then(({ AppShell }) => ({ default: AppShell })))
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage'))
const InstitutionalInfoPage = lazy(() => import('../pages/InstitutionalInfoPage'))
const RegisterPage = lazy(() => import('../pages/RegisterPage'))
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage'))
const FluxogramaAlunoPage = lazy(() => import('../pages/aluno/FluxogramaAlunoPage'))
const MatriculaAlunoPage = lazy(() => import('../pages/aluno/MatriculaAlunoPage'))
const SimulacoesPage = lazy(() => import('../pages/aluno/SimulacoesPage'))
const EditorFluxosPage = lazy(() => import('../pages/coordenador/EditorFluxosPage'))
const ModoMatriculaPage = lazy(() => import('../pages/coordenador/ModoMatriculaPage'))

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="grid min-h-screen place-items-center"><Spinner label="Carregando página..." /></div>}>
        <Routes>
          <Route element={<PublicOnly />}>
            <Route path="/" element={<LoginPage />} />
            <Route path="/cadastro" element={<RegisterPage />} />
            <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
          </Route>

          <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
          <Route path="/ajuda" element={<InstitutionalInfoPage tipo="ajuda" />} />
          <Route path="/privacidade" element={<InstitutionalInfoPage tipo="privacidade" />} />
          <Route path="/termos" element={<InstitutionalInfoPage tipo="termos" />} />

          <Route element={<RequireAuth role="aluno" />}>
            <Route element={<AppShell />}>
              <Route path="/aluno" element={<FluxogramaAlunoPage />} />
              <Route path="/aluno/simulacoes" element={<SimulacoesPage />} />
              <Route path="/aluno/matricula" element={<MatriculaAlunoPage />} />
            </Route>
          </Route>

          <Route element={<RequireAuth role="coordenador" />}>
            <Route element={<AppShell />}>
              <Route path="/coordenador" element={<EditorFluxosPage />} />
              <Route path="/coordenador/modelos" element={<EditorFluxosPage key="modelos" secao="modelos" />} />
              <Route path="/coordenador/areas" element={<EditorFluxosPage key="areas" secao="areas" />} />
              <Route path="/coordenador/matricula" element={<ModoMatriculaPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

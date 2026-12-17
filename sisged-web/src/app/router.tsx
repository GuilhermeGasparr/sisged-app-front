import { lazy, Suspense } from 'react'
import { Spinner } from '../components/ui/Spinner'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnly, RequireAuth } from '../auth/RouteGuard'
<<<<<<< HEAD
import { AppShell } from '../components/layout/AppShell'
import ForgotPasswordPage from '../pages/ForgotPasswordPage'
import InstitutionalInfoPage from '../pages/InstitutionalInfoPage'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import ResetPasswordPage from '../pages/ResetPasswordPage'
import FluxogramaAlunoPage from '../pages/aluno/FluxogramaAlunoPage'
import MatriculaAlunoPage from '../pages/aluno/MatriculaAlunoPage'
import SimulacoesPage from '../pages/aluno/SimulacoesPage'
import EditorFluxosPage from '../pages/coordenador/EditorFluxosPage'
import ModoMatriculaPage from '../pages/coordenador/ModoMatriculaPage'
=======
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
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316

export function AppRouter() {
  return (
    <BrowserRouter>
<<<<<<< HEAD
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
=======
      <Suspense fallback={<div className="grid min-h-screen place-items-center"><Spinner label="Carregando página..." /></div>}>
        <Routes>
          <Route element={<PublicOnly />}>
            <Route path="/" element={<LoginPage />} />
            <Route path="/cadastro" element={<RegisterPage />} />
            <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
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
              <Route path="/coordenador/matricula" element={<ModoMatriculaPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnly, RequireAuth } from '../auth/RouteGuard'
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

export function AppRouter() {
  return (
    <BrowserRouter>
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
            <Route path="/coordenador/matricula" element={<ModoMatriculaPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

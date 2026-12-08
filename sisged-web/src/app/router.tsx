import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PublicOnly, RequireAuth } from '../auth/RouteGuard'
import { AppShell } from '../components/layout/AppShell'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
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
        </Route>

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

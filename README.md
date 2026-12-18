# SISGED — Front-end (Web App)

Sistema de Gerenciamento de Fluxo de Disciplinas. Este repositório contém o **Web App**, a interface usada por alunos e coordenadores.

## Sobre o app

O SISGED permite que **coordenadores** criem e mantenham os fluxos (grades) de disciplinas dos cursos e que **alunos** acompanhem o próprio desenvolvimento acadêmico.

**Aluno**
- Visualiza o fluxograma do curso (grafo de disciplinas, pré-requisitos e status: pendente, cursando, concluída).
- Simula rotas: melhor caminho, conclusão de uma disciplina e caminho por preferência de área.
- Usa o **Modo Matrícula**: escolhe disciplinas dentre as ofertadas, vê a grade semanal com conflitos de horário lado a lado e recebe recomendações do sistema.

**Coordenador**
- Cria, edita, duplica e remove fluxos (inclusive modelos base).
- Gerencia o período de matrícula: adiciona/remove disciplinas ofertadas, inicia o modo matrícula e pode encerrá-lo antes do prazo.

O front consome o Backend (Python/FastAPI) via REST/JSON sobre HTTPS com JWT. Login, cadastro e renovação de token passam pelo **Supabase Auth** (`supabase-js`). Todo acesso ao banco passa pela API.

## Stack

| Área | Tecnologia |
|---|---|
| Build / dev server | Vite |
| UI | React + TypeScript |
| Estilo | Tailwind CSS |
| Ícones | lucide-react |
| Roteamento | React Router |
| Dados / cache | TanStack Query + fetch |
| Fluxograma | React Flow |
| Autenticação | supabase-js (Supabase Auth) |

## Como rodar

Use uma versão do Node.js compatível com o Vite instalado e execute os comandos em `sisged-web`. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com a URL e a chave pública do projeto. O Vite interrompe a inicialização se detectar uma chave secreta do Supabase ou um JWT de serviço nas variáveis `VITE_`.

```bash
# 1. instalar dependências
npm ci
# 2. subir o servidor de desenvolvimento
npm run dev
```

### Outros scripts

```bash
npm run build     # build de produção (saída em dist/)
npm run preview   # serve o build localmente
npm run lint      # análise estática
npm test          # testes de componentes e serviços
npm run test:e2e  # Playwright com a API local de teste
```

## Testes integrados

O Playwright inicia o Vite em `127.0.0.1:5187` e a API de teste em `127.0.0.1:8134`. A configuração usa a pasta `back-zipado/SISGED-Backend` ao lado de `front-zipado` e o ambiente `.venv` do backend com as dependências de desenvolvimento. A variável `E2E_PYTHON` pode indicar outro interpretador. No Windows, o teste usa o Edge instalado. Nos demais sistemas, instale o Chromium com `npx playwright install chromium`.

Os testes executam a aplicação React e os serviços FastAPI. A autenticação é simulada e os dados ficam em memória. A suíte valida o papel do usuário, a troca de contas, o painel da disciplina e a alteração de progresso com filtros em telas grandes e pequenas. Também cria uma área antes do primeiro fluxo e testa a publicação e a cópia de um modelo com a área vinculada.

## Coordenação

Um coordenador aprovado pode fazer os dois cadastros a partir do menu principal, inclusive em um curso sem fluxos.

- **Áreas de interesse** (`/coordenador/areas`) permite cadastrar, editar e excluir temas do curso. Abra o rascunho em **Edição em lista** e use **+ Área** no cartão da disciplina para vinculá-la.
- **Modelos base** (`/coordenador/modelos`) reúne modelos do curso e modelos publicados por outras coordenações. **Novo modelo base** cria um rascunho para edição. A publicação compartilha o modelo com outras coordenações.
- **Usar modelo** cria um fluxo independente em rascunho e preenche os limites de créditos do modelo de origem. Escolha o ingresso, revise a cópia e publique o fluxo para disponibilizá-lo aos estudantes.
- **Fluxos curriculares** (`/coordenador`) lista as matrizes destinadas aos estudantes. Ao salvar a alteração da opção **Modelo Base** em um rascunho, o editor abre o item no grupo correspondente.

## Edição com o fluxograma filtrado

Selecione o nome de uma disciplina para abrir o painel lateral, navegar pelos pré-requisitos, filtrar dependências e ajustar a prioridade. O aluno pode usar os botões dos cartões ou a barra **Alterar status** acima do grafo. O seletor lista as disciplinas que correspondem aos filtros ativos. Os pré-requisitos e as confirmações de reversão consideram também as disciplinas ocultas. Ao filtrar por status, uma disciplina que sai do grupo selecionado desaparece da lista após a alteração.

## Arquitetura do front

O Web App é uma SPA organizada em três grupos, conforme o diagrama de componentes (C4 nível 3):

1. **Páginas** (React Router)
   - Cadastro e Login
   - Fluxograma do Aluno (tela inicial do aluno + simulações de caminhos)
   - Matrícula do Aluno (tela separada, disponível quando o modo matrícula está ativo)
   - Editor de Fluxos (coordenador: visualizar, criar, editar, duplicar)
   - Modo Matrícula (coordenador: gerenciar ofertas, iniciar e finalizar período)
2. **Componentes de interface reutilizáveis**
   - Fluxograma (React Flow): grafo de disciplinas, status, setas, zoom e filtros
   - Grade Semanal: turnos Manhã/Tarde/Noite, horários AB/CD/EF, dias 2 a 6, conflitos lado a lado
   - Biblioteca de UI (Tailwind + lucide): cartões, modais, mensagens, botões Iniciar/Finalizar
3. **Infraestrutura do cliente**
   - Sessão e Guardas de Rota (Context + Router): carrega o perfil e bloqueia telas por papel (aluno ou coordenador)
   - Cliente da API (TanStack Query + fetch): injeta o JWT e trata erros 401/403/409/422
   - Cliente Supabase Auth (supabase-js): login, cadastro e renovação do token

### Fluxo de dependências

```
Páginas → Componentes de UI
Páginas → hooks (TanStack Query) → services (fetch + JWT) → Backend FastAPI
Páginas / Sessão → Supabase Auth (login, cadastro, refresh)
Guardas de rota → Sessão (papel: aluno | coordenador)
```

As rotas do backend consumidas espelham os routers da API: `/cursos`, `/fluxos`, `/fluxos-base`, `/me`, `/perfis/aluno`, `/perfis/coordenador`, `/simulacoes/*` e `/matriculas/*`.

## Estrutura de pastas

```
sisged-web/
├── public/
├── src/
│   ├── main.tsx                     # entrada: providers (Query, Auth, Router)
│   ├── App.tsx                      # roteador raiz
│   ├── index.css                    # import do Tailwind
│   │
│   ├── app/
│   │   ├── router.tsx               # definição das rotas
│   │   └── providers.tsx            # QueryClientProvider, AuthProvider
│   │
│   ├── pages/                       # camada de páginas (React Router)
│   │   ├── auth/
│   │   │   └── CadastroLoginPage.tsx
│   │   ├── aluno/
│   │   │   ├── FluxogramaAlunoPage.tsx
│   │   │   └── MatriculaAlunoPage.tsx
│   │   └── coordenador/
│   │       ├── EditorFluxosPage.tsx
│   │       └── ModoMatriculaPage.tsx
│   │
│   ├── components/
│   │   ├── fluxograma/              # React Flow
│   │   │   ├── Fluxograma.tsx
│   │   │   ├── DisciplinaNode.tsx
│   │   │   └── FiltrosFluxograma.tsx
│   │   ├── grade-semanal/
│   │   │   ├── GradeSemanal.tsx
│   │   │   └── BlocoHorario.tsx
│   │   └── ui/                      # Tailwind + lucide
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Modal.tsx
│   │       └── Toast.tsx
│   │
│   ├── features/                    # lógica por domínio (hooks + services)
│   │   ├── cursos/
│   │   │   ├── cursos.service.ts
│   │   │   └── useCursos.ts
│   │   ├── fluxos/
│   │   │   ├── fluxos.service.ts
│   │   │   └── useFluxos.ts
│   │   ├── perfil/
│   │   │   ├── perfil.service.ts
│   │   │   └── usePerfil.ts
│   │   ├── simulacoes/
│   │   │   ├── simulacoes.service.ts
│   │   │   └── useSimulacoes.ts
│   │   └── matriculas/
│   │       ├── matriculas.service.ts
│   │       └── useMatriculas.ts
│   │
│   ├── lib/
│   │   ├── apiClient.ts             # fetch + JWT + tratamento 401/403/409/422
│   │   ├── supabase.ts              # createClient (supabase-js)
│   │   └── queryClient.ts           # configuração do TanStack Query
│   │
│   ├── auth/
│   │   ├── AuthContext.tsx          # sessão + perfil do usuário
│   │   ├── useAuth.ts
│   │   └── RouteGuard.tsx           # bloqueia telas por papel
│   │
│   ├── types/                       # tipos espelhando o modelo de dados
│   │   ├── curso.ts
│   │   ├── disciplina.ts
│   │   ├── fluxo.ts
│   │   ├── matricula.ts
│   │   └── usuario.ts
│   │
│   ├── utils/
│   │   └── horarios.ts              # helpers de turno/horário/conflitos
│   │
│   └── assets/
├── .env.example
├── index.html
├── package.json
├── tailwind / vite.config.ts
└── tsconfig.json
```

### Convenções

- **pages/** só compõe telas; regra de dados fica em **features/**.
- **features/** agrupa por domínio da API: `service` faz a chamada HTTP e `use*` expõe o hook do TanStack Query.
- **components/** são reutilizáveis e sem conhecimento de rotas ou chamadas HTTP.
- **lib/** concentra clientes externos (API e Supabase); nenhuma página chama `fetch` diretamente.
- Componentes em `PascalCase`, hooks com prefixo `use`, services com sufixo `.service.ts`.

## Status do modelo de dados (referência)

Principais entidades usadas pelos tipos do front: `cursos`, `coordenadores`, `alunos`, `fluxos` (status `RASCUNHO | EM_VIGENCIA | ARQUIVADO`), `disciplinas`, `fluxo_disciplinas`, `progresso_aluno` (`CURSANDO | CONCLUIDA`; ausência de linha = pendente), `periodos_matricula`, `ofertas`, `oferta_horarios`, `matriculas` (`RASCUNHO | ENVIADA`) e `matricula_itens`.

import { AuthLayout } from '../components/auth/AuthLayout'
import { AuthPanel } from '../components/auth/AuthPanel'
import { AuthSwitchLink } from '../components/auth/AuthSwitchLink'

type InfoKind = 'ajuda' | 'privacidade' | 'termos'

const CONTEUDO: Record<InfoKind, { titulo: string; subtitulo: string; secoes: { h: string; p: string }[] }> = {
  ajuda: {
    titulo: 'Central de Ajuda',
    subtitulo: 'Orientações rápidas para estudantes e coordenadores da UECE.',
    secoes: [
      {
        h: 'Estudantes',
        p: 'Cadastre-se selecionando seu curso e o fluxo curricular publicado do seu ingresso. Em “Matriz curricular”, selecione o nome da disciplina para ver os pré-requisitos e atualizar o status. Em “Áreas de interesse”, escolha os temas que devem orientar as recomendações.',
      },
      {
        h: 'Coordenadores de Curso',
        p: 'Crie um novo curso ou solicite vínculo a um curso existente (sujeito à aprovação da coordenação ativa). Publique fluxos curriculares para disponibilizá-los aos alunos e gerencie ofertas em "Modo matrícula".',
      },
      {
        h: 'Como criar um modelo base',
        p: 'Com seu cadastro de coordenador aprovado, abra “Modelos base” e escolha “Novo modelo base”. Adicione as disciplinas e seus pré-requisitos. Use “Usar modelo” para criar uma matriz do curso ou publique o modelo para outras coordenações. Para oferecer a matriz aos alunos, publique a cópia em “Fluxos curriculares”.',
      },
      {
        h: 'Como cadastrar uma área de interesse',
        p: 'No menu da coordenação, abra “Áreas de interesse”, digite o nome e escolha “Criar área”. Você pode fazer isso antes do primeiro fluxo. Depois abra um rascunho em “Edição em lista” e escolha “+ Área” no cartão da disciplina.',
      },
      {
        h: 'Recuperação de acesso',
        p: 'Caso tenha esquecido sua senha, utilize a opção "Esqueceu a senha?" na tela de login para receber um link seguro de redefinição no seu e-mail.',
      },
    ],
  },
  privacidade: {
    titulo: 'Política de Privacidade',
    subtitulo: 'Tratamento transparente de dados acadêmicos no Sisgedi.',
    secoes: [
      {
        h: 'Dados coletados',
        p: 'Armazenamos apenas nome, e-mail universitário, vínculo de curso/fluxo, marcações de progresso acadêmico, simulações de percurso e seleções de pré-matrícula necessárias ao funcionamento do sistema.',
      },
      {
        h: 'Finalidade e segurança',
        p: 'Os dados são utilizados exclusivamente para planejamento curricular e gestão de ofertas pela coordenação do respectivo curso, protegidos por autenticação JWT e controle de acesso por perfil (RBAC + RLS).',
      },
      {
        h: 'Exclusão de conta',
        p: 'O titular pode solicitar a remoção de seu perfil e dados vinculados conforme as normas institucionais e a Lei Geral de Proteção de Dados (LGPD).',
      },
    ],
  },
  termos: {
    titulo: 'Termos de Uso',
    subtitulo: 'Condições de utilização acadêmica da plataforma Sisgedi.',
    secoes: [
      {
        h: 'Caráter orientativo',
        p: 'O fluxograma interativo, as simulações de semestres e o planejamento de matrícula no Sisgedi apoiam a tomada de decisão acadêmica e não substituem o registro oficial junto à secretaria acadêmica da UECE.',
      },
      {
        h: 'Responsabilidades por perfil',
        p: 'Compete à coordenação manter a fidedignidade das matrizes curriculares e horários ofertados, e ao estudante zelar pela veracidade das disciplinas marcadas em seu histórico pessoal.',
      },
    ],
  },
}

export default function InstitutionalInfoPage({ tipo }: { tipo: InfoKind }) {
  const info = CONTEUDO[tipo]

  return (
    <AuthLayout>
      <AuthPanel title={info.titulo} subtitle={info.subtitulo}>
        <div className="mt-8 space-y-5 text-sm leading-relaxed text-slate-600">
          {info.secoes.map((sec) => (
            <section key={sec.h} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <h3 className="font-bold text-slate-900">{sec.h}</h3>
              <p className="mt-1">{sec.p}</p>
            </section>
          ))}
        </div>
        <AuthSwitchLink text="Deseja retornar?" to="/" linkLabel="Voltar para o início →" />
      </AuthPanel>
    </AuthLayout>
  )
}

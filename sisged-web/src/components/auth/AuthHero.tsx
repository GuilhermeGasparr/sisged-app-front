import { GraduationCap } from 'lucide-react'
import { Logo } from '../ui/Logo'
import { HeroImage } from './HeroImage'

type AuthHeroProps = {
  imageSrc?: string
}

export function AuthHero({ imageSrc }: AuthHeroProps) {
  return (
    <aside className="hidden min-h-screen min-w-0 flex-col rounded-tr-3xl bg-blue-50 px-8 py-14 md:flex">
      <Logo />

      <span className="mt-5 w-fit rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-blue-600">
        Seu curso. Seu caminho.
      </span>

      <h1 className="mt-6 max-w-xl text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 lg:text-5xl">
        Sistema de Gerenciamento de Disciplinas
      </h1>

      <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-500">
        Veja toda a jornada. Entenda os pré-requisitos. Crie um plano para
        seguir em frente.
      </p>

      <div className="mt-8">
        <HeroImage src={imageSrc} alt="Ilustração do Sisgedi" />
      </div>

      <div className="mt-6 flex items-center gap-4 rounded-xl bg-white px-5 py-4 shadow-sm">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <GraduationCap size={20} />
        </div>
        <div>
          <p className="font-semibold text-slate-900">Seu futuro, planejado.</p>
          <p className="text-sm text-slate-500">Um plano conectado em cada etapa.</p>
        </div>
      </div>
    </aside>
  )
}
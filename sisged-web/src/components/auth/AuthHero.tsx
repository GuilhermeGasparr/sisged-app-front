import { GraduationCap } from 'lucide-react'
import { Logo } from '../ui/Logo'
import { HeroImage } from './HeroImage'

type AuthHeroProps = {
  imageSrc?: string
}

export function AuthHero({ imageSrc }: AuthHeroProps) {
  return (
    <aside className="hidden min-w-0 flex-col justify-center rounded-[20px] bg-blue-50 p-7 md:flex xl:p-12">
      <Logo />

      <span className="mt-5 w-fit rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-blue-600">
        Seu curso. Seu caminho.
      </span>

      <h1 className="mt-5 max-w-[520px] text-3xl font-bold leading-[1.12] tracking-tight text-[#001244] lg:text-[40px]">
        Sistema de Gerenciamento de Disciplinas
      </h1>

      <p className="mt-5 max-w-md text-[15px] leading-relaxed text-slate-600">
        Veja toda a jornada. Entenda os pré-requisitos. Crie um plano para
        seguir em frente.
      </p>

      <div className="mt-5">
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
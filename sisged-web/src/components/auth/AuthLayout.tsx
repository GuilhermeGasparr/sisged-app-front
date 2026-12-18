import type { ReactNode } from 'react'
import { AuthHero } from './AuthHero'
import { Logo } from '../ui/Logo'
import heroImage from '../../assets/heroimage.png'

type AuthLayoutProps = {
  children: ReactNode
}

/** Estrutura comum das telas de autenticação: painel de destaque + conteúdo. */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-dvh w-full grid-cols-1 gap-6 bg-slate-50 p-4 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:p-5">
      <AuthHero imageSrc={heroImage} />

      <section className="mx-auto flex w-full min-w-0 flex-col justify-center gap-6 px-1 py-4 md:max-w-[540px] md:px-5">
        <div className="md:hidden"><Logo /></div>
        {children}
      </section>
    </main>
  )
}
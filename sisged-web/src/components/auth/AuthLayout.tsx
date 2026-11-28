import type { ReactNode } from 'react'
import { AuthHero } from './AuthHero'
// Ajuste o nome do arquivo para o da sua imagem em src/assets
import heroImage from '../../assets/heroimage.png'

type AuthLayoutProps = {
  children: ReactNode
}

/** Estrutura comum das telas de autenticação: painel de destaque + conteúdo. */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen w-full grid-cols-1 bg-slate-50 md:grid-cols-2">
      <AuthHero imageSrc={heroImage} />

      <section className="flex min-h-screen min-w-0 items-center justify-center px-6 py-12">
        {children}
      </section>
    </main>
  )
}
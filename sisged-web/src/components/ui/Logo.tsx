import { GraduationCap } from 'lucide-react'

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white">
        <GraduationCap size={20} />
      </div>
      <span className={`text-[23px] font-bold tracking-tight ${inverse ? 'text-white' : 'text-slate-900'}`}>
        Sisgedi
      </span>
    </div>
  )
}

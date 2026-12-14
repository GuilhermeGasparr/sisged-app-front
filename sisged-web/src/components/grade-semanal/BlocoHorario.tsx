export const CORES_BLOCO = [
  'bg-blue-100 text-blue-800',
  'bg-emerald-100 text-emerald-800',
  'bg-amber-100 text-amber-800',
  'bg-violet-100 text-violet-800',
  'bg-cyan-100 text-cyan-800',
  'bg-pink-100 text-pink-800',
] as const

type BlocoHorarioProps = {
  titulo: string
  cor: number
  conflito: boolean
}

export function BlocoHorario({ titulo, cor, conflito }: BlocoHorarioProps) {
  const estilo = conflito ? 'bg-red-100 text-red-800 ring-1 ring-red-300' : CORES_BLOCO[cor % CORES_BLOCO.length]
  return (
    <span title={titulo} className={`block min-w-0 flex-1 truncate rounded px-1.5 py-1 text-[11px] font-semibold ${estilo}`}>
      {titulo}
    </span>
  )
}

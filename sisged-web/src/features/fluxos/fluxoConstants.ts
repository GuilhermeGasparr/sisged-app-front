import type { BadgeTone } from '../../components/ui/Badge'
import type { StatusFluxo } from '../../types/fluxo'

export const STATUS_FLUXO: Record<StatusFluxo, { label: string; tone: BadgeTone }> = {
  RASCUNHO: { label: 'Rascunho', tone: 'amber' },
  PUBLICADO: { label: 'Publicado', tone: 'green' },
  ARQUIVADO: { label: 'Arquivado', tone: 'slate' },
}

import { useState, type FormEvent } from 'react'
import { CopyPlus, Plus } from 'lucide-react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { FormError } from '../../../components/ui/FormError'
import { Modal } from '../../../components/ui/Modal'
import { useToast } from '../../../components/ui/useToast'
import { errorOrNull } from '../../../lib/errors'
import type { Fluxo, ModeloBaseResumo } from '../../../types/fluxo'
import { useCriarFluxo, useCriarFluxoAPartirDeModelo } from '../useFluxos'

const campo = 'mt-1.5 block h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 focus:border-blue-600 focus:ring-4 focus:ring-blue-100'

type Props = {
  criarModelo: boolean
  origem?: Fluxo | ModeloBaseResumo
  onCriado: (fluxo: Fluxo) => void
  onClose: () => void
}

export function NovoFluxoForm({ criarModelo, origem, onCriado, onClose }: Props) {
  const criar = useCriarFluxo()
  const importar = useCriarFluxoAPartirDeModelo()
  const toast = useToast()
  const pendente = criar.isPending || importar.isPending
  const [nome, setNome] = useState('')
  const [ingresso, setIngresso] = useState('')
  const [maxCreditos, setMaxCreditos] = useState(String(origem?.max_creditos_semestre ?? 24))
  const [minOptativas, setMinOptativas] = useState(String(origem?.creditos_optativas_minimos ?? 0))
  const titulo = origem ? 'Criar fluxo a partir de modelo' : criarModelo ? 'Novo modelo base' : 'Novo fluxo curricular'

  function enviar(event: FormEvent) {
    event.preventDefault()
    if (pendente) return
    const dados = {
      nome: nome.trim(),
      ingresso: ingresso.trim(),
      max_creditos_semestre: Number(maxCreditos),
      creditos_optativas_minimos: Number(minOptativas),
    }
    function onSuccess(fluxo: Fluxo) {
      toast.success(`${criarModelo ? 'Modelo base' : 'Fluxo'} “${fluxo.nome}” criado em rascunho.`)
      onCriado(fluxo)
    }
    if (origem) importar.mutate({ modeloId: origem.id, dados }, { onSuccess })
    else criar.mutate({ ...dados, eh_modelo_base: criarModelo }, { onSuccess })
  }

  return (
    <Modal open title={titulo} onClose={() => { if (!pendente) onClose() }}>
      <form className="space-y-4" onSubmit={enviar}>
        {origem ? (
          <div className="flex gap-3 rounded-lg bg-blue-50 p-3 text-blue-800">
            <CopyPlus className="mt-1 shrink-0" size={18} />
            <p><b>{origem.nome}</b><br />A cópia inclui disciplinas, semestres, pré-requisitos e áreas. O modelo original permanece intacto.</p>
          </div>
        ) : (
          <p>{criarModelo
            ? 'Monte uma matriz reutilizável. O rascunho fica no seu curso. Ao publicar, outras coordenações também poderão copiá-la.'
            : 'Crie a matriz em rascunho. Alunos poderão escolhê-la após a publicação.'}</p>
        )}
        <label className="block font-semibold text-slate-700">
          {criarModelo ? 'Nome do modelo' : 'Nome do fluxo'}
          <input className={campo} placeholder={criarModelo ? 'Ex. Formação em Computação' : 'Ex. Computação 2027.1'}
            minLength={3} maxLength={150} value={nome} onChange={e => setNome(e.target.value)} required />
        </label>
        <label className="block font-semibold text-slate-700">
          {criarModelo ? 'Semestre de referência' : 'Semestre de ingresso'}
          <input className={campo} placeholder="2027.1" pattern="\d{4}\.[12]" title="Use o formato AAAA.1 ou AAAA.2"
            value={ingresso} onChange={e => setIngresso(e.target.value)} required />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col justify-between text-xs font-semibold text-slate-700">
            Máximo de créditos por semestre
            <input type="number" min={1} max={100} className={campo} value={maxCreditos} onChange={e => setMaxCreditos(e.target.value)} required />
          </label>
          <label className="flex flex-col justify-between text-xs font-semibold text-slate-700">
            Mínimo de créditos optativos
            <input type="number" min={0} max={300} className={campo} value={minOptativas} onChange={e => setMinOptativas(e.target.value)} required />
          </label>
        </div>
        <FormError message={errorOrNull(criar.error ?? importar.error)} />
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
          <ActionButton variant="secondary" onClick={onClose} disabled={pendente}>Cancelar</ActionButton>
          <ActionButton type="submit" disabled={pendente || nome.trim().length < 3}>
            <Plus size={16} />{pendente ? 'Criando...' : criarModelo ? 'Criar modelo base' : 'Criar fluxo'}
          </ActionButton>
        </div>
      </form>
    </Modal>
  )
}

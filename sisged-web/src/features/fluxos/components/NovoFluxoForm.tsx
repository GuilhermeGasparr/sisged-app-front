import { useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Card } from '../../../components/ui/Card'
import { CompactSelect } from '../../../components/ui/CompactSelect'
import { FormError } from '../../../components/ui/FormError'
import { useToast } from '../../../components/ui/useToast'
import { errorOrNull } from '../../../lib/errors'
import { useCriarFluxo, useCriarFluxoAPartirDeModelo, useModelosBase } from '../useFluxos'

const inputClass =
  'h-9 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100'

export function NovoFluxoForm({ onCriado }: { onCriado: (fluxoId: string) => void }) {
  const [origem, setOrigem] = useState<'zero' | 'modelo'>('zero')
  const criar = useCriarFluxo()
<<<<<<< HEAD
  const toast = useToast()
=======
  const criarDeModelo = useCriarFluxoAPartirDeModelo()
  const modelos = useModelosBase(origem === 'modelo')
  const toast = useToast()

  const [modeloId, setModeloId] = useState('')
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
  const [nome, setNome] = useState('')
  const [ingresso, setIngresso] = useState('')
  const [maxCreditos, setMaxCreditos] = useState('24')
  const [minOptativas, setMinOptativas] = useState('0')
<<<<<<< HEAD
=======
  const [ehModeloBase, setEhModeloBase] = useState(false)

  const listaModelos = modelos.data ?? []
  const modeloSelecionadoId = listaModelos.some((m) => m.id === modeloId) ? modeloId : (listaModelos[0]?.id ?? '')

  function selecionarModelo(id: string) {
    setModeloId(id)
    const modelo = listaModelos.find((m) => m.id === id)
    if (modelo) {
      setMaxCreditos(String(modelo.max_creditos_semestre))
      setMinOptativas(String(modelo.creditos_optativas_minimos))
    }
  }

  function trocarOrigem(novaOrigem: 'zero' | 'modelo') {
    criar.reset()
    criarDeModelo.reset()
    setOrigem(novaOrigem)
    if (novaOrigem === 'modelo' && listaModelos[0]) {
      selecionarModelo(modeloSelecionadoId || listaModelos[0].id)
    }
  }
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316

  function enviar(event: FormEvent) {
    event.preventDefault()
    if (origem === 'modelo') {
      if (!modeloSelecionadoId) return
      criarDeModelo.mutate(
        {
          modeloId: modeloSelecionadoId,
          dados: {
            nome: nome.trim(),
            ingresso: ingresso.trim(),
            max_creditos_semestre: Number(maxCreditos),
            creditos_optativas_minimos: Number(minOptativas),
          },
        },
        {
          onSuccess: (fluxo) => {
            setNome('')
            setIngresso('')
            toast.success(`Fluxo "${fluxo.nome}" importado do modelo base em rascunho.`)
            onCriado(fluxo.id)
          },
        },
      )
      return
    }

    criar.mutate(
      {
        nome: nome.trim(),
        ingresso: ingresso.trim(),
        max_creditos_semestre: Number(maxCreditos),
        creditos_optativas_minimos: Number(minOptativas),
<<<<<<< HEAD
        eh_modelo_base: false,
=======
        eh_modelo_base: ehModeloBase,
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
      },
      {
        onSuccess: (fluxo) => {
          setNome('')
          setIngresso('')
          setMinOptativas('0')
<<<<<<< HEAD
=======
          setEhModeloBase(false)
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
          toast.success(`Fluxo "${fluxo.nome}" criado em rascunho.`)
          onCriado(fluxo.id)
        },
      },
    )
  }

  const pendente = criar.isPending || criarDeModelo.isPending
  const erro = errorOrNull(origem === 'modelo' ? (criarDeModelo.error ?? modelos.error) : criar.error)

  return (
<<<<<<< HEAD
    <Card title="Novo fluxo curricular">
      <form onSubmit={enviar} className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Nome
          <input
            className={`${inputClass} block w-64`}
            placeholder="Fluxo 2027.1"
            minLength={3}
            maxLength={150}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Ingresso
          <input
            className={`${inputClass} block w-28`}
            placeholder="2027.1"
            pattern="\d{4}\.[12]"
            title="Use o formato AAAA.1 ou AAAA.2"
            value={ingresso}
            onChange={(e) => setIngresso(e.target.value)}
            required
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Máx. créditos/semestre
          <input
            type="number"
            min={1}
            max={100}
            className={`${inputClass} block w-28`}
            value={maxCreditos}
            onChange={(e) => setMaxCreditos(e.target.value)}
            required
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Créd. optativas mín.
          <input
            type="number"
            min={0}
            max={300}
            className={`${inputClass} block w-28`}
            value={minOptativas}
            onChange={(e) => setMinOptativas(e.target.value)}
            required
          />
        </label>
        <ActionButton type="submit" disabled={criar.isPending}>
          {criar.isPending ? 'Criando...' : 'Criar fluxo'}
        </ActionButton>
=======
    <Card
      title="Novo fluxo curricular"
      actions={
        <div
          role="tablist"
          aria-label="Modo de criação do fluxo"
          className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={origem === 'zero'}
            onClick={() => trocarOrigem('zero')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              origem === 'zero' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Criar do zero
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={origem === 'modelo'}
            onClick={() => trocarOrigem('modelo')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              origem === 'modelo' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Carregar modelo base
          </button>
        </div>
      }
    >
      <form onSubmit={enviar} className="space-y-3">
        {origem === 'modelo' && (
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3">
            <label className="block space-y-1 text-xs font-semibold text-slate-700">
              Modelo base de referência
              <CompactSelect
                aria-label="Modelo base de referência"
                className="mt-1 w-full bg-white"
                placeholder={
                  modelos.isPending
                    ? 'Carregando modelos base...'
                    : 'Nenhum modelo base publicado disponível'
                }
                options={listaModelos.map((m) => ({
                  value: m.id,
                  label: `${m.nome} (${m.curso_codigo ?? m.curso_nome ?? 'Curso'} · ${m.total_disciplinas} disc. · máx. ${m.max_creditos_semestre} créd.)`,
                }))}
                value={modeloSelecionadoId}
                onChange={(e) => selecionarModelo(e.target.value)}
              />
            </label>
            <p className="mt-1.5 text-xs text-slate-500">
              Clona disciplinas, semestres, pré-requisitos e áreas de interesse para um novo rascunho editável do seu curso.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            Nome
            <input
              className={`${inputClass} block w-64`}
              placeholder="Fluxo 2027.1"
              minLength={3}
              maxLength={150}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            Ingresso
            <input
              className={`${inputClass} block w-28`}
              placeholder="2027.1"
              pattern="\d{4}\.[12]"
              title="Use o formato AAAA.1 ou AAAA.2"
              value={ingresso}
              onChange={(e) => setIngresso(e.target.value)}
              required
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            Máx. créditos/semestre
            <input
              type="number"
              min={1}
              max={100}
              className={`${inputClass} block w-28`}
              value={maxCreditos}
              onChange={(e) => setMaxCreditos(e.target.value)}
              required
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            Créd. optativas mín.
            <input
              type="number"
              min={0}
              max={300}
              className={`${inputClass} block w-28`}
              value={minOptativas}
              onChange={(e) => setMinOptativas(e.target.value)}
              required
            />
          </label>

          {origem === 'zero' && (
            <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={ehModeloBase}
                onChange={(e) => setEhModeloBase(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Definir como Modelo Base
            </label>
          )}

          <ActionButton
            type="submit"
            disabled={pendente || (origem === 'modelo' && !modeloSelecionadoId)}
          >
            {pendente ? 'Criando...' : origem === 'modelo' ? 'Importar modelo' : 'Criar fluxo'}
          </ActionButton>
        </div>
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
      </form>
      <div className="mt-3">
        <FormError message={erro} />
      </div>
    </Card>
  )
}

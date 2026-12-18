import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Modal } from './Modal'

function ModalWrapper() {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir modal
      </button>
      <button type="button">Fundo fora do modal</button>
      <Modal
        open={open}
        title="Janela de teste"
        onClose={() => setOpen(false)}
        footer={
          <button type="button" onClick={() => setOpen(false)}>
            Confirmar ação
          </button>
        }
      >
        Conteúdo do diálogo
      </Modal>
    </div>
  )
}

describe('Modal acessível (focus trap + restauração de foco)', () => {
  it('prende o foco com Tab/Shift+Tab dentro do diálogo e restaura o foco ao fechar com Escape', async () => {
    const user = userEvent.setup()
    render(<ModalWrapper />)

    const trigger = screen.getByRole('button', { name: 'Abrir modal' })
    trigger.focus()
    await user.click(trigger)

    const closeBtn = screen.getByRole('button', { name: 'Fechar janela' })
    const confirmBtn = screen.getByRole('button', { name: 'Confirmar ação' })

    expect(document.activeElement).toBe(closeBtn)

    // Tab avança para o último foco do modal e faz ciclo de volta para o primeiro
    await user.tab()
    expect(document.activeElement).toBe(confirmBtn)
    await user.tab()
    expect(document.activeElement).toBe(closeBtn)

    // Shift+Tab faz ciclo reverso para o último foco do modal
    await user.tab({ shift: true })
    expect(document.activeElement).toBe(confirmBtn)

    // Escape fecha o modal e devolve o foco ao botão que o abriu
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.activeElement).toBe(trigger)
  })
})

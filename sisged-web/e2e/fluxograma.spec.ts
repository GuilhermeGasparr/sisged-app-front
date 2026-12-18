import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/auth/v1/token**', route => {
    const { email } = route.request().postDataJSON()
    const number = email === 'aluno@example.org' ? 1 : 2
    return route.fulfill({
      json: {
        access_token: 'local-student-' + number,
        token_type: 'bearer',
        expires_in: 3600,
        refresh_token: 'local-refresh-' + number,
        user: { id: '00000000-0000-4000-8000-00000000000' + number, email },
      },
    })
  })
  await page.route('**/auth/v1/logout**', route => route.fulfill({ status: 204 }))
  await page.goto('/aluno')
})

async function login(page: Page, email = 'aluno@example.org') {
  await page.getByLabel('E-mail universitário').fill(email)
  await page.locator('input[type=password]').fill('teste-local')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
}

test('confere o papel no login e isola o catálogo entre contas', async ({ page }) => {
  await page.getByRole('radio', { name: 'Coordenador' }).click()
  await login(page)
  await expect(page.getByText(/Esta conta é de estudante/)).toBeVisible()
  await page.getByRole('radio', { name: 'Estudante' }).click()
  await login(page, 'outro@example.org')
  const status = page.getByRole('group', { name: 'Status de Algoritmos' })
  await expect(status.getByText('Concl.')).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Sair' }).click()
  await login(page)
  await expect(status.getByText('Pend.')).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/coordenador')
  await expect(page).toHaveURL(/\/aluno$/)
})

test('aluno edita o progresso com o filtro ativo e vê o resultado ao recarregar', async ({ page }) => {
  const errors: string[] = []
  page.on('response', r => {
    if (r.url().includes('/api/v1/') && r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await login(page)
  await expect(page).toHaveURL(/\/aluno$/)
  const filtro = page.getByRole('button', { name: 'Filtrar cadeia de dependências de Estruturas de Dados' })
  await filtro.click()
  await expect(filtro).toHaveAttribute('aria-pressed', 'true')
  const editor = page.getByRole('group', { name: 'Editar progresso de Estruturas de Dados' })
  const cursando = editor.getByRole('button', { name: 'Cursando' })
  await cursando.click()
  await page.getByRole('button', { name: 'Entendi' }).click()
  await expect(cursando).toHaveAttribute('aria-pressed', 'false')
  const status = page.getByRole('group', { name: 'Status de Algoritmos' })
  const concluida = status.getByText('Concl.')
  await concluida.click()
  await expect(concluida).toBeEnabled()
  await expect(concluida).toHaveAttribute('aria-pressed', 'true')
  await expect(filtro).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Esmaecer demais' }).click()
  await cursando.click()
  await expect(cursando).toHaveAttribute('aria-pressed', 'true')
  await expect(cursando).toBeEnabled()
  await page.reload()
  await expect(concluida).toHaveAttribute('aria-pressed', 'true')
  const busca = page.getByRole('searchbox', { name: 'Buscar disciplina por nome ou código' })
  await busca.fill('CC201')
  await expect(cursando).toHaveAttribute('aria-pressed', 'true')
  await busca.fill('CC101')
  const pendente = page.getByRole('group', { name: 'Editar progresso de Algoritmos' })
    .getByRole('button', { name: 'Pendente' })
  await pendente.click()
  await page.getByRole('button', { name: 'Reverter em cascata' }).click()
  await expect(pendente).toHaveAttribute('aria-pressed', 'true')
  await expect(pendente).toBeEnabled()
  await expect(busca).toHaveValue('CC101')
  await page.reload()
  await expect(page.getByRole('group', { name: 'Status de Estruturas de Dados' })
    .getByText('Pend.')).toHaveAttribute('aria-pressed', 'true')
  expect(errors).toEqual([])
})

test('em tela pequena, edita a disciplina pelo seletor e reaplica o filtro de status', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page)
  await page.getByLabel('Filtrar cadeia de dependências de uma disciplina')
    .selectOption({ label: '2º sem. · CC201 - Estruturas de Dados' })
  const alvo = page.getByLabel('Disciplina filtrada')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.getByLabel('Ir ao semestre').selectOption({ label: '2º semestre' })
  const detalhes = page.getByRole('button', { name: 'Detalhes de Estruturas de Dados' })
  await expect.poll(async () => (await detalhes.boundingBox())?.width ?? 0).toBeGreaterThan(80)
  await alvo.selectOption({ label: 'CC101 · Algoritmos' })
  await page.getByLabel('Filtrar por status').selectOption('DISPONIVEL')
  const editor = page.getByRole('group', { name: 'Editar progresso de Algoritmos' })
  const enviado = page.waitForResponse(r => r.request().method() === 'PUT' && r.url().includes('/progresso/'))
  await editor.getByRole('button', { name: 'Cursando' }).click()
  expect((await enviado).ok()).toBe(true)
  await expect(editor).not.toBeVisible()
  await page.getByLabel('Filtrar por status').selectOption('CURSANDO')
  await expect(editor.getByRole('button', { name: 'Cursando' })).toHaveAttribute('aria-pressed', 'true')
  const removido = page.waitForResponse(r => r.request().method() === 'DELETE' && r.url().includes('/progresso/'))
  await editor.getByRole('button', { name: 'Pendente' }).click()
  expect((await removido).ok()).toBe(true)
  await expect(editor).not.toBeVisible()
})

test('painel de detalhes permite navegar pelos pré-requisitos e editar com o filtro ativo', async ({ page }) => {
  await login(page)
  await page.getByRole('button', { name: 'Detalhes de Estruturas de Dados' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Inteligência Artificial')
  await dialog.getByRole('button', { name: /Algoritmos/ }).click()
  await expect(dialog).toHaveAccessibleName('Algoritmos')
  await dialog.getByRole('button', { name: 'Filtrar dependências' }).click()
  await expect(dialog.getByRole('button', { name: 'Remover do filtro' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Cursando', exact: true }).click()
  const editor = page.getByRole('group', { name: 'Editar progresso de Algoritmos' })
  await expect(editor.getByRole('button', { name: 'Cursando' })).toHaveAttribute('aria-pressed', 'true')
  await editor.getByRole('button', { name: 'Pendente' }).click()
  await expect(editor.getByRole('button', { name: 'Pendente' })).toBeEnabled()
  await page.getByRole('button', { name: 'Detalhes de Algoritmos' }).click()
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
})

import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const web = 'http://127.0.0.1:5187'
const api = 'http://127.0.0.1:8134'
const windows = process.platform === 'win32'
const python = process.env.E2E_PYTHON || (windows ? '.venv/Scripts/python.exe' : '.venv/bin/python')

export default defineConfig({
  testDir: './e2e',
  outputDir: 'node_modules/.cache/playwright-results',
  workers: 1,
  use: {
    baseURL: web,
    channel: windows ? 'msedge' : undefined,
    viewport: { width: 1366, height: 900 },
  },
  webServer: [
    {
      cwd: fileURLToPath(new URL('../../../back-zipado/SISGED-Backend/', import.meta.url)),
      command: '"' + python + '" -B -m uvicorn tests.e2e_api:create_app --factory --host 127.0.0.1 --port 8134',
      url: api + '/health',
      env: { SUPABASE_URL: '', SUPABASE_KEY: '' },
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5187 --strictPort',
      url: web,
      env: {
        VITE_API_PROXY_TARGET: api,
        VITE_API_URL: '/api/v1',
        VITE_SUPABASE_URL: web,
        VITE_SUPABASE_ANON_KEY: 'local-test',
      },
    },
  ],
})

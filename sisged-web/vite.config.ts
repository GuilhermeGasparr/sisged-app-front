import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Evita publicar uma credencial do servidor por engano no bundle do navegador.
function chavePrivada(value: string) {
  if (value.startsWith('sb_secret_')) return true
  const parts = value.split('.')
  if (parts.length !== 3) return false
  try {
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString()).role === 'service_role'
  } catch {
    return false
  }
}

// Em dev/preview o Vite encaminha /api para o backend FastAPI.
// Assim o navegador fala só com a própria origem e não depende de CORS.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  if (Object.values(env).some(value => chavePrivada(value.trim()))) {
    throw new Error('Chave privada nas variáveis VITE_. Use somente a chave pública do Supabase no frontend.')
  }
  const target = env.VITE_API_PROXY_TARGET || 'http://localhost:8000'
  const proxy = { '/api': { target, changeOrigin: true } }

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  }
})

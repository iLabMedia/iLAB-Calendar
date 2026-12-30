import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { browserSupabaseKey } from './src/lib/supabase-keys.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  browserSupabaseKey(env.VITE_SUPABASE_PUBLISHABLE_KEY, env.VITE_SUPABASE_ANON_KEY)
  return { plugins: [react()] }
})

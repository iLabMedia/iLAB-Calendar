function clean(value?: string) {
  return (value || '').trim().replace(/^['"]|['"]$/g, '')
}

function legacyRole(key: string): unknown {
  try {
    const parts = key.split('.')
    if (parts.length !== 3) return undefined
    return JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))).role
  } catch {
    return undefined
  }
}

export function browserSupabaseKey(publishable?: string, legacy?: string) {
  const current = clean(publishable)
  const old = clean(legacy)
  if ([current, old].some(key => key && !key.startsWith('sb_publishable_') && legacyRole(key) !== 'anon')) {
    throw new Error('invalid_supabase_browser_key: use a publishable or legacy anon key')
  }
  return current || old
}

export function serverSupabaseKey(secret?: string, legacyRoleKey?: string, legacyServiceKey?: string) {
  const key = clean(secret) || clean(legacyRoleKey) || clean(legacyServiceKey)
  if (!key) throw new Error('missing_supabase_server_key')
  if (!key.startsWith('sb_secret_') && legacyRole(key) !== 'service_role') {
    throw new Error('invalid_supabase_server_key: use a server-only secret or legacy service_role key')
  }
  return key
}
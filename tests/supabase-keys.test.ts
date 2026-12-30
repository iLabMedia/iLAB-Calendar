import assert from 'node:assert/strict'
import test from 'node:test'
import { browserSupabaseKey, serverSupabaseKey } from '../src/lib/supabase-keys.js'

const jwt = (role: string) => `fixture.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.fixture`

test('browser prefers publishable key and supports a legacy anon key', () => {
  assert.equal(browserSupabaseKey(' sb_publishable_fixture ', jwt('anon')), 'sb_publishable_fixture')
  assert.equal(browserSupabaseKey('', jwt('anon')), jwt('anon'))
  assert.equal(browserSupabaseKey(undefined, undefined), '')
})

test('browser build rejects either privileged key even when unused as a fallback', () => {
  assert.throws(() => browserSupabaseKey('sb_secret_fixture', ''), /browser_key/)
  assert.throws(() => browserSupabaseKey('sb_publishable_fixture', jwt('service_role')), /browser_key/)
})

test('server prefers secret key and accepts legacy server credentials during rollout', () => {
  assert.equal(serverSupabaseKey('sb_secret_fixture', jwt('service_role')), 'sb_secret_fixture')
  assert.equal(serverSupabaseKey('', jwt('service_role')), jwt('service_role'))
  assert.equal(serverSupabaseKey('', '', jwt('service_role')), jwt('service_role'))
})

test('server refuses public credentials and fails on missing credentials', () => {
  assert.throws(() => serverSupabaseKey('sb_publishable_fixture'), /server_key/)
  assert.throws(() => serverSupabaseKey('', jwt('anon')), /server_key/)
  assert.throws(() => serverSupabaseKey(), /missing_supabase_server_key/)
})

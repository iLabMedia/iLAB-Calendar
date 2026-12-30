import assert from 'node:assert/strict'
import test from 'node:test'
import { createClient } from '@supabase/supabase-js'
import { fetchScheduleRows } from '../src/lib/schedule-pagination.js'

type Row = { id: string; start_date: string }
const rows: Row[] = Array.from({ length: 2347 }, (_, i) => ({
  id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
  start_date: i % 3 === 0 ? '2027-01-25' : '2026-12-31',
}))

function mockSupabase(input: Row[], cap: number, failAt?: number) {
  let requests = 0
  return createClient('https://test.invalid', 'fake-test-key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: async (request) => {
      const url = new URL(request instanceof Request ? request.url : String(request))
      assert.equal(url.pathname, '/rest/v1/schedules')
      assert.equal(url.searchParams.get('order'), 'id.asc')
      if (++requests === failAt) return Response.json({ code: 'XX000', message: 'simulated DB error' }, { status: 500 })
      const id = url.searchParams.get('id')
      const page = input.filter(row => !id || row.id > id.slice(3)).slice(0, Math.min(cap, Number(url.searchParams.get('limit') || cap)))
      return Response.json(page)
    } },
  })
}

test('2,000건을 넘어도 최신 일정까지 중복·누락 없이 조회한다', async () => {
  const all = await fetchScheduleRows(mockSupabase(rows, 2000))
  const expected = [...rows].sort((a, b) => a.start_date.localeCompare(b.start_date) || a.id.localeCompare(b.id))
  assert.deepEqual(all, expected)
})

test('API 한도가 페이지 크기보다 낮아도 빈 페이지까지 계속 조회한다', async () => {
  const all = await fetchScheduleRows(mockSupabase(rows.slice(0, 12), 4))
  assert.equal(all.length, 12)
  assert.equal(new Set(all.map(row => row.id)).size, 12)
})

test('빈 일정 테이블은 빈 목록을 반환한다', async () => {
  assert.deepEqual(await fetchScheduleRows(mockSupabase([], 2000)), [])
})

test('중간 페이지가 실패하면 일부 목록을 성공으로 반환하지 않는다', async () => {
  await assert.rejects(fetchScheduleRows(mockSupabase(rows, 2000, 2)), { code: 'XX000' })
})

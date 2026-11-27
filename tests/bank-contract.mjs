import assert from 'node:assert/strict'
import { ask } from '../engine.mjs'
import { painPoints } from '../data/pain-points.mjs'

const defaultDate = '2026-11-19'
const labels = { supported: 'answered', clarify: 'clarify', 'out-of-scope': 'unavailable' }
const ids = new Set()
const failures = []

for (const item of painPoints) {
  assert(!ids.has(item.id), '重复的题目 ID：' + item.id)
  ids.add(item.id)
  const result = ask(item.question, { date: item.date ?? defaultDate, topic: item.topic === 'scope' ? undefined : item.topic })
  const citationIds = new Set(result.citations.map(citation => citation.id))
  const absent = (item.evidence ?? []).filter(id => !citationIds.has(id))
  if (result.status !== labels[item.status] || absent.length) {
    failures.push({ id: item.id, expected: labels[item.status], status: result.status, absent, citations: [...citationIds] })
  }
}

assert.equal(failures.length, 0, JSON.stringify(failures, null, 2))
console.log(painPoints.length + ' 道题库问法已核对覆盖状态和声明的条款 ID。')

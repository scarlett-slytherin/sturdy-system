import { ask, documents, policies } from './engine.mjs'

const summaries = new Map(documents.flatMap(document => document.sections.map(section => [section.id, section.summary])))

export async function askWithModel(question, options, provider, fetcher = globalThis.fetch) {
  const result = ask(question, options)
  const fallback = { ...result, generation: 'evidence' }
  if (!provider || result.status !== 'answered' || result.tool) return fallback

  const { candidates, queryDate } = result.trace
  const available = new Map(candidates.map(candidate => [candidate.id, candidate]))
  const mandatory = new Set(result.citations.map(citation => citation.id))
  const input = {
    question,
    taxPeriod: queryDate,
    requiredIds: [...mandatory],
    evidence: candidates.map(({ id, heading, excerpt, from, to }) => ({ id, heading, excerpt, from, to }))
  }
  try {
    const response = await fetcher(provider.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(provider.token ? { Authorization: 'Bearer ' + provider.token } : {})
      },
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        model: provider.model,
        messages: [
          { role: 'system', content: policies.tuned.prompt + '\n生成步骤：从证据中选择能直接回答问题的条款，并按回答顺序排列，保留所有 requiredIds。只输出 JSON 对象 {"evidenceIds":["条款 ID"]}，最多三项，条款 ID 必须在给出的证据中。' },
          { role: 'user', content: JSON.stringify(input) }
        ]
      })
    })
    if (!response.ok) return fallback
    const body = await response.json()
    const proposal = JSON.parse(body.choices[0].message.content).evidenceIds
    if (!Array.isArray(proposal) || proposal.length > 3 || !proposal.every(id => available.has(id))) return fallback
    const ids = [...new Set(proposal)]
    if (![...mandatory].every(id => ids.includes(id))) return fallback
    return {
      ...result,
      generation: 'model',
      answer: ids.map((id, i) => summaries.get(id) + ' [' + (i + 1) + ']').join('\n\n'),
      citations: ids.map(id => available.get(id))
    }
  } catch {
    return fallback
  }
}


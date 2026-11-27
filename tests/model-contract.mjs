import assert from 'node:assert/strict';
import { ask, policies } from '../engine.mjs';
import { askWithModel } from '../model-answer.mjs';
import { evaluationDate } from './cases.mjs';

const question = '2026年小规模纳税人按月或按季申报，增值税起征点分别是多少？';
const options = { date: evaluationDate };
const provider = { url: 'https://mock.invalid/v1/chat/completions', model: 'mock-model', token: 'mock-token' };
const draft = ask(question, options);
assert.equal(draft.status, 'answered');

const required = draft.citations.map(citation => citation.id);
const mockResponse = content => ({ ok: true, json: async () => ({ choices: [{ message: { content } }] }) });
let calls = 0;

const validated = await askWithModel(question, options, provider, async (url, init) => {
  calls += 1;
  const { model, messages } = JSON.parse(init.body);
  assert.equal(url, provider.url);
  assert.equal(init.method, 'POST');
  assert.equal(model, provider.model);
  assert.equal(messages[0].role, 'system');
  assert.ok(messages[0].content.includes(policies.tuned.prompt));
  const context = JSON.parse(messages[1].content);
  assert.deepEqual(context.requiredIds, required);
  assert.equal(context.taxPeriod, draft.trace.queryDate);
  assert.deepEqual(context.evidence.map(entry => entry.id), draft.trace.candidates.map(entry => entry.id));
  return mockResponse(JSON.stringify({ evidenceIds: required, answer: '模拟模型的自由文本' }));
});
assert.equal(validated.generation, 'model');
assert.equal(validated.answer, draft.answer);
assert.deepEqual(validated.citations.map(citation => citation.id), required);

const badResponses = [
  async () => mockResponse(JSON.stringify({ evidenceIds: [...required, 'invented'] })),
  async () => mockResponse(JSON.stringify({ evidenceIds: [] })),
  async () => mockResponse('这不是 JSON'),
  async () => ({ ok: false }),
  async () => { throw new Error('模拟网络异常'); },
];
for (const respond of badResponses) {
  const response = await askWithModel(question, options, provider, respond);
  assert.equal(response.generation, 'evidence');
  assert.equal(response.answer, draft.answer);
}

const unexpectedCall = () => { calls += 1; throw new Error('不得请求模型'); };
const tool = await askWithModel(question, { ...options, mode: 'table', topic: 'vat' }, provider, unexpectedCall);
assert.equal(tool.tool?.type, 'table');
assert.equal(tool.generation, 'evidence');

const unsupported = await askWithModel('帮我写一首描写冬天的现代诗。', options, provider, unexpectedCall);
assert.equal(unsupported.status, 'unavailable');
assert.equal(unsupported.generation, 'evidence');

const unconfigured = await askWithModel(question, options, undefined, unexpectedCall);
assert.equal(unconfigured.generation, 'evidence');
assert.equal(calls, 1);
console.log('模型适配器 9 个模拟场景通过。');

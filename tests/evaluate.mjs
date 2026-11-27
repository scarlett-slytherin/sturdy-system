import { writeFile } from 'node:fs/promises';
import { ask } from '../engine.mjs';
import { cases, evaluationDate, sources } from './cases.mjs';
import { painpointCases, painpointSources } from './painpoint-cases.mjs';

const textForCheck = value => String(value ?? '').normalize('NFKC').replace(/[\s,，]/g, '');

function listMisses(expectedEvidence, entries) {
  return (expectedEvidence ?? []).filter(group => !group.some(id => entries.some(entry => entry.id === id)));
}

function checkClaims(issues, text, required, forbidden) {
  const normalized = textForCheck(text);
  for (const claim of required ?? []) {
    if (!claim.patterns.some(pattern => pattern.test(normalized))) issues.push(`缺少规则校验项：${claim.label}`);
  }
  for (const claim of forbidden ?? []) {
    if (claim.patterns.some(pattern => pattern.test(normalized))) issues.push(`命中错误规则：${claim.label}`);
  }
}

function checkTool(issues, spec, tool) {
  if ((tool?.type ?? null) !== (spec.tool ?? null)) {
    issues.push(`工具类型应为 ${spec.tool ?? '无'}，实际为 ${tool?.type ?? '无'}`);
    return;
  }
  if (tool?.type === 'table') {
    const expectedColumns = ['事项', '适用条件', '政策口径', '适用期限', '依据'];
    if (JSON.stringify(tool.columns) !== JSON.stringify(expectedColumns) || !tool.rows?.length ||
        !tool.rows.every(row => Array.isArray(row) && row.length === expectedColumns.length && row.every(cell => typeof cell === 'string' && cell.trim()))) {
      issues.push('表格列名、行宽或单元格不符合约定');
    }
    checkClaims(issues, tool.rows?.flat().join(' '), spec.toolClaims);
  }
  if (tool?.type === 'checklist') {
    const data = tool.data;
    const rowFields = ['项目', '标准', '已提供', '结果'];
    if (!data || typeof data.核对类型 !== 'string' || typeof data.税款所属期 !== 'string' || typeof data.核对结果 !== 'string' ||
        !Array.isArray(data.依据) || !data.依据.length || !Array.isArray(data.核对项目) || data.核对项目.length !== 4 ||
        !data.核对项目.every(row => rowFields.every(field => Object.hasOwn(row, field)))) {
      issues.push('结构化表单缺少约定字段或核对项');
    }
    checkClaims(issues, JSON.stringify(data), spec.toolClaims);
    for (const [name, provided, verdict] of spec.toolRows ?? []) {
      const row = data?.核对项目?.find(item => item.项目 === name);
      if (row?.已提供 !== provided || row?.结果 !== verdict) issues.push(`核对项 ${name} 应解析为 ${provided}，判定为 ${verdict}`);
    }
  }
}

function evaluate(spec, variant) {
  const { id, group, question, expected, refs } = spec;
  const base = { id, group, question, expected, refs, variant };
  try {
    const result = ask(question, { date: evaluationDate, variant, mode: spec.mode, topic: spec.topic });
    const { status, answer, trace, tool, citations = [] } = result;
    const candidates = trace?.candidates ?? [];
    const expectedStatuses = [spec.status].flat();
    const statusPass = expectedStatuses.includes(status);
    const issues = [];
    if (!statusPass) issues.push(`状态应为 ${expectedStatuses.join(' 或 ')}，实际为 ${status}`);
    const expectedPeriod = spec.period ?? spec.year;
    if (expectedPeriod && !trace?.queryDate?.startsWith(expectedPeriod)) issues.push(`政策适用日期应对应 ${expectedPeriod}，实际为 ${trace?.queryDate ?? '无'}`);
    if (typeof answer !== 'string' || !answer.trim()) issues.push('回答为空');
    checkClaims(issues, answer, spec.claims, spec.forbidden);
    if (status === 'answered') checkClaims(issues, answer, spec.whenAnswered?.claims);
    checkTool(issues, spec, tool);

    const expectedCitations = spec.evidence ?? (status === 'answered' ? spec.whenAnswered?.evidence : undefined);
    const citationMisses = listMisses(expectedCitations, citations);
    const candidateMisses = listMisses(spec.evidence, candidates);
    if (citationMisses.length) issues.push(`缺少最终依据：${citationMisses.map(group => group.join(' 或 ')).join('、')}`);
    const queryDate = trace?.queryDate;
    for (const citation of citations) {
      if (!/^https:\/\//.test(citation.url ?? '')) issues.push(`引文 ${citation.id} 缺少 HTTPS 原文链接`);
      if (queryDate && ((citation.from && queryDate < citation.from) || (citation.to && queryDate > citation.to))) {
        issues.push(`引文 ${citation.id} 不适用于 ${queryDate}`);
      }
    }
    const retrievalPass = spec.evidence?.length && !spec.tool ? candidateMisses.length === 0 : null;

    return {
      ...base, pass: issues.length === 0, statusPass, retrievalPass, citationPass: spec.evidence ? citationMisses.length === 0 : null,
      issues, expectedStatuses, expectedCitations, status, answer, queryDate, tool: tool ?? null,
      topK: trace?.topK, candidateMisses: retrievalPass === null ? null : candidateMisses,
      candidates: candidates.map(({ id, heading, score }) => ({ id, heading, score })),
      citations: citations.map(({ id, heading, url, from, to }) => ({ id, heading, url, from, to })),
    };
  } catch (error) {
    return {
      ...base, pass: false, statusPass: false, retrievalPass: spec.evidence?.length && !spec.tool ? false : null,
      citationPass: spec.evidence ? false : null,
      issues: [`运行异常：${error instanceof Error ? error.message : String(error)}`],
    };
  }
}

function score(results, field) {
  const applicable = results.filter(result => typeof result[field] === 'boolean');
  const passed = applicable.filter(result => result[field]).length;
  return { passed, total: applicable.length };
}

function summarize(results) {
  const groups = [...new Set(results.map(result => result.group))];
  const retrievalCases = results.filter(result => typeof result.retrievalPass === 'boolean');
  return {
    response: score(results, 'pass'),
    status: score(results, 'statusPass'),
    retrieval: score(results, 'retrievalPass'),
    citations: score(results, 'citationPass'),
    meanCandidateSections: Number((retrievalCases.reduce((sum, result) => sum + (result.candidates?.length ?? 0), 0) / retrievalCases.length).toFixed(2)),
    byGroup: Object.fromEntries(groups.map(group => [group, score(results.filter(result => result.group === group), 'pass')])),
    failedCases: results.filter(result => !result.pass).map(({ id, issues }) => ({ id, issues })),
  };
}

const variants = ['baseline', 'tuned'];
const painpoints = process.argv.includes('--painpoints');
const suite = painpoints ? painpointCases : cases;
const outputName = painpoints ? 'painpoint-results' : 'results';
const evaluations = Object.fromEntries(variants.map(variant => [variant, suite.map(spec => evaluate(spec, variant))]));
const metrics = Object.fromEntries(variants.map(variant => [variant, summarize(evaluations[variant])]));
const report = { evaluationDate, sources: painpoints ? painpointSources : sources, metrics, evaluations };

const csvStatus = value => value === true ? '通过' : value === false ? '未通过' : '不适用';
const csvRows = [
  ['配置', '用例', '类别', '问题', '预期', '整体验证', '状态', '候选召回', '最终引用覆盖', '实际状态', '政策适用日期', '引用条款 ID', '未通过原因', '实际回答'],
  ...Object.values(evaluations).flat().map(result => [
    result.variant, result.id, result.group, result.question, result.expected,
    csvStatus(result.pass), csvStatus(result.statusPass), csvStatus(result.retrievalPass), csvStatus(result.citationPass),
    result.status, result.queryDate, result.citations?.map(citation => citation.id).join('、'), result.issues.join('；'), result.answer,
  ]),
];
const csv = csvRows.map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n');
await writeFile(new URL(`./${outputName}.csv`, import.meta.url), '\uFEFF' + csv + '\r\n', 'utf8');
await writeFile(new URL(`./${outputName}.json`, import.meta.url), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(metrics, null, 2));

if (process.argv.includes('--check') && metrics.tuned.response.passed !== metrics.tuned.response.total) process.exitCode = 1;

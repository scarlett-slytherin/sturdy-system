const elements = {
  composer: document.querySelector('#composer'),
  question: document.querySelector('#question'),
  topic: document.querySelector('#topic'),
  date: document.querySelector('#query-date'),
  dateAuto: document.querySelector('#date-auto'),
  clearDate: document.querySelector('#clear-date'),
  send: document.querySelector('#send'),
  newChat: document.querySelector('#new-chat'),
  examples: [...document.querySelectorAll('[data-question]')],
  welcome: document.querySelector('#welcome'),
  messages: document.querySelector('#messages'),
  chatScroll: document.querySelector('#chat-scroll'),
  viewTitle: document.querySelector('#view-title'),
  bankQuery: document.querySelector('#bank-query'),
  bankStatus: document.querySelector('#bank-status'),
  bankTopics: document.querySelector('#bank-topics'),
  bankCount: document.querySelector('#bank-count'),
  bankList: document.querySelector('#bank-list'),
  bankMore: document.querySelector('#bank-more'),
  sourceDescription: document.querySelector('#source-description'),
  sourceList: document.querySelector('#source-list'),
  sourceQuery: document.querySelector('#source-query'),
  toolResult: document.querySelector('#tool-result'),
  corpusCount: document.querySelector('#corpus-count'),
};

const viewNames = { chat: '政策问答', questions: '实务问题库', sources: '政策来源', tools: '工具箱' };
const responseNames = { answered: '政策回答', clarify: '需要补充信息', unavailable: '暂缺适用依据' };
const topicNames = { vat: '增值税', eit: '企业所得税', pit: '个人所得税', local: '六税两费', rd: '研发费用', scope: '其他' };
const bankStatusNames = { supported: '有库内依据', clarify: '需补充信息', 'out-of-scope': '暂缺政策依据' };
const modelEndpoint = document.querySelector('meta[name="tax-model-endpoint"]')?.content;
let engine;
let painPoints;
let bankTopic = '';
const limitPerPage = 12;
let bankLimit = limitPerPage;
let activeRequest;
let referenceGroup = 0;

function node(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

function externalLink(linkText, href, className) {
  const link = node('a', className, linkText);
  if (/^https?:\/\//i.test(href)) {
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  return link;
}

function setView(focusHeading = false) {
  const requestedView = location.hash.slice(1);
  const view = Object.hasOwn(viewNames, requestedView) ? requestedView : 'chat';
  elements.viewTitle.textContent = viewNames[view];

  for (const [name, label] of Object.entries(viewNames)) {
    const panel = document.querySelector(`#view-${name}`);
    panel.hidden = name !== view;
    const link = document.querySelector(`[data-view="${name}"]`);
    if (name === view) {
      link.setAttribute('aria-current', 'page');
      document.title = `${label} · 财税问答助手`;
      if (focusHeading && name !== 'chat') panel.querySelector('h1').focus({ preventScroll: true });
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function validity(from, to) {
  if (from && to) return `${from} 至 ${to}`;
  if (from) return `自 ${from} 起`;
  if (to) return `至 ${to}`;
  return '';
}

function searchKey(value) {
  return String(value ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

function syncDate() {
  elements.dateAuto.hidden = Boolean(elements.date.value);
  elements.clearDate.hidden = !elements.date.value;
}

function renderBankTopics() {
  const topics = [['', '全部领域'], ...Object.entries(topicNames)];
  for (const [value, name] of topics) {
    const button = node('button', 'topic-chip', name);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(value === bankTopic));
    button.addEventListener('click', () => {
      if (bankTopic === value) return;
      bankTopic = value;
      elements.bankTopics.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      resetBank();
    });
    elements.bankTopics.append(button);
  }
}

function renderBankEntry(item) {
  const card = node('article', 'bank-card');
  const meta = node('div', 'bank-card-meta');
  meta.append(node('span', 'topic-label', topicNames[item.topic]), node('span', `status-label status-${item.status}`, bankStatusNames[item.status]));
  if (item.date) {
    const date = node('time', 'bank-date', item.date);
    date.dateTime = item.date;
    meta.append(date);
  }
  card.append(meta, node('h2', '', item.question));
  if (item.scenario) card.append(node('p', 'bank-scenario', item.scenario));
  if (item.why) {
    const challenge = node('p', 'bank-difficulty');
    challenge.append(node('strong', '', '难点'), document.createTextNode(item.why));
    card.append(challenge);
  }

  const button = node('button', 'secondary-button ask-bank', '用此题提问');
  button.type = 'button';
  button.disabled = Boolean(activeRequest);
  button.addEventListener('click', () => {
    if (activeRequest) return;
    elements.date.value = item.date ?? '';
    syncDate();
    elements.topic.value = '';
    location.hash = 'chat';
    setView();
    document.querySelector('#main').focus({ preventScroll: true });
    void submitQuestion(item.question);
  });
  card.append(button);
  return card;
}

function renderBank() {
  const query = searchKey(elements.bankQuery.value);
  const status = elements.bankStatus.value;
  const matching = (painPoints ?? []).filter(item => {
    if ((bankTopic && item.topic !== bankTopic) || (status && item.status !== status)) return false;
    const text = [item.question, item.scenario, item.why, topicNames[item.topic], item.date].map(searchKey);
    return text.some(value => value.includes(query));
  });
  const shown = matching.slice(0, bankLimit);
  elements.bankCount.textContent = shown.length < matching.length ? `找到 ${matching.length} 道，已显示 ${shown.length} 道` : `共 ${matching.length} 道问题`;
  elements.bankList.replaceChildren(...shown.map(renderBankEntry));
  elements.bankMore.hidden = shown.length === matching.length;

  if (!shown.length) {
    const message = painPoints ? '没有找到匹配的问题。试试其他关键词或清除筛选。' : '题库暂时无法载入，请刷新页面后重试。';
    elements.bankList.append(node('p', 'empty-list', message));
  }
}

function resetBank() {
  bankLimit = limitPerPage;
  renderBank();
}

function renderSources() {
  const query = searchKey(elements.sourceQuery.value);
  elements.sourceList.replaceChildren();
  const documents = engine?.documents ?? [];
  const documentCount = documents.length;
  const chunkCount = documents.reduce((total, item) => total + item.sections.length, 0);

  if (engine) {
    elements.corpusCount.textContent = `${documentCount} 份文件 · ${chunkCount} 个条款片段`;
    elements.sourceDescription.textContent = `已收录 ${documentCount} 份官方文件和 ${chunkCount} 个可检索条款片段。`;
  }

  for (const item of documents) {
    const sectionTerms = item.sections.flatMap(section => [section.heading, ...(section.keywords ?? [])]);
    const searchText = searchKey([item.title, item.number, item.issuer, ...sectionTerms].join(' '));
    if (!searchText.includes(query)) continue;

    const card = node('article', 'source-entry');
    const metadata = [item.issuer, item.number, item.published && `发布于 ${item.published}`].filter(Boolean).join(' · ');
    card.append(node('h2', '', item.title), node('p', 'source-meta', metadata));

    const details = node('details');
    details.append(node('summary', '', `查看 ${item.sections.length} 个收录条款`));
    const list = node('ul');
    for (const section of item.sections) {
      const entry = node('li');
      entry.append(node('strong', '', section.heading));
      const dates = validity(section.from, section.to);
      if (dates) entry.append(node('span', 'coverage-date', `适用期 ${dates}`));
      entry.append(node('p', '', section.text));
      list.append(entry);
    }
    details.append(list);
    card.append(details, externalLink('查阅官方原文', item.url, 'official-link'));
    elements.sourceList.append(card);
  }

  if (elements.sourceList.childElementCount === 0) {
    const message = engine ? '未找到匹配文件。可尝试更短的关键词。' : '知识库暂时无法载入，请刷新页面后重试。';
    elements.sourceList.append(node('p', 'empty-list', message));
  }
}

function appendCitationReferences(copy, answer, citations, key) {
  let start = 0;
  for (const match of answer.matchAll(/\[(\d+)\]/g)) {
    const citationIndex = Number(match[1]);
    if (citationIndex < 1 || citationIndex > citations.length) continue;
    copy.append(document.createTextNode(answer.slice(start, match.index)));
    const reference = node('button', 'answer-ref', match[0]);
    reference.type = 'button';
    reference.setAttribute('aria-label', `查看政策依据 ${citationIndex}`);
    reference.addEventListener('click', () => {
      const citation = document.getElementById(`evidence-${key}-${citationIndex}`);
      const excerpt = citation?.querySelector('details');
      if (excerpt) excerpt.open = true;
      citation?.focus({ preventScroll: true });
      citation?.scrollIntoView({ block: 'nearest' });
    });
    copy.append(reference);
    start = match.index + match[0].length;
  }
  copy.append(document.createTextNode(answer.slice(start)));
}

function renderCitation(citation, index, key) {
  const card = node('article', 'citation');
  card.id = `evidence-${key}-${index + 1}`;
  card.tabIndex = -1;
  const header = node('div', 'citation-header');
  const body = node('div', 'citation-body');
  body.append(node('h4', 'citation-title', citation.title));
  const metadata = [citation.number, citation.heading].filter(Boolean).join(' · ');
  if (metadata) body.append(node('p', 'citation-meta', metadata));
  const dates = validity(citation.from, citation.to);
  if (dates) body.append(node('p', 'coverage-date', `适用期 ${dates}`));
  header.append(node('span', 'citation-number', `[${index + 1}]`), body);
  card.append(header);

  const actions = node('div', 'citation-actions');
  actions.append(externalLink('查阅官方原文', citation.url, 'official-link'));
  if (citation.excerpt) {
    const details = node('details', 'citation-details');
    details.append(node('summary', '', '查看条款摘要'), node('p', 'citation-excerpt', citation.excerpt));
    actions.append(details);
  }
  body.append(actions);
  return card;
}

function renderTrace(trace) {
  const details = node('details', 'trace');
  details.append(node('summary', '', '查看检索过程'));
  const chunkingLabels = { clause: '按条款', fixed: '固定长度' };
  const chunking = chunkingLabels[trace.chunking] ?? trace.chunking;
  const settings = [chunking && `切片 ${chunking}`, Number.isFinite(trace.topK) && `召回上限 ${trace.topK}`, trace.tool && `工具 ${trace.tool}`].filter(Boolean);
  if (settings.length) details.append(node('p', '', settings.join(' · ')));

  if (!trace.candidates?.length) {
    const note = trace.tool ? '工具按适用日期读取政策数据，依据见上方。' : '没有满足条件的候选条款。';
    details.append(node('p', '', note));
    return details;
  }

  const list = node('ul');
  for (const candidate of trace.candidates) {
    const score = Number.isFinite(candidate.score) ? ` · 检索分 ${candidate.score.toFixed(2)}` : '';
    const candidateTitle = [candidate.number || candidate.title, candidate.heading].filter(Boolean).join(' · ');
    list.append(node('li', '', candidateTitle + score));
  }
  details.append(list);
  return details;
}

function renderTable(tool, citations, key) {
  const wrap = node('div', 'table-wrap');
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-label', '小微企业税收优惠参数表');
  const table = node('table', 'result-table');
  const head = table.createTHead().insertRow();
  for (const value of tool.columns) {
    const heading = node('th', '', value);
    heading.scope = 'col';
    head.append(heading);
  }
  const body = table.createTBody();
  for (const values of tool.rows) {
    const row = body.insertRow();
    for (const value of values) appendCitationReferences(row.insertCell(), String(value ?? '—'), citations, key);
  }
  wrap.append(table);
  return wrap;
}

function downloadChecklist(json) {
  const url = URL.createObjectURL(new Blob([json, '\n'], { type: 'application/json;charset=utf-8' }));
  const link = node('a');
  link.href = url;
  link.download = '小型微利企业资格核对单.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderTool(tool, citations, key) {
  const panel = node('section', 'tool-output');
  if (tool.type === 'table') {
    panel.append(node('h3', '', '税收优惠参数表'), renderTable(tool, citations, key));
  } else if (tool.type === 'checklist') {
    const json = JSON.stringify(tool.data, null, 2);
    const download = node('button', 'download', '下载 JSON 核对单');
    download.type = 'button';
    download.addEventListener('click', () => downloadChecklist(json));
    panel.append(node('h3', '', '小型微利企业资格核对单'), node('pre', 'json', json), download);
  }
  return panel;
}

function renderResponse(result) {
  const key = ++referenceGroup;
  const citations = result.citations ?? [];
  const response = node('article', 'response');
  response.dataset.status = result.status;
  const heading = node('header', 'response-heading');
  heading.append(node('h2', '', responseNames[result.status] ?? '政策回答'));
  if (result.trace?.queryDate) {
    const date = node('time', 'response-date', `适用日期 ${result.trace.queryDate}`);
    date.dateTime = result.trace.queryDate;
    heading.append(date);
  }
  if (result.generation === 'model') heading.append(node('span', 'response-mode', '模型辅助选证'));
  const copy = node('p', 'answer-copy');
  appendCitationReferences(copy, String(result.answer), citations, key);
  response.append(heading, copy);

  if (result.tool) response.append(renderTool(result.tool, citations, key));
  if (citations.length) {
    const evidence = node('section');
    evidence.append(node('h3', '', `政策依据（${citations.length}）`));
    const list = node('div', 'citations');
    citations.forEach((citation, index) => list.append(renderCitation(citation, index, key)));
    evidence.append(list);
    response.append(evidence);
  }
  if (result.trace) response.append(renderTrace(result.trace));
  return response;
}

function setBusy(busy) {
  elements.send.disabled = busy;
  for (const example of elements.examples) example.disabled = busy;
  for (const button of elements.bankList.querySelectorAll('button')) button.disabled = busy;
}

async function getAnswer(question, options, signal) {
  if (modelEndpoint && !options.mode) {
    try {
      const response = await fetch(modelEndpoint, {
        method: 'POST',
        signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, options }),
      });
      if (response.ok) {
        const result = await response.json();
        if (typeof result?.answer === 'string' && Object.hasOwn(responseNames, result.status)) return result;
      }
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  return engine.ask(question, options);
}

async function submitQuestion(rawQuestion, mode, inTools = false) {
  const question = rawQuestion.trim();
  if (!question || activeRequest) return;
  const controller = new AbortController();
  activeRequest = controller;
  setBusy(true);
  const target = inTools ? elements.toolResult : elements.messages;
  if (inTools) {
    target.replaceChildren();
  } else {
    elements.question.value = '';
    elements.welcome.hidden = true;
    const message = node('div', 'question-turn');
    message.append(node('p', '', question));
    target.append(message);
  }

  const loading = node('p', 'empty-list', '正在检索适用条款…');
  target.append(loading);
  if (!inTools) elements.chatScroll.scrollTop = elements.chatScroll.scrollHeight;
  try {
    const options = {
      date: elements.date.value || undefined,
      topic: inTools || mode ? undefined : elements.topic.value || undefined,
      mode,
    };
    if (!engine) throw new Error('Knowledge base unavailable');
    const result = await getAnswer(question, options, controller.signal);
    if (controller.signal.aborted) return;
    const response = renderResponse(result);
    loading.replaceWith(response);
    response.tabIndex = -1;
    if (!inTools && !document.querySelector('#view-chat').hidden) {
      const scroll = elements.chatScroll;
      const responseTop = response.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
      scroll.scrollTop = Math.max(0, responseTop - 66);
    }
  } catch {
    if (!controller.signal.aborted) loading.textContent = '目前无法完成查询。请刷新页面后重试。';
  } finally {
    if (activeRequest === controller) {
      activeRequest = undefined;
      setBusy(false);
    }
  }
}

elements.composer.addEventListener('submit', event => {
  event.preventDefault();
  void submitQuestion(elements.question.value);
});
elements.question.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  if (elements.question.value.trim() && !activeRequest) elements.composer.requestSubmit();
});
elements.newChat.addEventListener('click', () => {
  if (activeRequest) {
    activeRequest.abort();
    activeRequest = undefined;
    elements.toolResult.replaceChildren();
  }
  setBusy(false);
  elements.messages.replaceChildren();
  elements.welcome.hidden = false;
  elements.question.value = '';
  elements.topic.value = '';
  location.hash = 'chat';
  setView();
  elements.chatScroll.scrollTop = 0;
  elements.question.focus({ preventScroll: true });
});

for (const example of elements.examples) {
  example.addEventListener('click', () => {
    void submitQuestion(example.dataset.question, example.dataset.mode, example.classList.contains('tool-trigger'));
  });
}
elements.sourceQuery.addEventListener('input', renderSources);
elements.bankQuery.addEventListener('input', resetBank);
elements.bankStatus.addEventListener('change', resetBank);
elements.bankMore.addEventListener('click', () => {
  const firstNewIndex = bankLimit;
  bankLimit += limitPerPage;
  renderBank();
  const firstNew = elements.bankList.children[firstNewIndex];
  if (firstNew) {
    firstNew.tabIndex = -1;
    firstNew.focus();
  }
});
elements.date.addEventListener('input', syncDate);
elements.clearDate.addEventListener('click', () => {
  elements.date.value = '';
  syncDate();
  elements.date.focus();
});
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('#main').focus();
});
window.addEventListener('hashchange', () => setView(true));

setView();
syncDate();
renderBankTopics();
setBusy(true);
const [engineModule, bankModule] = await Promise.allSettled([import('./engine.mjs'), import('./data/pain-points.mjs')]);
if (engineModule.status === 'fulfilled') engine = engineModule.value;
else elements.corpusCount.textContent = '知识库载入失败';
if (bankModule.status === 'fulfilled') painPoints = bankModule.value.painPoints;
setBusy(false);
renderSources();
renderBank();

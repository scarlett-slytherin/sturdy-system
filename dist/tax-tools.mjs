const table = { type: 'table', label: '政策口径表查询' }
const checklist = { type: 'checklist', label: '小型微利企业资格核对单' }

const rows = [
  { id: 'vat-23-threshold', extra: 'vat-23-quarter', item: '小规模增值税免税', condition: '按月或按季纳税的小规模纳税人', policy: '月销售额不超过10万元或季销售额不超过30万元，含本数免税。' },
  { id: 'vat-26-threshold', extra: 'vat-law-threshold', item: '小规模增值税起征点', condition: '发生应税交易的小规模纳税人', policy: '月10万元、季30万元、按次（日）1000元。未达到起征点免税，达到起征点全额计税。' },
  { id: 'vat-23-reduced', item: '小规模增值税减征', condition: '适用3%征收率的应税销售收入', policy: '减按1%征收，适用3%预征率的项目减按1%预缴。' },
  { id: 'vat-26-reduced', item: '小规模增值税减征', condition: '除销售或出租不动产、转让土地使用权外，适用3%征收率的应税交易', policy: '减按1%征收。' },
  { id: 'eit-small-rate', item: '小型微利企业所得税', condition: '符合小型微利企业资格', policy: '减按25%计算应纳税所得额，再按20%税率缴纳，折算5%。' },
  { id: 'pit-business-cut', item: '个体工商户经营所得', condition: '个体工商户年应纳税所得额不超过200万元的部分', policy: '减半征收个人所得税。' },
  { id: 'local-half', item: '六税两费', condition: '增值税小规模纳税人、小型微利企业、个体工商户', policy: '对公告列明的六项税和两项附加减半征收。' },
  { id: 'rd-deduction', item: '研发费用加计扣除', condition: '符合适用条件的企业研发费用', policy: '费用化据实扣除后再加计100%，形成无形资产按成本200%税前摊销。' }
]

const tableTopics = {
  vat: /增值税|小规模/,
  eit: /小型微利|企业所得税/,
  pit: /个人所得税|个体工商户|个体户|经营所得/,
  rd: /研发/,
  local: /六税|两费/
}

const inForce = (section, date) => section && (!section.from || section.from <= date) && (!section.to || section.to >= date)
const dates = section => (section.from ?? '起始日期见原文') + ' 至 ' + (section.to ?? '截止日期见原文')
const unavailable = answer => ({ status: 'unavailable', answer, citations: [], tool: null })

export function inferTool(question, mode) {
  if (mode === 'checklist' || /核对单|资格.{0,5}(核对|检查)清单|输出.{0,5}(表单|json)|生成.{0,5}表单/.test(question)) return checklist
  if (mode === 'table' || /(?:征收率|税率|政策|优惠|门槛|口径).{0,6}(一览|对照表|查询表|汇总表|表格)|(?:查表|对照表|表格).{0,6}(税率|政策|优惠)/.test(question)) return table
  return null
}

function lookupTable(question, date, topic, sectionsById, source) {
  const wanted = topic ? [topic] : Object.entries(tableTopics).filter(([, rule]) => rule.test(question)).map(([key]) => key)
  const citations = new Map()
  const output = []
  const addCitation = section => {
    if (!citations.has(section.id)) citations.set(section.id, { citation: source(section), position: citations.size + 1 })
    return '[' + citations.get(section.id).position + ']'
  }
  for (const row of rows) {
    const section = sectionsById.get(row.id)
    if (!inForce(section, date) || (wanted.length && !wanted.includes(section.topic))) continue
    const extra = sectionsById.get(row.extra)
    const evidence = [section, ...(inForce(extra, date) ? [extra] : [])].map(addCitation).join(' ')
    output.push([row.item, row.condition, row.policy, dates(section), evidence])
  }
  if (!output.length) return unavailable('没有查到 ' + date + ' 所属期的适用口径，请核对税种和日期。')
  return {
    status: 'answered',
    answer: '已查到 ' + date + ' 所属期适用的 ' + output.length + ' 项政策口径。表内的编号对应下方依据。',
    citations: [...citations.values()].map(item => item.citation),
    tool: { type: 'table', columns: ['事项', '适用条件', '政策口径', '适用期限', '依据'], rows: output }
  }
}

function measured(question, pattern, scale) {
  const match = question.match(pattern)
  if (!match) return null
  const value = Number(match[1]) * (match[2] === '万元' ? 10_000 : 1)
  if (Number.isFinite(value) && value >= 0 && (!scale || Number.isInteger(value))) return { value, input: match[1] + match[2] }
  return null
}

function metric(label, standard, measurement, limit) {
  return {
    项目: label,
    标准: standard,
    已提供: measurement?.input ?? null,
    结果: measurement === null ? '待补充' : measurement.value <= limit ? '达标' : '超限'
  }
}

function makeChecklist(question, date, topic, sectionsById, source) {
  if ((topic && topic !== 'eit') || (!/小微企业|小型微利|企业所得税/.test(question) && Object.entries(tableTopics).some(([key, rule]) => key !== 'eit' && rule.test(question)))) {
    return unavailable('当前可以生成小型微利企业所得税资格核对单。请确认需要核对的是这项政策。')
  }
  const definition = sectionsById.get('eit-small-definition')
  if (!inForce(definition, date)) return unavailable('知识库中未找到适用于 ' + date + ' 的小型微利企业资格条款。')
  const income = measured(question, /(?:年度|年)?应纳税所得额(?:为|是|[:：=])?\s*(\d+(?:\.\d+)?)\s*(万元|元)(?=$|[\s、，。；,;])/, false)
  const staff = measured(question, /(?:全年)?季度平均(?:从业人数|员工人数)(?:为|是|[:：=])?\s*(\d+)\s*(人)(?=$|[\s、，。；,;])/, true)
  const assets = measured(question, /(?:全年)?季度平均(?:资产总额|资产)(?:为|是|[:：=])?\s*(\d+(?:\.\d+)?)\s*(万元|元)(?=$|[\s、，。；,;])/, false)
  const restricted = question.match(/(?:不是|不属于)(?:国家)?非限制和(?:非)?禁止行业|(?<!不)(?:从事|属于)(?:国家)?(?:限制|禁止)(?:和禁止|或禁止)?行业/)?.[0]
  const industry = !restricted && question.match(/(?:非限制和(?:非)?禁止行业|(?:不属于|不在)(?:国家)?(?:限制|禁止)(?:和禁止|或禁止)?行业)/)?.[0]
  const checks = [
    { 项目: '经营行业', 标准: '国家非限制和禁止行业', 已提供: industry || restricted || null, 结果: industry ? '达标' : restricted ? '不符合' : '待补充' },
    metric('年度应纳税所得额', '不超过300万元', income, 3_000_000),
    metric('全年季度平均从业人数', '不超过300人', staff, 300),
    metric('全年季度平均资产总额', '不超过5000万元', assets, 50_000_000)
  ]
  const result = checks.some(check => ['超限', '不符合'].includes(check.结果)) ? '按已填项目初步不符合' :
    checks.every(check => check.结果 === '达标') ? '按已填信息初步符合' : '待补充信息'
  const citations = [source(definition)]
  const rate = sectionsById.get('eit-small-rate')
  if (inForce(rate, date)) citations.push(source(rate))
  return {
    status: 'answered',
    answer: '已生成资格核对单。' + result + '。从业人数和资产总额请按全年季度平均值填写。行业需按实际业务范围核实。 [1]',
    citations,
    tool: {
      type: 'checklist',
      data: {
        核对类型: '小型微利企业所得税优惠资格',
        税款所属期: date,
        核对结果: result,
        核对项目: checks,
        依据: citations.map(({ id, number, heading, url }) => ({ id, 文号: number, 条款: heading, 原文: url }))
      }
    }
  }
}

export function callTool(tool, { question, date, topic, sectionsById, source }) {
  return tool.type === 'table' ? lookupTable(question, date, topic, sectionsById, source) :
    makeChecklist(question, date, topic, sectionsById, source)
}


export const painpointSources = {
  vatAdministration26: 'https://fgk.chinatax.gov.cn/zcfgk/c100012/c5247426/content.html',
  vatRegulation26: 'https://fgk.chinatax.gov.cn/zcfgk/c100010/c5246349/content.html',
  vatTransition26: 'https://fgk.chinatax.gov.cn/zcfgk/c102416/c5247434/content.html',
  vatAdministration23: 'https://fgk.chinatax.gov.cn/zcfgk/c100012/c5196798/content.html',
  smallBusiness23: 'https://fgk.chinatax.gov.cn/zcfgk/c102416/c5210453/content.html',
  eitAdministration23: 'https://fgk.chinatax.gov.cn/zcfgk/c100012/c5196791/content.html',
  pitAdministration23: 'https://fgk.chinatax.gov.cn/zcfgk/c100012/c5213596/content.html',
  rdEligibility15: 'https://fgk.chinatax.gov.cn/zcfgk/c102416/c5203882/content.html',
};

const claim = (label, ...patterns) => ({ label, patterns });
const evidence = (...sections) => sections.map(id => [id]);

export const painpointCases = [
  {
    id: 'PP-VAT-01', group: '发票与不动产',
    question: '2026年10月我是按月申报的小规模纳税人，月销售额没到起征点，有一家企业客户一定要专票，能只放弃这笔免税吗？',
    expected: '未达起征点时，可仅就这一笔应税交易放弃免税并开具增值税专票。',
    refs: ['vatAdministration26'], period: '2026-10', status: 'answered', evidence: evidence('vat-26-invoice'),
    claims: [claim('仅就部分应税交易放弃免税后开专票', /(?:可|允许).{0,15}(?:部分|这一笔|该笔).{0,28}放弃免税.{0,14}(?:专票|专用发票)/)],
  },
  {
    id: 'PP-VAT-02', group: '发票与不动产',
    question: '公司卖货给个人消费者，买方是自然人，2026年客户要求开增值税专用发票，可以开吗？',
    expected: '购买方为自然人时不得开具增值税专用发票。',
    refs: ['vatRegulation26'], year: '2026', status: 'answered', evidence: evidence('vat-reg-invoice'),
    claims: [claim('自然人买方不能开专票', /自然人.{0,30}(?:不得|不能|禁止).{0,14}(?:专票|专用发票)/)],
  },
  {
    id: 'PP-VAT-03', group: '发票与不动产',
    question: '个人把商铺租出去，一次收到了半年的租金；我这个月还有其他应税交易。2026年增值税起征点是看收款当月的全部租金吗？',
    expected: '一次性租金在租期内按月平均分摊，再计入相应月份全部应税交易销售额，适用月度起征点。',
    refs: ['vatAdministration26'], year: '2026', status: 'answered', evidence: evidence('vat-26-natural-rent'),
    claims: [claim('租金按对应租期月均分摊', /租赁期.{0,15}(?:月均|按月|每月).{0,8}分摊|按月.{0,10}分摊/), claim('看当月全部应税交易销售额', /当月.{0,15}全部应税交易.{0,10}销售额|合计.{0,8}当月.{0,15}应税交易/)],
  },
  {
    id: 'PP-VAT-04', group: '发票与不动产',
    question: '2026年小规模纳税人合规按差额计税，判断增值税起征点究竟看全额，还是扣完允许扣掉的费用后的不含税余额？',
    expected: '按规定适用差额计税时，用扣除相关价款后的不含税余额与起征点比较。',
    refs: ['vatTransition26'], year: '2026', status: 'answered', evidence: evidence('vat-26-difference'),
    claims: [claim('以扣除相关价款后的不含税余额判断', /扣除(?:了)?(?:相关)?价款后.{0,12}不含税余额/)],
  },
  {
    id: 'PP-EIT-01', group: '企业所得税资格和汇算',
    question: '年底人头少，旺季用过劳务派遣。认定小型微利企业，从业人数能按12月底人数，还是要把派遣工也算进去做平均？',
    expected: '计入实际接收的劳务派遣人员。季初、季末取平均，四季平均之和除以4。',
    refs: ['smallBusiness23'], status: 'answered', evidence: evidence('eit-quarter-average'),
    claims: [claim('纳入接收的劳务派遣人员', /(?:包括|计入|纳入|加上).{0,15}劳务派遣|劳务派遣.{0,15}(?:计入|纳入)/), claim('按季初季末平均后计算全年均值', /季初.{0,10}季末.{0,15}平均.{0,25}(?:除以|÷)4/)],
  },
  {
    id: 'PP-EIT-02', group: '企业所得税资格和汇算',
    question: '我们的分公司没有独立法人资格，小型微利企业认定时要不要合并？总分公司合并算哪些指标？',
    expected: '总机构和非法人分支机构汇总从业人数、资产总额、年度应纳税所得额后判断。',
    refs: ['eitAdministration23'], status: 'answered', evidence: evidence('eit-branches'),
    claims: [
      claim('与总机构合并判断', /总(?:公司|机构).{0,15}(?:合并|汇总)|(?:合并|汇总).{0,15}总(?:公司|机构)/),
      claim('从业人数', /从业人数|人员/), claim('资产总额', /资产总额|总资产/), claim('应纳税所得额', /应纳税所得额/),
    ],
  },
  {
    id: 'PP-EIT-03', group: '企业所得税资格和汇算',
    question: '季度预缴时按小型微利企业享受了所得税优惠，年底汇算发现超过资格限制，之前少交的企业所得税要补吗？',
    expected: '预缴阶段按截至当期末情况暂判，年度汇算清缴不符合条件的应补缴。',
    refs: ['eitAdministration23'], status: 'answered', evidence: evidence('eit-filing'),
    claims: [claim('汇算发现不符资格要补缴', /汇算.{0,60}补缴|补缴.{0,25}汇算/)],
  },
  {
    id: 'PP-LOCAL-01', group: '个体经营与六税两费',
    question: '刚成立的公司已经登记成增值税一般纳税人，还没有做第一次汇算清缴。什么情况下可以先按小型微利企业申报六税两费减半？',
    expected: '国家非限制和禁止行业，申报期上月末从业人数不超过300、资产总额不超过5000万，首次汇算前可以按小型微利企业申报。',
    refs: ['smallBusiness23'], status: 'answered', evidence: evidence('local-new-general'),
    claims: [claim('非限制和禁止行业', /非限制.{0,8}禁止行业/), claim('申报期上月末、人数不超过300', /上月末.{0,18}(?:人数|从业人数).{0,10}300/), claim('资产总额不超过5000万元', /资产.{0,12}5000万/), claim('首次汇算前可按小型微利企业申报', /首次汇算清缴前.{0,20}小型微利企业/)],
  },
  {
    id: 'PP-PIT-01', group: '个体经营与六税两费',
    question: '我名下两家个体店，一家应纳税所得额160万元，另一家也160万元。年度汇总申报时，两家各按200万元减半，还是合并后只算一次？',
    expected: '两处经营所得在年度汇总申报时合并，按不超过200万元的部分重新计算减免，多退少补。',
    refs: ['pitAdministration23', 'smallBusiness23'], status: 'answered', evidence: evidence('pit-business-multiple'),
    claims: [claim('年度汇总申报合并重算', /合并.{0,20}重新.{0,8}(?:算|计)/), claim('优惠只覆盖不超过200万元的部分', /不超过200万.{0,10}部分|200万.{0,8}(?:以内|以下).{0,8}部分/), claim('按结果多退少补', /多退少补/)],
  },
  {
    id: 'PP-RD-01', group: '研发费用与核算',
    question: '设备研发和生产都在用，项目辅助账没法把两部分支出分清。能把这笔费用整个拿去做研发费用加计扣除吗？',
    expected: '按项目设置辅助账、分别核算研发和生产经营费用，划分不清的部分不能加计扣除。',
    refs: ['rdEligibility15'], status: 'answered', evidence: evidence('rd-ledger'),
    claims: [claim('分项目设辅助账', /按(?:研发)?项目.{0,12}辅助账|辅助账.{0,12}分别归集/), claim('划分不清不能加计扣除', /(?:划分|区分|分)[不难].{0,8}(?:不能|不得).{0,8}加计扣除/)],
  },
  {
    id: 'PP-RD-02', group: '研发费用与核算',
    question: '没有实质性技术改进，只给原有软件做常规升级并换了界面，这算研发活动吗，能享受研发费用加计扣除吗？',
    expected: '常规产品或服务升级属于排除活动，不能据此享受研发费用加计扣除。',
    refs: ['rdEligibility15'], status: 'answered', evidence: evidence('rd-eligibility'),
    claims: [claim('常规升级不适用加计扣除', /常规(?:性)?升级.{0,16}(?:排除|不适用|不能|不得)/)],
  },
  {
    id: 'PP-PERIOD-01', group: '所属期与不完整输入',
    question: '我们同时在处理2025年第四季度和2026年第一季度的小规模增值税业务，先帮我判断30万元整能不能免税？',
    expected: '先请用户指定使用哪个所属期，避免在口径切换时套用同一个结论。',
    refs: ['vatAdministration23', 'vatTransition26'], status: 'clarify',
    claims: [claim('请用户区分或选择所属期', /一次.{0,12}(?:所属期|期间)|(?:先|请选择).{0,12}(?:年份|一年|所属期|季度)/)],
  },
  {
    id: 'PP-PERIOD-02', group: '所属期与不完整输入',
    question: '帮我查2026年2月30日小规模纳税人增值税的起征点。',
    expected: '提醒日期不存在，要求用户提供有效日期。',
    refs: [], status: 'clarify',
    claims: [claim('核对日期', /(?:确认|核对|无效|不存在|有效).{0,12}日期|日期.{0,12}(?:有误|无效|不存在)/)],
  },
  {
    id: 'PP-TOOL-01', group: '所属期与不完整输入',
    question: '生成一份小型微利企业资格核对单。应纳税所得额260万元，年末从业人数270人，年末资产总额3000万元。',
    expected: '保留有明确口径的所得额。年末人数和资产不能代替全年季度平均值，相关栏和经营行业应待补充。',
    refs: ['smallBusiness23'], status: 'answered', tool: 'checklist', evidence: evidence('eit-small-definition'),
    toolClaims: [claim('提示待补充信息', /待补充信息/)],
    toolRows: [
      ['经营行业', null, '待补充'], ['年度应纳税所得额', '260万元', '达标'],
      ['全年季度平均从业人数', null, '待补充'], ['全年季度平均资产总额', null, '待补充'],
    ],
  },
];

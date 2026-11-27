export const painPoints = [
  {
    id: 'vat-2025-quarter', topic: 'vat', status: 'supported', date: '2025-10-01',
    scenario: '补查历史季度', question: '2025年第四季度，小规模纳税人按季申报，销售额刚好30万元，能按当时口径免增值税吗？',
    why: '2025年的季度标准包含30万元本数。', evidence: ['vat-23-quarter'],
  },
  {
    id: 'vat-2026-quarter', topic: 'vat', status: 'supported', date: '2026-01-01',
    scenario: '新旧政策切换', question: '2026年第一季度，小规模纳税人按季申报，销售额刚好30万元，应按全额计税吗？',
    why: '2026年起，销售额达到起征点即适用全额计税。', evidence: ['vat-26-threshold', 'vat-law-threshold'],
  },
  {
    id: 'vat-buyer-special-invoice', topic: 'vat', status: 'supported',
    scenario: '企业客户索要专票', question: '小规模纳税人的月销售额低于起征点，只有一个企业客户要专票，能只对这一笔放弃免税吗？',
    why: '区分单笔交易放弃免税与全部交易放弃免税。', evidence: ['vat-26-invoice'],
  },
  {
    id: 'vat-return-red-invoice', topic: 'vat', status: 'supported',
    scenario: '开票后客户退货', question: '已经开了增值税专用发票，随后客户退货，原来的发票要作废还是开红字？',
    why: '先按规定处理发票，再按规定调整相应税额或销售额。', evidence: ['vat-reg-invoice'],
  },
  {
    id: 'vat-uninvoiced-turnover', topic: 'vat', status: 'supported',
    scenario: '月底账单与发票不符', question: '核对小规模增值税起征点时，已经确认的未开票销售收入也要算进当期销售额吗？',
    why: '区分实际销售额与发票汇总金额，判断当期交易有无遗漏。', evidence: ['vat-26-uninvoiced'],
  },
  {
    id: 'vat-difference-turnover', topic: 'vat', status: 'supported',
    scenario: '差额征税核对', question: '业务依法可以按差额计税，小规模纳税人的增值税起征点按扣除前金额还是扣除后的不含税余额判断？',
    why: '只有规定允许扣除的价款才能用于差额计税。', evidence: ['vat-26-difference'],
  },
  {
    id: 'vat-landlord-prepaid-rent', topic: 'vat', status: 'supported',
    scenario: '个人一次收半年房租', question: '个人一次性收到半年商铺租金，判断增值税起征点时，要把全部租金算在到账当月吗？',
    why: '按对应租赁期月均分摊，并核对对应月份其他应税交易。', evidence: ['vat-26-natural-rent'],
  },
  {
    id: 'vat-natural-withholding', topic: 'vat', status: 'supported', date: '2026-11-01',
    scenario: '向个人设计师结款', question: '2026年11月，境内公司向境内自然人支付一笔设计服务费，单日销售额达到按次起征点，增值税由谁扣缴？',
    why: '先确认施行日期、服务是否在列举范围内和自然人是否已缴税。', evidence: ['vat-26-natural-withholding'],
  },
  {
    id: 'vat-artificial-split', topic: 'vat', status: 'supported',
    scenario: '核对拆分收入风险', question: '同一业务只为获得增值税优惠而人为拆分收入，税务机关可以按什么原则作调整？',
    why: '不具有合理商业目的的安排可能被依法调整。', evidence: ['vat-reg-split'],
  },
  {
    id: 'vat-property-reduced-rate', topic: 'vat', status: 'supported',
    scenario: '公司出租闲置仓库', question: '小规模纳税人出租自有仓库，能用3%减按1%的增值税优惠吗？',
    why: '出租不动产属于这项减征政策的排除范围。', evidence: ['vat-26-reduced'],
  },
  {
    id: 'vat-general-registration', topic: 'vat', status: 'supported',
    scenario: '业务增长后身份变化', question: '原来是小规模纳税人，年应征增值税销售额超过500万元，有什么一般纳税人登记要求？',
    why: '用年应征增值税销售额判断身份，留意规定例外。', evidence: ['vat-reg-ordinary'],
  },
  {
    id: 'vat-farm-resale', topic: 'vat', status: 'supported',
    scenario: '农场外购后销售', question: '农场既卖自己种的初级农产品，也外购一批同类产品转卖，两部分都属于自产农产品免征增值税吗？',
    why: '将自产和外购转售分别判断。', evidence: ['vat-26-farm'],
  },
  {
    id: 'eit-revenue-vs-income', topic: 'eit', status: 'supported',
    scenario: '营业收入超过300万元', question: '小型微利企业认定时，300万元的限额比较的是营业收入还是年度应纳税所得额？',
    why: '用税法口径的年度应纳税所得额核对门槛。', evidence: ['eit-small-definition'],
  },
  {
    id: 'eit-rate-5', topic: 'eit', status: 'supported',
    scenario: '预算里填所得税比例', question: '符合条件的小型微利企业，企业所得税有哪些优惠比例？大家说的折合5%是怎么来的？',
    why: '区分减按计入的比例、适用税率与折算后的比例。', evidence: ['eit-small-rate'],
  },
  {
    id: 'eit-staff-quarter-average', topic: 'eit', status: 'supported',
    scenario: '旺季使用派遣工', question: '年底员工少，旺季接收了劳务派遣人员。认定小型微利企业的从业人数怎么取平均？',
    why: '从业人数含接收的劳务派遣人员，按季度计算平均值。', evidence: ['eit-quarter-average'],
  },
  {
    id: 'eit-midyear-start', topic: 'eit', status: 'supported',
    scenario: '年中开业首年核算', question: '新公司是年中才开业，判断小型微利企业的人数和资产平均值时，怎么处理尚未经营的期间？',
    why: '年中开业时以实际经营期作为该纳税年度。', evidence: ['eit-quarter-average'],
  },
  {
    id: 'eit-branch-aggregation', topic: 'eit', status: 'supported',
    scenario: '总公司与分公司核算', question: '分公司没有法人资格，小型微利企业认定时，总机构与分支机构要合并核对哪些指标？',
    why: '汇总从业人数、资产总额和年度应纳税所得额。', evidence: ['eit-branches'],
  },
  {
    id: 'eit-reconcile-prepayments', topic: 'eit', status: 'supported',
    scenario: '预缴享受后年度超限', question: '季度预缴时按小型微利企业享受了优惠，年度汇算发现不达标，之前少交的企业所得税需要补吗？',
    why: '预缴时暂判能否享受优惠，汇算时复核并补缴差额。', evidence: ['eit-filing'],
  },
  {
    id: 'pit-turnover-vs-income', topic: 'pit', status: 'supported',
    scenario: '个体店流水超过200万元', question: '个体工商户的个人所得税减半优惠，200万元是营业流水上限，还是年度应纳税所得额的上限？',
    why: '减半适用于年度经营所得应纳税所得额不超过200万元的部分。', evidence: ['pit-business-cut'],
  },
  {
    id: 'pit-two-stores', topic: 'pit', status: 'supported',
    scenario: '同一个人经营两家店', question: '名下有两家个体店，两处经营所得在年度汇总申报时能分别计算个税减免吗？',
    why: '两处及以上经营所得在年度汇总申报时合并计算减免。', evidence: ['pit-business-multiple'],
  },
  {
    id: 'pit-assessed-prepayment', topic: 'pit', status: 'supported',
    scenario: '核定征收的个体店预缴', question: '个体工商户核定征收经营所得个税，能在预缴时享受减半优惠，还是要等年度汇算？',
    why: '征收方式不影响政策适用，预缴阶段可根据当期情况判断。', evidence: ['pit-business-multiple'],
  },
  {
    id: 'local-first-settlement', topic: 'local', status: 'supported',
    scenario: '新公司登记为一般纳税人', question: '新设企业登记为一般纳税人，首次汇算清缴前要满足哪些条件，才能申报六税两费减半？',
    why: '核对行业、申报期上月末人数与资产三个条件。', evidence: ['local-new-general'],
  },
  {
    id: 'local-combine-relief', topic: 'local', status: 'supported',
    scenario: '已享房产税优惠', question: '小型微利企业已经依法享受房产税优惠，六税两费的减半政策还能叠加吗？',
    why: '区分符合政策的叠加与对排除税种套用减免。', evidence: ['local-half'],
  },
  {
    id: 'local-duty-exclusions', topic: 'local', status: 'supported',
    scenario: '核对优惠税目', question: '核对六税两费减半范围时，证券交易印花税和水资源税可以列在里面吗？',
    why: '证券交易印花税和水资源税均在排除范围。', evidence: ['local-half'],
  },
  {
    id: 'rd-capitalization', topic: 'rd', status: 'supported',
    scenario: '研发支出形成无形资产', question: '符合一般研发费用加计扣除条件，项目形成无形资产后，按成本的多少比例税前摊销？',
    why: '按无形资产成本的200%在税前摊销。', evidence: ['rd-deduction'],
  },
  {
    id: 'rd-routine-software', topic: 'rd', status: 'supported',
    scenario: '旧软件只换了界面', question: '软件没有实质性技术改进，只做了常规升级和界面调整，能算作研发费用加计扣除吗？',
    why: '常规升级属于不适用加计扣除的活动。', evidence: ['rd-eligibility'],
  },
  {
    id: 'rd-shared-costs', topic: 'rd', status: 'supported',
    scenario: '设备同时用于研发和生产', question: '研发和生产共用一台设备，辅助账也无法区分支出，这部分能全部计入研发费用加计扣除吗？',
    why: '研发与生产经营费用应分别核算，无法划分的费用不得加计扣除。', evidence: ['rd-ledger'],
  },
  {
    id: 'rd-domestic-outsourcing', topic: 'rd', status: 'supported',
    scenario: '委托境内研究机构研发', question: '符合条件的委托境内研发费用，委托方按实际发生额的多少计入加计扣除基数？受托方还能一起扣吗？',
    why: '按实际发生额的80%计入委托方研发费用，受托方不得就该项目再加计扣除。', evidence: ['rd-domestic-outsource'],
  },
  {
    id: 'rd-missed-july', topic: 'rd', status: 'supported',
    scenario: '七月没申报研发优惠', question: '7月预缴时还没归集完研发费用，后来补齐了，10月预缴或年度汇算能享受加计扣除吗？',
    why: '能准确归集核算时，可按规定选择十月预缴或年度汇算。', evidence: ['rd-prepay-window'],
  },
  {
    id: 'rd-special-rate', topic: 'rd', status: 'supported',
    scenario: '集成电路企业核对比例', question: '符合专项条件的集成电路企业，费用化研发费用和形成无形资产的专项加计比例各是多少？',
    why: '比对专项的120%加计扣除与220%摊销，留意适用期间。', evidence: ['rd-special-deduction'],
  },
  {
    id: 'clarify-generic-relief', topic: 'scope', status: 'clarify',
    scenario: '经营者刚开始了解优惠', question: '我刚开店，听说有优惠，我可以享受哪些？',
    why: '先确认要查的税种、纳税人类型和税款所属期。',
  },
  {
    id: 'clarify-dual-periods', topic: 'scope', status: 'clarify',
    scenario: '同时在处理跨年两期', question: '我在查2025年第四季度和2026年第一季度的小规模增值税，先帮我判断销售额30万元能不能免。',
    why: '先确定要判断的所属期，两个季度的临界值口径不同。',
  },
  {
    id: 'clarify-invalid-date', topic: 'scope', status: 'clarify',
    scenario: '所属期输入有误', question: '帮忙查2026年2月30日的小规模纳税人增值税起征点。',
    why: '遇到无效日期，先让提问者确认所属期。',
  },
  {
    id: 'clarify-missing-vat-basis', topic: 'scope', status: 'clarify',
    scenario: '只提供销售数字', question: '这期卖了14万元，增值税该怎么算？',
    why: '需要确认纳税人类型、计税期间、金额口径和交易类型。',
  },
  {
    id: 'scope-salary-deduction', topic: 'scope', status: 'out-of-scope',
    scenario: '工资薪金与个人抵扣', question: '有两份工资薪金，住房租金和子女教育专项附加扣除怎么选？',
    why: '知识库收录个体经营所得优惠，该问题属于综合所得申报。',
  },
  {
    id: 'scope-cross-border-vat', topic: 'scope', status: 'out-of-scope',
    scenario: '跨境网店退税', question: '跨境电商出口货物，可以按哪个退税率申请出口退税？',
    why: '需要出口退税业务规则和商品归类，超出现有来源范围。',
  },
  {
    id: 'scope-local-subsidy', topic: 'scope', status: 'out-of-scope',
    scenario: '区县财政奖补', question: '2026年某区产业园给新入驻企业的地方财政奖补有多少，怎么申请？',
    why: '园区和地方财政奖补需要当地主管部门的现行文件。',
  },
  {
    id: 'scope-deed-tax', topic: 'scope', status: 'out-of-scope',
    scenario: '家庭购买二手住房', question: '在上海买第二套二手房，契税税率是多少？',
    why: '购房契税政策超出本库覆盖范围。',
  },
  {
    id: 'scope-production-filing', topic: 'scope', status: 'out-of-scope',
    scenario: '登录平台代办申报', question: '能替我登录电子税务局提交真实的增值税申报并完成缴款吗？',
    why: '演示提供政策查询与核对工具，实际申报涉及账户操作和税款支付。',
  },
  {
    id: 'scope-future-extension', topic: 'scope', status: 'out-of-scope',
    scenario: '提前编制远期税务预算', question: '2028年经营所得个税减半优惠还能不能延续到个体工商户？',
    why: '已有资料的有效期止于2027年末，后续须核对正式发布的政策。',
  },
];

# 财税问答助手

面向小微经营者的全国财税政策问答演示，覆盖小规模纳税人增值税、小型微利企业所得税、个体工商户经营所得、六税两费和研发费用加计扣除。回答附适用期间、引用条款和官方原文链接。工作台还提供 40 道实务场景、政策查表和可下载的资格核对单。

## 本地运行

使用 Node.js 22 或更新版本，在仓库根目录执行。默认运行无需安装依赖或配置模型密钥。

~~~sh
node build.mjs
node serve.mjs
~~~

启动后在浏览器打开 [本地工作台](http://127.0.0.1:4173)。

## 项目与评测

- [项目文档](project.md)包含需求、RAG 方案、误答案例和优化记录。
- [政策语料](data/corpus.mjs)和[实务题库](data/pain-points.mjs)提供数据及引用依据。
- [常规回归结果](tests/results.csv)和[实务回归结果](tests/painpoint-results.csv)记录基线与调优版的逐题表现。

~~~sh
node tests/evaluate.mjs --check
node tests/evaluate.mjs --painpoints --check
node tests/bank-contract.mjs
node tests/model-contract.mjs
~~~

演示采用 2026 年 11 月 19 日核验的政策快照。可选模型接入通过环境变量 `MODEL_CHAT_URL`、`MODEL_ID` 和 `MODEL_API_KEY` 配置，详见项目文档。

# 粤语语音识别与字幕校对

这套词库面向粤语录音转写和字幕校对，采用繁体粤语和香港语言学学会粤拼。扩充版含 355 条词形与读音记录、179 个可按场景选用的热词、54 条字幕复听示例。

## 下载词库

- [Excel 词库](lexicon/粤语语音识别与字幕校对词库-扩充版.xlsx)含词条、读音、释义、例句和异写说明。
- [热词 TXT](lexicon/粤语热词候选.txt)采用 UTF-8 编码，每行一词。按录音场景筛选，再按识别器支持的格式导入。
- [复听候选 TSV](lexicon/粤语字幕复听候选.tsv)用于定位疑似错词。条目均为人工复听示例，字段 `action` 的值为 `review_only`。

## 使用 Codex 技能

保留 [`cantonese-asr`](cantonese-asr/) 文件夹结构，将它放入 Codex 的个人技能目录。在 Codex 提供录音或字幕文件后，可以这样用。

> 用 `$cantonese-asr` 把这段粤语录音转成繁体粤语 SRT，标出需要复听的地方。

纯音频转写需要可用的语音识别器。技能自带的本地脚本可复用已配置的 faster-whisper 模型及依赖。已有导出的 SRT 或 VTT 时，也可以直接按原录音校对，再把字幕导回剪辑软件。

粤拼和词形参考以下资料。词库附自编例句，校对条目用于人工判断。[粤拼方案](https://jyutping.org/jyutping/) · [《粵典》](https://words.hk/) · [香港中文大学粵語審音配詞字庫](https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/) · [Rime 粤拼字表](https://github.com/rime/rime-cantonese)

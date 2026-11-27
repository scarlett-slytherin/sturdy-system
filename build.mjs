import { copyFile, mkdir } from 'node:fs/promises'

const path = name => new URL(name, import.meta.url)
await mkdir(path('./dist/data/'), { recursive: true })
for (const name of ['engine.mjs', 'tax-tools.mjs', 'data/corpus.mjs', 'data/pain-points.mjs', 'project.md',
  'tests/results.csv', 'tests/painpoint-results.csv']) {
  await copyFile(path('./' + name), path('./dist/' + name.replace(/^tests\//, '')))
}


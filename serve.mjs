import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { askWithModel } from './model-answer.mjs'

const port = Number(process.env.TAX_DEMO_PORT ?? 4173)
const origin = 'http://127.0.0.1:' + port
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/app.mjs', ['app.mjs', 'text/javascript']],
  ['/engine.mjs', ['engine.mjs', 'text/javascript']],
  ['/tax-tools.mjs', ['tax-tools.mjs', 'text/javascript']],
  ['/data/corpus.mjs', ['data/corpus.mjs', 'text/javascript']],
  ['/data/pain-points.mjs', ['data/pain-points.mjs', 'text/javascript']],
  ['/project.md', ['project.md', 'text/markdown']],
  ['/results.csv', ['results.csv', 'text/csv']],
  ['/painpoint-results.csv', ['painpoint-results.csv', 'text/csv']]
])

function modelConfig() {
  const { MODEL_CHAT_URL: endpoint, MODEL_ID: model, MODEL_API_KEY: token } = process.env
  if (!endpoint || !model) return null
  const url = new URL(endpoint)
  const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  if (!(url.protocol === 'https:' || (url.protocol === 'http:' && loopback)) || url.username || url.password) {
    throw new Error('模型 API 地址需使用 HTTPS。本机端点可以使用 HTTP。')
  }
  return { url, model, token }
}

const provider = modelConfig()

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(body))
}

async function serveAsk(request, response) {
  if (request.headers.origin !== origin || !request.headers['content-type']?.startsWith('application/json')) {
    json(response, 403, { error: '仅接受演示页面发起的请求。' })
    return
  }
  const buffers = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > 8192) {
      json(response, 413, { error: '问题太长。' })
      return
    }
    buffers.push(chunk)
  }
  let input
  try {
    input = JSON.parse(Buffer.concat(buffers))
  } catch {
    json(response, 400, { error: '请求格式不正确。' })
    return
  }
  if (typeof input?.question !== 'string' || input.question.length > 800) {
    json(response, 400, { error: '请输入 800 字以内的问题。' })
    return
  }
  const { date, topic, mode } = input.options ?? {}
  json(response, 200, await askWithModel(input.question, { date, topic, mode }, provider))
}

const server = createServer(async (request, response) => {
  const path = request.url?.split('?')[0]
  try {
    if (path === '/api/ask' && request.method === 'POST' && provider) {
      await serveAsk(request, response)
      return
    }
    const resource = files.get(path)
    if (!resource || !['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(404).end()
      return
    }
    const [filename, mime] = resource
    let body = await readFile(new URL('./dist/' + filename, import.meta.url))
    if (mime === 'text/html' && provider) {
      body = body.toString().replace('</head>', '<meta name="tax-model-endpoint" content="/api/ask"></head>')
    }
    response.writeHead(200, {
      'Content-Type': mime + '; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store'
    })
    response.end(request.method === 'HEAD' ? undefined : body)
  } catch {
    if (!response.headersSent) response.writeHead(404)
    response.end()
  }
})

server.listen(port, '127.0.0.1', () => console.log('Local: ' + origin))


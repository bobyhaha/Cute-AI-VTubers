'use strict'
// Run after node build.cjs. Exercise the production request handler and real
// dist bytes without opening a socket or changing the process environment.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const root = path.resolve(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'serve.cjs'), 'utf8')
const pages = [
  ['Festival-Stage.html', ['/', '/index.html', '/Festival-Stage.html']],
  ['Afterglow.html', ['/afterglow', '/afterglow/', '/Afterglow.html']],
  ['Rice-Rush.html', ['/rice', '/rice/', '/Rice-Rush.html']]
].map(([name, routes]) => {
  const bytes = fs.readFileSync(path.join(root, 'dist', name))
  assert(bytes.length > 0, 'Empty page '+name)
  return {name, routes, bytes}
})

function mockServer(env, expectedPort) {
  let handler, listening = false
  const http = {
    createServer(fn) {
      assert.equal(handler, undefined)
      handler = fn
      return {
        listen(port, host, ready) {
          assert(!listening)
          assert.equal(host, '127.0.0.1')
          assert.equal(port, expectedPort)
          listening = true
          ready?.()
        }
      }
    }
  }
  vm.runInNewContext(source, {
    __dirname: root, process: {env}, console: {log(){}},
    require(name) {
      if (name === 'node:http') return http
      assert.equal(name, 'node:fs')
      return fs
    }
  }, {filename:'serve.cjs'})
  assert(listening, 'The server did not call listen()')
  return handler
}

let checked = 0
for (const [env, port] of [[{}, 4317], [{PORT:'7229'}, 7229]]) {
  const handle = mockServer(env, port)
  function test(host, method, url, expectedStatus, page) {
    const label = method+' '+url+' host='+host
    let status, headers, ended = false
    const chunks = []
    const res = {
      writeHead(code, fields={}) {
        assert.equal(status, undefined, label)
        status = code
        headers = fields
      },
      write(chunk) {
        assert(!ended, label)
        if (chunk != null) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      },
      end(chunk) {
        this.write(chunk)
        ended = true
      }
    }
    handle({url, method, headers:host === undefined ? {} : {host}}, res)
    assert(ended, 'Unfinished response for '+label)
    assert.equal(status, expectedStatus, label)
    const body = chunks.length === 1 ? chunks[0] : Buffer.concat(chunks)
    if (page) {
      assert.equal(headers['Content-Type'], 'text/html; charset=utf-8', label)
      assert.equal(Number(headers['Content-Length']), page.bytes.length, label)
      assert.equal(headers['Cache-Control'], 'no-store', label)
      assert.equal(headers['X-Content-Type-Options'], 'nosniff', label)
      assert.equal(headers['Permissions-Policy'], 'camera=(self), microphone=(self)', label)
    }
    if (page && method === 'GET') {
      assert(body.equals(page.bytes), label+' should serve '+page.name+' byte-for-byte')
    } else {
      assert.equal(body.length, 0, label+' should have no body')
    }
    checked++
  }

  const local = '127.0.0.1:'+port
  for (const host of [local, 'localhost:'+port]) {
    for (const page of pages) {
      for (const route of page.routes) {
        for (const method of ['GET','HEAD']) {
          test(host, method, route, 200, page)
          test(host, method, route+'?v=2&path=/other', 200, page)
        }
        for (const method of ['POST','PUT','PATCH','DELETE','OPTIONS','TRACE']) {
          test(host, method, route, 404)
        }
      }
    }
    for (const route of ['/unknown', '/dist/Festival-Stage.html', '/serve.cjs',
      '/src/studio.js', '/../package.json', '/%2e%2e/serve.cjs', '//rice',
      '/rice/other', '/afterglow.html', '/bad?redirect=/']) {
      for (const method of ['GET','HEAD']) test(host, method, route, 404)
    }
  }
  for (const host of [undefined, '', 'localhost', '127.0.0.1', 'localhost:'+(port+1),
    '127.0.0.1:'+(port+1), '0.0.0.0:'+port, '[::1]:'+port, 'localhost.invalid:'+port,
    'example.invalid:'+port, 'localhost:'+port+'@example.invalid', local+', '+local]) {
    for (const method of ['GET','HEAD','POST']) {
      for (const route of ['/', '/rice', '/afterglow', '/unknown']) test(host, method, route, 403)
    }
  }
  console.log('PASS loopback binding, host allowlist, methods and routes on port', port)
}
console.log('PASS', checked, 'mock HTTP responses, all three dist pages verified')

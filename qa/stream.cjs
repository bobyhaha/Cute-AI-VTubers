'use strict';
// Run after node build.cjs. Run the actual embedded application in a synthetic
// window, with real Skia pixels, a manual animation clock and mock media devices.
// No network access, browser, physical devices, OBS installation or output files.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const {createCanvas, Image, Path2D} = require('@napi-rs/canvas')

const html = readFileSync(path.join(__dirname, '../dist/Festival-Stage.html'), 'utf8')
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([_, code], i) =>
  new vm.Script(code.replace('// TESTBRIDGE',
    'window.inspect = {o, get engine(){return engine}, get clean(){return clean}}'),
    {filename: 'bundle-' + i + '.js'}))
const origin = 'http://127.0.0.1:4317/'
const settle = () => new Promise(resolve => setImmediate(resolve))

function target(object) {
  const listeners = new Map()
  return Object.assign(object, {
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set())
      listeners.get(type).add(fn)
    },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn) },
    emit(type, args = {}) {
      const e = {type, target: object, currentTarget: object, preventDefault(){}, ...args}
      for (const fn of listeners.get(type) || []) fn(e)
      object['on' + type]?.(e)
    }
  })
}

class AudioContext {
  constructor() {
    target(this)
    this.state = 'running'
    this.sampleRate = 48000
  }
  async resume() { this.state = 'running' }
  async close() { this.state = 'closed' }
  createMediaStreamSource() { return {connect(){}, disconnect(){}} }
  createAnalyser() {
    return {
      frequencyBinCount: 512, disconnect(){},
      getFloatTimeDomainData(a) {
        for (let i=0; i<a.length; i++) a[i] = .04*Math.sin(.07*i)
      },
      getFloatFrequencyData(a) { a.fill(-90); a[10] = -18; a[34] = -29 }
    }
  }
}

async function run(hash, expected) {
  const doc = target({hidden: false})
  const elements = {}, buttons = [], videos = [], errors = [], requests = [], tracks = []
  const raf = new Map(), timers = new Map()
  let clock = 1000, sequence = 0

  function element(tag = 'div') {
    const classes = new Set()
    const node = target(tag === 'canvas' || tag === 'video' ? createCanvas(16,16) : {})
    Object.assign(node, {
      tagName: tag.toUpperCase(), dataset: {}, children: [], attributes: {},
      style: {setProperty(k,v){this[k]=v}}, textContent: '', value: '50', hidden: false,
      setAttribute(k,v) { this.attributes[k] = String(v) },
      getAttribute(k) { return this.attributes[k] },
      removeAttribute(k) { delete this.attributes[k] },
      classList: {
        add(...ks) { ks.forEach(k=>classes.add(k)) },
        remove(k) { classes.delete(k) },
        toggle(k, yes) { if (yes) classes.add(k); else classes.delete(k) },
        contains(k) { return classes.has(k) }
      },
      focus() { doc.activeElement = this },
      click() { if (!this.disabled) this.emit('click') },
      appendChild(child) { this.children.push(child) },
      append(...children) { this.children.push(...children) },
      prepend(child) { this.children.unshift(child); if(child.id) elements[child.id] = child },
      querySelector(q) { return elements[q] ??= element() },
      getBoundingClientRect() { return {left:0, top:0, width:716, height:540} }
    })
    if (tag === 'video') {
      node.width = 192
      node.height = 144
      Object.assign(node, {readyState:4, currentTime:0, videoWidth:192, videoHeight:144,
        async play(){}, pause(){}, load(){}})
      const ctx = node.getContext('2d')
      for (let y=0;y<9;y++) for (let x=0;x<12;x++) {
        ctx.fillStyle = 'hsl('+(y*65+x*24)+' 80% '+(22+(x*y)%45)+'%)'
        ctx.fillRect(x*16,y*16,16,16)
      }
      videos.push(node)
    }
    return node
  }

  const tags = /<(button|canvas|div|h1|h2|dialog|aside|section|input|span|p|article|h3|select|img|a)\b([^>]*?)>/g
  for (const [, tag, attrs] of html.matchAll(tags)) {
    const id = attrs.match(/\bid="([^"]+)"/)?.[1], action = attrs.match(/\bdata-a="([^"]+)"/)?.[1]
    if (!id && !action) continue
    const node = element(tag)
    node.hidden = /\bhidden\b/.test(attrs)
    if (id) { node.id = id; elements[id] = node }
    if (action) { node.dataset.a = action; buttons.push(node) }
  }
  Object.assign(doc, {
    body: element('body'), documentElement: element('html'), createElement: element,
    fonts: {ready: Promise.resolve()},
    getElementById(id) { assert(elements[id], 'Missing #'+id); return elements[id] },
    querySelectorAll(selector) { assert.equal(selector, '[data-a]'); return buttons },
    querySelector() { return {} }
  })

  const mediaDevices = {
    async getUserMedia(options) {
      const audio = Boolean(options.audio)
      assert.notEqual(audio, Boolean(options.video))
      requests.push(audio ? 'audio' : 'video')
      const track = target({readyState:'live', enabled:true, stop(){this.readyState='ended'}})
      tracks.push(track)
      return target({active:true, getTracks:()=>[track],
        getAudioTracks:()=>audio?[track]:[], getVideoTracks:()=>audio?[]:[track]})
    }
  }
  const view = target({
    document:doc, navigator:{mediaDevices}, Image, Path2D, Blob, AudioContext, URLSearchParams,
    location:{hash, href:origin+hash}, isSecureContext:true, scrollTo(){},
    devicePixelRatio:1, innerWidth:1120, innerHeight:735,
    console:{...console, error(e){errors.push(e)}}, performance:{now:()=>clock},
    requestAnimationFrame(fn) { raf.set(++sequence, fn); return sequence },
    cancelAnimationFrame(id) { raf.delete(id) },
    setTimeout(fn, delay) { timers.set(++sequence, {at:clock+delay, fn}); return sequence },
    clearTimeout(id) { timers.delete(id) }
  })
  view.window = view
  const context = vm.createContext(view)
  for (const script of scripts) script.runInContext(context)
  const model = view.inspect
  assert(model, 'The bundle is missing the studio test hook')
  for (let i=0; i<1000 && !model.engine && !errors.length; i++) {
    await new Promise(resolve=>setTimeout(resolve,10))
  }
  if (errors.length) throw errors[0]
  assert(model.engine, 'Studio did not start')

  function frame(dt = 34) {
    clock += dt
    for (const v of videos) v.currentTime += dt/1000
    for (const [id, t] of [...timers]) if (t.at <= clock && timers.delete(id)) t.fn()
    assert(raf.size, 'Animation stopped')
    for (const [id, fn] of [...raf]) if (raf.delete(id)) fn(clock)
    if (errors.length) throw errors[0]
  }
  function key(code) {
    for (const phase of ['keydown','keyup']) {
      view.emit(phase, {code, key:code.slice(-1), target:elements.stage})
    }
    frame()
  }
  function tap(action) {
    const button = buttons.find(b=>b.dataset.a === action)
    assert(button, 'Unknown action '+action)
    button.click()
    frame()
  }
  function pixels(canvas) {
    return canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
  }

  frame()
  const {app, stage, openFeed, obsLink, copyObs, groupBack} = elements
  const {o} = model
  assert(!app.hidden)
  assert.deepEqual(requests, [])
  if (expected) {
    const {a, b, portrait=false, green=false} = expected
    assert(model.clean && doc.body.classList.contains('clean'))
    assert.equal(o.demo, false)
    assert.equal(o.bg, green ? 'green' : 'clear')
    assert.equal(o.slots[0], a)
    if (b !== undefined) assert.equal(o.slots[1], b)
    assert.equal(o.cast, b !== undefined ? 'duo' : 'mio')
    assert.equal(o.portrait, portrait)
    const image = pixels(stage)
    if (green) assert.deepEqual([...image.slice(0,4)], [0,255,0,255])
    else assert.equal(image[3], 0)
    assert(image.some((v,i)=>i%4===3 && v>200 && image[i-3]>20), 'Empty avatar')
    key('KeyH')
    assert(!model.clean && !doc.body.classList.contains('clean'))
    assert.deepEqual(requests, [])
    console.log('PASS overlay', hash)
    return
  }

  // A blocked popup must leave the studio usable and both devices off.
  view.open = () => null
  tap('tab:track')
  openFeed.click()
  frame()
  assert.equal(openFeed.getAttribute('aria-pressed'), 'false')
  let output, sink, clipboard
  view.open = () => {
    output = {
      document: {
        body: {style:{}, appendChild(node) { sink=node; node.isConnected=true }},
        createElement:element
      },
      closed:false, close(){this.closed=true}
    }
    return output
  }
  tap('pair:stars')
  assert.equal(obsLink.value, origin+'#obs&a=23&duo&b=21&portrait')
  tap('cast:alpha')
  assert.equal(obsLink.value, origin+'#obs&a=21&portrait')
  tap('cast:mio')
  assert.equal(obsLink.value, origin+'#obs&a=23&portrait')
  view.navigator.clipboard = {async writeText(value){clipboard=value}}
  copyObs.click()
  await settle()
  assert.equal(clipboard, obsLink.value)
  key('KeyO')
  assert.equal(output.document.title, 'Pocket Stage Output')
  assert.equal(openFeed.getAttribute('aria-pressed'), 'true')
  assert.deepEqual(requests, [])
  assert.equal(sink.width, 1920)
  assert.equal(sink.height, 1080)
  const before = pixels(sink)
  assert.deepEqual([...before.slice(0,4)], [0,255,0,255])
  for (const action of ['mic','head']) { tap(action); await settle(); frame() }
  assert.deepEqual(requests, ['audio','video'])
  assert.equal(view.Head.status(), 'on')
  assert.equal(view.Voice.status(), 'on')
  assert(o.voice > .05)
  key('KeyQ')
  for (let i=0;i<11;i++) frame(47)
  assert.equal(o.bg, 'port')
  assert(!model.clean && sink.isConnected)
  const after = pixels(sink)
  assert.deepEqual([...after.slice(0,4)], [0,255,0,255])
  assert(after.some((v,i)=>before[i]!==v), 'Static output')
  key('KeyO')
  assert(output.closed)
  assert.equal(openFeed.getAttribute('aria-pressed'), 'false')
  openFeed.click()
  frame()
  output.closed = true
  frame(55)
  assert.equal(openFeed.getAttribute('aria-pressed'), 'false')
  openFeed.click()
  frame()
  groupBack.click()
  frame()
  assert(output.closed)
  assert(tracks.every(t=>t.readyState==='ended'))
  console.log('PASS popups, clipboard, 1080p green output, animation, mock mic/camera and cleanup')
}

async function main() {
  await run('#studio')
  await run('#obs&a=23&portrait', {a:23, portrait:true})
  await run('#obs&a=24&duo&b=25', {a:24, b:25})
  await run('#obs&a=26&green', {a:26, green:true})
  await run('#obs&a=bad', {a:0})
}
main().catch(error=>{console.error(error); process.exitCode=1})

import { embedUrl, isEmbedPage, originOf, sceneMessage } from './sceneGuard'

const ORIGIN = 'http://api.test:3001'

describe('scene guard', () => {
  it('takes the origin of the API address', () => {
    expect(originOf('http://api.test:3001')).toBe(ORIGIN)
    expect(originOf('http://API.test:3001/api/')).toBe(ORIGIN)
    expect(originOf('https://oursummer.app/api')).toBe('https://oursummer.app')
    expect(originOf(undefined)).toBeNull()
    expect(originOf('')).toBeNull()
    expect(originOf('file:///embed.html')).toBeNull()
    expect(originOf('javascript:alert(1)')).toBeNull()
  })

  it('loads the light embed page from that origin', () => {
    expect(embedUrl(ORIGIN)).toBe('http://api.test:3001/embed.html?theme=light')
  })

  it('lets the WebView load only the embed page of the API origin', () => {
    expect(isEmbedPage('http://api.test:3001/embed.html?theme=light', ORIGIN)).toBe(true)
    expect(isEmbedPage('http://api.test:3001/embed.html', ORIGIN)).toBe(true)
    expect(isEmbedPage('http://api.test:3001/embed.html#bench', ORIGIN)).toBe(true)
    expect(isEmbedPage('http://api.test:3001/', ORIGIN)).toBe(false)
    expect(isEmbedPage('http://api.test:3001/embed.html.evil', ORIGIN)).toBe(false)
    expect(isEmbedPage('http://api.test:3001/api/auth/me', ORIGIN)).toBe(false)
    expect(isEmbedPage('https://evil.example/embed.html', ORIGIN)).toBe(false)
    expect(isEmbedPage('http://api.test:3001@evil.example/embed.html', ORIGIN)).toBe(false)
    expect(isEmbedPage('http://api.test:30011/embed.html', ORIGIN)).toBe(false)
    expect(isEmbedPage('about:blank', ORIGIN)).toBe(false)
  })

  it('accepts scene messages only from the embed page, and only the types the scene sends', () => {
    const page = embedUrl(ORIGIN)
    expect(sceneMessage(page, '{"v":1,"type":"ready"}', ORIGIN)).toEqual({ v: 1, type: 'ready' })
    expect(sceneMessage(page, '{"v":1,"type":"pick","ref":{"item":"tray","instance":1}}', ORIGIN)).toEqual({
      v: 1,
      type: 'pick',
      ref: { item: 'tray', instance: 1 },
    })
    expect(sceneMessage(page, '{"v":1,"type":"pick-spot","spot":"table-left"}', ORIGIN)?.type).toBe('pick-spot')
    expect(sceneMessage(page, '{"v":1,"type":"error","message":"no WebGL"}', ORIGIN)?.type).toBe('error')
    expect(sceneMessage(page, '{"v":1,"type":"probe-result","id":2,"key":"tray#1"}', ORIGIN)).toEqual({ v: 1, type: 'probe-result', id: 2, key: 'tray#1' })
    // From another page or origin.
    expect(sceneMessage('https://evil.example/embed.html', '{"v":1,"type":"ready"}', ORIGIN)).toBeNull()
    expect(sceneMessage(undefined, '{"v":1,"type":"ready"}', ORIGIN)).toBeNull()
    // A message the app sends to the scene, echoed back.
    expect(sceneMessage(page, '{"v":1,"type":"look","key":"tray#1"}', ORIGIN)).toBeNull()
    expect(sceneMessage(page, '{"v":1,"type":"probe","id":1,"x":1,"y":1}', ORIGIN)).toBeNull()
    // Not a bridge message.
    expect(sceneMessage(page, 'hello', ORIGIN)).toBeNull()
    expect(sceneMessage(page, '{"v":2,"type":"ready"}', ORIGIN)).toBeNull()
  })
})

/**
 * 关于页检查（已和分类/专题统一：Hero 壳 + 右侧个人卡 + 文章式正文）
 *  - 顶部有 Hero（原画比例）、只存在一条导航
 *  - 右侧个人卡在，底色是灰面板（--profile-surface），不是白卡
 *  - 内容区与个人卡之间有 1px 通高细线
 *  - 正文来自 slug=about 的文章，markdown 渲染（h2 + 引用块）
 *  - 标题浅色墨字 / 深色下自动变亮
 * 用法：node scripts/smoke-about.cjs  可选 SMOKE_SHOT=<前缀>
 */
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const PORT = 9867
const BASE = 'http://127.0.0.1:5173'
const OUT = process.env.SMOKE_SHOT || ''
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const luminanceOf = (c) => {
  const m = (c || '').match(/[\d.]+/g)
  if (!m) return 255
  return (Number(m[0]) * 299 + Number(m[1]) * 587 + Number(m[2]) * 114) / 1000
}

let failures = 0
function check(label, ok, detail) {
  if (ok) console.log(`  [OK]   ${label}${detail ? '  → ' + detail : ''}`)
  else {
    failures += 1
    console.log(`  [MISS] ${label}${detail ? '  → ' + detail : ''}`)
  }
}

const PROBE = `(() => {
  const cs = (el) => (el ? getComputedStyle(el) : null)
  const hero = document.querySelector('.hero')
  const main = document.querySelector('.shell-main')
  const profile = document.querySelector('.profile')
  const body = document.querySelector('.about-body')
  const title = body ? body.querySelector('h2') : null
  const after = main ? getComputedStyle(main, '::after') : null
  const vh = window.innerHeight
  const rect = (el) => (el ? el.getBoundingClientRect() : null)
  const bodyRect = rect(body)
  return JSON.stringify({
    heroHeight: hero ? Math.round(hero.getBoundingClientRect().height) : 0,
    viewportHeight: vh,
    headerCount: document.querySelectorAll('.site-header').length,
    hasMain: !!main,
    hasProfile: !!profile,
    profileBg: profile ? cs(profile).backgroundColor : '',
    profileWidth: profile ? Math.round(profile.getBoundingClientRect().width) : 0,
    profileBorder: profile ? cs(profile).borderTopWidth : '',
    profileShadow: profile ? cs(profile).boxShadow : '',
    dividerWidth: after ? after.width : '',
    dividerColor: after ? after.backgroundColor : '',
    bodyRight: bodyRect ? Math.round(bodyRect.right) : 0,
    bodyWidth: bodyRect ? Math.round(bodyRect.width) : 0,
    headingCount: body ? body.querySelectorAll('h2').length : 0,
    quoteCount: body ? body.querySelectorAll('blockquote').length : 0,
    textLength: body ? body.textContent.trim().length : 0,
    titleColor: title ? cs(title).color : ''
  })
})()`

;(async () => {
  const profile = path.join(os.tmpdir(), 'dsh-smoke-about-' + Date.now())
  const proc = spawn(
    chrome,
    ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--window-size=1440,900',
      '--user-data-dir=' + profile, '--remote-debugging-port=' + PORT, 'about:blank'],
    { stdio: 'ignore' }
  )
  let wsUrl
  for (let i = 0; i < 50 && !wsUrl; i += 1) {
    await sleep(400)
    try {
      const l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json()
      wsUrl = l.find((t) => t.type === 'page')?.webSocketDebuggerUrl
    } catch {
      /* 等 chrome */
    }
  }
  const ws = new WebSocket(wsUrl)
  await new Promise((r) => (ws.onopen = r))
  let id = 0
  const pending = new Map()
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    }
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  await send('Page.enable')
  await send('Runtime.enable')
  const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value

  try {
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await send('Page.navigate', { url: BASE + '/about' })
    await sleep(1500)
    await evaluate(`localStorage.setItem('fcdzy_theme','light'); location.reload()`)
    await sleep(5000)

    const light = JSON.parse(await evaluate(PROBE))
    const heroRatio = light.viewportHeight ? light.heroHeight / light.viewportHeight : 0

    console.log('【需求 1】Hero 壳 + 唯一导航')
    check('顶部有 Hero', light.heroHeight > 300, `${light.heroHeight}px`)
    check('Hero 贴合原画比例（0.4547 宽高比，且不超 85% 视口）', heroRatio > 0.55 && heroRatio < 0.86, heroRatio.toFixed(3))
    check('全页只有一条导航', light.headerCount === 1, `${light.headerCount} 条`)

    console.log('\n【需求 2】右侧个人卡（灰面板，不是白卡）')
    check('个人卡存在', light.hasProfile)
    check('个人卡宽 260', light.profileWidth === 260, `${light.profileWidth}px`)
    check('个人卡有底色且不是纯白', luminanceOf(light.profileBg) < 250 && luminanceOf(light.profileBg) > 180, light.profileBg)
    check('个人卡无描边', light.profileBorder === '0px', light.profileBorder)
    check('个人卡无阴影', light.profileShadow === 'none', light.profileShadow)

    console.log('\n【需求 3】内容与个人卡之间有 1px 细线')
    check('细线存在', light.dividerWidth === '1px', light.dividerWidth)
    check('细线可见（非透明）', luminanceOf(light.dividerColor) < 250, light.dividerColor)

    console.log('\n【需求 4】正文来自 slug=about 的文章')
    check('正文容器存在', light.bodyWidth > 0, `${light.bodyWidth}px`)
    check('正文宽度在 600~860 之间', light.bodyWidth >= 600 && light.bodyWidth <= 860, `${light.bodyWidth}px`)
    check('正文有内容（> 50 字）', light.textLength > 50, `${light.textLength} 字`)
    check('渲染出小标题（h2 ≥ 1）', light.headingCount >= 1, `${light.headingCount} 个`)
    check('渲染出引用块（blockquote ≥ 1）', light.quoteCount >= 1, `${light.quoteCount} 个`)

    console.log('\n【需求 5】文字层级')
    check('正文首个小标题为墨色（浅色模式）', luminanceOf(light.titleColor) < 90, light.titleColor)

    if (OUT) {
      const s = await send('Page.captureScreenshot', { format: 'png' })
      fs.writeFileSync(`${OUT}-about.png`, Buffer.from(s.result.data, 'base64'))
      console.log('  saved', `${OUT}-about.png`)
    }

    console.log('\n【需求 6】深色模式')
    await evaluate(`localStorage.setItem('fcdzy_theme','dark'); location.reload()`)
    await sleep(4000)
    const dark = JSON.parse(await evaluate(PROBE))
    check('深色下正文小标题转为浅色', luminanceOf(dark.titleColor) > 150, dark.titleColor)
    check('深色下个人卡底色变化', dark.profileBg !== light.profileBg, `${light.profileBg} → ${dark.profileBg}`)
  } finally {
    proc.kill()
  }

  console.log(failures === 0 ? '\n关于页检查全部通过 ✅' : `\n共有 ${failures} 项未通过 ❌`)
  process.exit(failures === 0 ? 0 : 1)
})().catch((error) => {
  console.error('关于页检查失败:', error)
  process.exit(1)
})

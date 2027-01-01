import { useEffect, useRef, useState } from 'react'
import './App.css'

function Salt({ destination }) {
  const crystal = useRef(null)

  useEffect(() => {
    const node = crystal.current
    const svg = node.ownerSVGElement
    const target = destination.current
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    let frame

    function update() {
      const origin = svg.getBoundingClientRect()
      const end = target.getBoundingClientRect()
      const distance = Math.min(document.documentElement.scrollHeight - innerHeight,
        target.parentElement.getBoundingClientRect().top + scrollY)
      if (!motion.matches || distance <= 0) {
        node.removeAttribute('transform')
        target.removeAttribute('data-shared')
        return
      }
      target.setAttribute('data-shared', '')
      const t = Math.max(0, Math.min(1, scrollY / distance))
      const p = t * t * (3 - 2 * t)
      // Convert the destination into the illustration's 600-unit coordinate space.
      const unit = origin.width / 600
      const arc = Math.sin(Math.PI * p)
      const x = (end.left + end.width / 2 - origin.left) / unit - 306
      const y = (end.top + end.height / 2 - origin.top) / unit - 265
      const scale = 1 + (end.width / (300 * unit) - 1) * p
      const bend = Math.min(innerWidth * .27, 150) * arc / unit
      node.setAttribute('transform',
        `translate(${x * p + bend} ${y * p}) rotate(${arc * 28 - 13 * p}) scale(${scale})`)
    }

    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    motion.addEventListener('change', schedule)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      motion.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
    }
  }, [destination])

  return (
    <svg className="salt" viewBox="0 0 600 560" aria-hidden="true">
      <defs>
        <linearGradient id="ice" x2=".4" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#accaff" />
        </linearGradient>
        <linearGradient id="blue" x2=".8" y2=".8">
          <stop stopColor="#d4eaff" />
          <stop offset="1" stopColor="#6489e4" />
        </linearGradient>
        <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.6" fill="#92aff6"/>
        </pattern>
        <g id="grain" stroke="white" strokeWidth="5" strokeLinejoin="round">
          <path fill="url(#ice)" d="M0 -152 140 -80 0 -6 -140 -80Z"/>
          <path fill="url(#ice)" d="M-140 -80 0 -6V151L-140 74Z"/>
          <path fill="url(#blue)" d="M140 -80 0 -6V151L140 74Z"/>
          <g stroke="none">
            <path fill="#fff" opacity=".77" d="M-140 -80 -70 33 0 -6 -30 10 -70 33 -140 74ZM0 -152 0 -80 140 -80Z"/>
            <path fill="#91b4ff" opacity=".5" d="M-140 -80 0 -80 0 -152ZM0 151 -70 33 -140 74ZM140 -80 70 33 140 74Z"/>
            <path fill="#f4faff" opacity=".65" d="M0 -6 70 33 140 -80ZM0 151 70 33 140 74Z"/>
            <path fill="url(#dots)" opacity=".5" d="M-140 -80 -70 33 -140 74ZM0 151 70 33 140 74Z"/>
          </g>
          <path fill="none" stroke="#86a9fb" strokeWidth="4" d="M0 -152 140 -80V74L0 151 -140 74V-80Z"/>
          <path fill="none" opacity=".7" d="M-120 -55V62L-70 90M-109 -80 0 -135 47 -111M121 -46V56"/>
        </g>
        <path id="shine" d="M0 -28Q3 -3 22 0Q3 3 0 28Q-3 3 -22 0Q-3 -3 0 -28" />
        <g id="fish">
          <path fill="#91aff8" d="M0 0Q26 -30 58 -4L75 -14Q82 0 75 14L58 4Q26 30 0 0"/>
          <path fill="#dbeaff" d="M25 -11Q42 -11 51 0L25 10Q35 0 25 -11"/>
          <circle cx="16" cy="-2" r="3" fill="white"/>
        </g>
      </defs>
      <circle cx="304" cy="270" r="215" fill="url(#dots)" opacity=".24"/>
      <ellipse cx="300" cy="288" rx="286" ry="99" transform="rotate(-20 300 288)" fill="none" stroke="#a1bbff" strokeWidth="3" strokeDasharray="3 9" strokeLinecap="round"/>
      <g transform="translate(306 265)">
        <g ref={crystal}><use href="#grain" transform="rotate(13)" /></g>
      </g>
      <use href="#grain" transform="translate(486 105) rotate(-18) scale(.27)"/>
      <use href="#grain" transform="translate(130 418) rotate(-15) scale(.34)"/>
      <use href="#fish" transform="translate(49 212) rotate(16) scale(.77)"/>
      <use href="#fish" transform="translate(411 415) rotate(-19)"/>
      <use href="#fish" transform="translate(373 466) rotate(-12) scale(.56)"/>
      <path d="M133 58 149 88 184 91 159 116 165 151 133 135 102 151 107 116 82 91 117 88Z" fill="url(#dots)" stroke="#9eb9ff" strokeWidth="6" strokeLinejoin="round" transform="rotate(-12 133 104)"/>
      <g fill="#7096ed">
        <use href="#shine" x="508" y="328"/>
        <use href="#shine" transform="translate(249 454) scale(.62)"/>
        <use href="#shine" transform="translate(377 68) scale(.65)"/>
        <use href="#shine" x="252" y="271" fill="white"/>
      </g>
      <g fill="none" stroke="#b4ccff" strokeWidth="6">
        <circle cx="552" cy="218" r="11"/><circle cx="98" cy="298" r="9"/>
        <circle cx="318" cy="497" r="6"/>
      </g>
    </svg>
  )
}

function Sea() {
  return (
    <svg className="sea" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#e2ebff" d="M0 23C370 227 1010 194 1440 0V260H0Z"/>
      <path fill="#cedfff" d="M0 91C600 0 830 320 1440 51V260H0Z"/>
      <path fill="#b6ceff" d="M0 113C500 333 1070 30 1440 135V260H0Z"/>
      <path fill="none" stroke="white" strokeWidth="2" d="M0 133C500 353 1070 50 1440 155"/>
    </svg>
  )
}

const version = import.meta.env.VITE_SHIO_VERSION
let visitRequest

function VisitCount() {
  const [count, setCount] = useState(null)
  useEffect(() => {
    // Share one request across React StrictMode's repeated effects.
    visitRequest ??= fetch('/api/visits', {
      method: 'POST',
      headers: { 'X-Shio-Visit': '1' },
      credentials: 'omit',
      keepalive: true,
    }).then(response => response.ok ? response.json() : null).catch(() => null)
    visitRequest.then(data => {
      if (Number.isSafeInteger(data?.count) && data.count > 0) setCount(data.count)
    })
  }, [])
  return count === null ? null : (
    <span className="visits">累计访问 <b>{count.toLocaleString('zh-CN')}</b> 次</span>
  )
}

const updates = [
  ['v0.1.6', '2027-01-01', '主页支持静态预渲染', '即使浏览器尚未加载 JavaScript，也能阅读主页正文和更新日志。'],
  ['v0.1.5', '2027-01-01', '完善搜索信息与分享预览', '补充主页描述和站点地图，分享链接时可显示海盐晶体封面。'],
  ['v0.1.4', '2027-01-01', '页脚新增累计访问次数', '每次打开或刷新主页计一次，统计从本版上线时开始。'],
  ['v0.1.3', '2027-01-01', '主页新增更新日志', '从页首进入更新日志，展开版本范围即可查看每次更新。'],
  ['v0.1.2', '2027-01-01', '版本号自动更新', '每次发布前端改动，页脚都会显示对应的版本号。'],
  ['v0.1.1', '2027-01-01', '盐晶随页面滚动', '新增「支持 SHIO 计划」。向下滚动时，首屏的盐晶会落在标题上方。'],
  ['v0.1.1', '2026-12-31', '主页显示版本号', '页脚首次通过自动部署更新至 v0.1.1。'],
  ['v0.1', '2026-12-31', 'SHIO 主页上线', '海盐晶体、小鱼和海浪组成了第一版主页。'],
]

// Entries are ordered newest first, with one disclosure per major version.
const releases = new Map()
for (const [release, date, title, summary] of updates) {
  const major = release.split('.')[0]
  if (!releases.has(major)) releases.set(major, new Map())
  const group = releases.get(major)
  if (!group.has(release)) group.set(release, [])
  group.get(release).push({ date, title, summary })
}

function Changelog() {
  return (
    <section className="changelog" id="updates" aria-labelledby="updates-title">
      <h2 id="updates-title">更新日志</h2>
      {Array.from(releases, ([major, group]) => {
        const versions = [...group.keys()]
        return (
          <details key={major}>
            <summary>
              <b>{versions.length > 1 ? `${versions.at(-1)} – ${versions[0]}` : versions[0]}</b>
              <span>{versions.length} 个版本</span>
            </summary>
            <ol>
              {versions.map(release => (
                <li key={release}>
                  <b className="release">{release}</b>
                  <div>
                    {group.get(release).map(({ date, title, summary }) => (
                      <article key={title}>
                        <h3>{title}</h3>
                        {date ? <time dateTime={date}>{date}</time> : !version && <small>待发布</small>}
                        <p>{summary}</p>
                      </article>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </details>
        )
      })}
      <a href="#home">返回顶部 ↑</a>
    </section>
  )
}

export default function App() {
  const details = useRef(null)
  const destination = useRef(null)
  return (
    <>
      <main>
        <section className="hero" id="home">
          <Salt destination={destination} />
          <Sea />
          <header>
            <strong><img src="/favicon.svg" alt="" width="36" />SHIO</strong>
            <a href="#updates">更新日志</a>
            <span>筹备中</span>
          </header>
          <div className="intro">
            <h1>SHIO <span>计划</span></h1>
            <p className="motto">「科学　秩序　进步」</p>
            <button onClick={() => details.current.showModal()}>
              项目近况 <span aria-hidden="true">↗</span>
            </button>
          </div>
          <a className="more" href="#support">支持 SHIO 计划 <span aria-hidden="true">↓</span></a>
        </section>
        <section className="support" id="support" aria-labelledby="support-title">
          <img ref={destination} src="/favicon.svg" alt="" width="72" height="72" />
          <h2 id="support-title">支持 <span>SHIO</span> 计划</h2>
          <p>在 <a href="https://github.com/Shioalati/SHIO" target="_blank" rel="noreferrer">GitHub</a> 上给项目点一颗星，<br />或把 <a href="https://www.shioalati.org/">SHIO 主页</a> 分享给朋友。</p>
        </section>
        <Changelog />
      </main>
      <footer>
        <span>© SHIO</span>
        <VisitCount />
        <span>{version || '本地预览'}</span>
      </footer>
      <dialog ref={details} aria-labelledby="title">
        <h2 id="title">项目近况</h2>
        <p>SHIO 的第一版主页已经搭好。接下来，我们会梳理项目目标，确定第一项要实现的功能。</p>
        <form method="dialog"><button>返回主页</button></form>
      </dialog>

    </>
  )
}



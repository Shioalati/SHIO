import { useRef } from 'react'
import './App.css'

function Salt() {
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
      <use href="#grain" transform="translate(306 265) rotate(13)"/>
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

export default function App() {
  const details = useRef(null)
  return (
    <>
      <Salt />
      <Sea />
      <header>
        <strong><img src="/favicon.svg" alt="" width="36" />SHIO</strong>
        <span>筹备中</span>
      </header>
      <main>
        <h1>SHIO <span>计划</span></h1>
        <p className="motto">「科学　秩序　进步」</p>
        <button onClick={() => details.current.showModal()}>
          项目近况 <span aria-hidden="true">↗</span>
        </button>
      </main>
      <footer><span>© SHIO</span><span>v0.1.1</span></footer>
      <dialog ref={details} aria-labelledby="title">
        <h2 id="title">项目近况</h2>
        <p>SHIO 的第一版主页已经搭好。接下来，我们会梳理项目目标，确定第一项要实现的功能。</p>
        <form method="dialog"><button>返回主页</button></form>
      </dialog>
    </>
  )
}


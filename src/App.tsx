import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './index.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
        <section
      id="center"
      className="flex flex-col items-center justify-center gap-6 text-center"
    >
      <div className="relative flex items-center justify-center">
        <img
          src={heroImg}
          className="h-[179px] w-[170px] object-contain"
          width="170"
          height="179"
          alt=""
        />

        <img
          src={reactLogo}
          className="absolute left-0 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 object-contain"
          alt="React logo"
        />

        <img
          src={viteLogo}
          className="absolute right-0 top-1/2 h-16 w-16 translate-x-1/2 -translate-y-1/2 object-contain"
          alt="Vite logo"
        />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Get started
        </h1>

        <p className="text-gray-600">
          Edit{" "}
          <code className="rounded bg-gray-100 px-1.5 py-1 font-mono text-sm text-gray-800">
            src/App.tsx
          </code>{" "}
          and save to test{" "}
          <code className="rounded bg-gray-100 px-1.5 py-1 font-mono text-sm text-gray-800">
            HMR
          </code>
        </p>
      </div>

      <button
        type="button"
        className="rounded-lg bg-violet-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-violet-700 active:scale-95"
        onClick={() => setCount((count) => count + 1)}
      >
        Count is {count}
      </button>
    </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App

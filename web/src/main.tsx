import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './serit/serit.css'
import './serit/kabuk.css'
import './serit/arkaplan.css'
import App from './App.tsx'
import { loadCore } from './core/wasm'

// Tauri penceresinde: başlık çubuğu yok, sol üstte Mac'in pencere düğmeleri var; çubuk onlara yer açar
if ('__TAURI_INTERNALS__' in window && !/Android|iPhone|iPad/.test(navigator.userAgent)) document.documentElement.classList.add('masaustu')
const root = createRoot(document.getElementById('root')!)

loadCore()
  .then((core) =>
    root.render(
      <StrictMode>
        <App core={core} />
      </StrictMode>,
    ),
  )
  .catch((err) => {
    console.error(err)
    root.render(<p style={{ padding: 24 }}>Zation çekirdeği yüklenemedi: {String(err)}</p>)
  })

import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

const root = document.documentElement
const mq = matchMedia('(prefers-color-scheme: dark)')
const applyTheme = () => {
  const t = root.getAttribute('data-theme')
  root.classList.toggle('dark', t === 'dark' || (!t && mq.matches))
}
applyTheme()
mq.addEventListener('change', applyTheme)
new MutationObserver(applyTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] })

createRoot(document.getElementById('root')!).render(<App />)

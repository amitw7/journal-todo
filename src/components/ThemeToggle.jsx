import { useState } from 'react'
import Icon from './Icon.jsx'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const next = theme === 'dark' ? 'light' : 'dark'

  const toggle = () => {
    document.documentElement.dataset.theme = next
    localStorage.setItem('theme', next)
    setTheme(next)
  }

  return (
    <button className="side-item theme-toggle" onClick={toggle} aria-label={`Switch to ${next} theme`}>
      <Icon name={next === 'dark' ? 'moon' : 'sun'} />
      <span>{next === 'dark' ? 'Dark' : 'Light'} mode</span>
    </button>
  )
}

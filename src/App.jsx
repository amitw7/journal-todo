import { useEffect, useState } from 'react'
import Journal from './components/Journal.jsx'
import Todos from './components/Todos.jsx'
import Icon from './components/Icon.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import useLocalStorage from './hooks/useLocalStorage.js'

const sections = {
  journal: { label: 'Journal', icon: 'note' },
  todo: { label: 'Todo', icon: 'tasks' },
}

// The URL hash holds the current section, so reload and back/forward work.
const readHash = () => {
  const id = window.location.hash.slice(1)
  return Object.hasOwn(sections, id) ? id : 'journal'
}

const newEntry = (text = '') => ({ id: crypto.randomUUID(), title: '', text, createdAt: Date.now() })

export default function App() {
  const [current, setCurrent] = useState(readHash)
  const [entries, setEntries] = useLocalStorage('journal.entries', [])
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    const onChange = () => setCurrent(readHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  // Earlier versions kept an unsaved draft separately; turn it into an entry.
  useEffect(() => {
    let draft
    try {
      draft = JSON.parse(localStorage.getItem('journal.draft'))
    } catch {
      return
    }
    localStorage.removeItem('journal.draft')
    if (draft?.trim()) setEntries((list) => [newEntry(draft), ...list])
  }, [setEntries])

  const createEntry = () => {
    // Reuse a blank entry instead of piling up empty ones.
    const blank = entries.find((e) => !e.title?.trim() && !e.text.trim())
    const entry = blank ?? newEntry()
    if (!blank) setEntries([entry, ...entries])
    setSelectedId(entry.id)
    window.location.hash = 'journal'
  }

  return (
    <div className={`app section-${current}${selectedId ? ' has-selection' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">J</span>
          <span>Journal &amp; Todo</span>
        </div>
        <button className="new-button" onClick={createEntry} aria-label="New entry">
          <Icon name="plus" />
          <span>New entry</span>
        </button>
        <nav aria-label="Sections">
          {Object.entries(sections).map(([id, { label, icon }]) => (
            <a
              key={id}
              className="side-item"
              href={`#${id}`}
              aria-current={id === current ? 'page' : undefined}
            >
              <Icon name={icon} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <ThemeToggle />
      </aside>

      <main>
        {current === 'journal' ? (
          <Journal
            entries={entries}
            setEntries={setEntries}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        ) : (
          <Todos />
        )}
      </main>
    </div>
  )
}

import { useState } from 'react'
import Icon from './Icon.jsx'

const format = (time, options) => new Date(time).toLocaleString(undefined, options)

export default function Journal({ entries, setEntries, selectedId, onSelect }) {
  const [query, setQuery] = useState('')

  const needle = query.trim().toLowerCase()
  const matches = entries.filter((e) =>
    `${e.title ?? ''}\n${e.text}`.toLowerCase().includes(needle),
  )
  // Wide screens always show an entry; narrow ones show the list until one is picked.
  const open = entries.find((e) => e.id === selectedId) ?? matches[0]

  const update = (changes) => {
    onSelect(open.id)
    setEntries(entries.map((e) => (e.id === open.id ? { ...e, ...changes } : e)))
  }

  const remove = () => {
    if (!window.confirm('Delete this entry?')) return
    setEntries(entries.filter((e) => e.id !== open.id))
    onSelect(null)
  }

  return (
    <div className="journal">
      <section className="list-pane">
        <header className="pane-header">
          <h1>Journal</h1>
          <p className="subtitle">{entries.length} {entries.length === 1 ? 'entry' : 'entries'}</p>
          <div className="search">
            <Icon name="search" />
            <input
              type="search"
              aria-label="Search entries"
              placeholder="Search entries"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </header>
        {matches.length === 0 ? (
          <p className="empty">{needle ? 'No matching entries.' : 'No entries yet.'}</p>
        ) : (
          <ul className="entry-list">
            {matches.map((entry) => (
              <li key={entry.id}>
                <button
                  className="entry-card"
                  aria-current={entry.id === open?.id}
                  onClick={() => onSelect(entry.id)}
                >
                  <strong>{entry.title?.trim() || 'Untitled'}</strong>
                  <span className="snippet">{entry.text || 'No text yet'}</span>
                  <time dateTime={new Date(entry.createdAt).toISOString()}>
                    {format(entry.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </time>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="editor-pane">
        {open ? (
          <article className="editor" key={open.id}>
            <header className="editor-bar">
              <button className="icon-button back" aria-label="Back to entries" onClick={() => onSelect(null)}>
                <Icon name="back" />
              </button>
              <time>{format(open.createdAt, { dateStyle: 'full', timeStyle: 'short' })}</time>
              <button className="icon-button danger" aria-label="Delete entry" onClick={remove}>
                <Icon name="trash" />
              </button>
            </header>
            <input
              className="editor-title"
              aria-label="Entry title"
              placeholder="Title"
              value={open.title ?? ''}
              onChange={(e) => update({ title: e.target.value })}
            />
            <textarea
              className="editor-body"
              aria-label="Entry text"
              placeholder="Start writing…"
              value={open.text}
              onChange={(e) => update({ text: e.target.value })}
            />
            <p className="hint">Changes save automatically</p>
          </article>
        ) : (
          <p className="empty">Choose “New entry” to start writing.</p>
        )}
      </section>
    </div>
  )
}

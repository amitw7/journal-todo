import { useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'
import TodoItem from './TodoItem.jsx'
import TodoFields from './TodoFields.jsx'

const statuses = {
  all: { label: 'All', match: () => true, empty: 'Nothing to do yet.' },
  active: { label: 'Active', match: (t) => !t.done, empty: 'No active tasks.' },
  completed: { label: 'Completed', match: (t) => t.done, empty: 'No completed tasks yet.' },
}

const blank = { title: '', priority: 'normal', due: '' }

export default function Todos() {
  const [todos, setTodos] = useLocalStorage('todo.items', [])
  const [status, setStatus] = useLocalStorage('todo.status', 'all')
  const [priority, setPriority] = useState('any')
  const [draft, setDraft] = useState(blank)

  // Tasks saved before priorities existed count as normal.
  const items = todos.map((t) => ({ ...blank, ...t }))
  const inPriority = items.filter((t) => priority === 'any' || t.priority === priority)
  const visible = inPriority.filter(statuses[status].match)
  const completed = items.filter((t) => t.done).length
  const percent = items.length ? Math.round((completed / items.length) * 100) : 0

  const add = (event) => {
    event.preventDefault()
    const title = draft.title.trim()
    if (!title) return
    setTodos([...items, { ...draft, title, id: crypto.randomUUID(), done: false }])
    setDraft(blank)
    // Make sure the new task is not hidden by the current filters.
    if (status === 'completed') setStatus('all')
    if (priority !== 'any' && priority !== draft.priority) setPriority('any')
  }

  const update = (id, changes) =>
    setTodos(items.map((t) => (t.id === id ? { ...t, ...changes } : t)))

  const remove = (id) => setTodos(items.filter((t) => t.id !== id))

  const clearCompleted = () => {
    if (window.confirm(`Delete all ${completed} completed tasks?`)) {
      setTodos(items.filter((t) => !t.done))
    }
  }

  return (
    <section className="todos">
      <h1>Todo</h1>
      <p className="subtitle">
        {items.length ? `${completed} of ${items.length} completed` : 'Plan your day.'}
      </p>
      <div
        className="progress"
        role="progressbar"
        aria-label="Tasks completed"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div style={{ width: `${percent}%` }} />
      </div>

      <form onSubmit={add} className="card composer">
        <TodoFields value={draft} onChange={setDraft} titleLabel="New task" />
        <button type="submit" disabled={!draft.title.trim()}>Add task</button>
      </form>

      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Filter by status">
          {Object.entries(statuses).map(([id, { label, match }]) => (
            <button key={id} aria-pressed={status === id} onClick={() => setStatus(id)}>
              {label} <span className="count">{inPriority.filter(match).length}</span>
            </button>
          ))}
        </div>
        <select
          aria-label="Filter by priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="any">Any priority</option>
          <option value="high">High priority</option>
          <option value="normal">Normal priority</option>
          <option value="low">Low priority</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="card empty">
          {priority !== 'any' ? 'No tasks match these filters.' : statuses[status].empty}
        </p>
      ) : (
        <ul className="card list">
          {visible.map((todo) => (
            <TodoItem key={todo.id} todo={todo} onUpdate={update} onDelete={remove} />
          ))}
        </ul>
      )}

      {completed > 0 && (
        <div className="footer">
          <button className="quiet danger" onClick={clearCompleted}>
            Clear completed ({completed})
          </button>
        </div>
      )}
    </section>
  )
}

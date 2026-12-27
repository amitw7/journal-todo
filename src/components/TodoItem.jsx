import { useState } from 'react'
import Icon from './Icon.jsx'
import TodoFields from './TodoFields.jsx'

// Today in local time, in the same YYYY-MM-DD form as a date input.
const today = () => new Date().toLocaleDateString('en-CA')

const formatDue = (due) => {
  const date = new Date(`${due}T00:00`)
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  })
}

export default function TodoItem({ todo, onUpdate, onDelete }) {
  const [draft, setDraft] = useState(null) // non-null while editing

  if (draft) {
    const save = (event) => {
      event.preventDefault()
      const title = draft.title.trim()
      if (!title) return
      onUpdate(todo.id, { title, priority: draft.priority, due: draft.due })
      setDraft(null)
    }

    return (
      <li>
        <form
          className="edit"
          onSubmit={save}
          onKeyDown={(e) => e.key === 'Escape' && setDraft(null)}
        >
          <TodoFields value={draft} onChange={setDraft} titleLabel="Task title" autoFocus />
          <div className="actions">
            <button type="button" className="quiet" onClick={() => setDraft(null)}>Cancel</button>
            <button type="submit" disabled={!draft.title.trim()}>Save</button>
          </div>
        </form>
      </li>
    )
  }

  const overdue = !todo.done && todo.due && todo.due < today()
  const dueToday = !todo.done && todo.due === today()

  return (
    <li className={todo.done ? 'todo completed' : 'todo'}>
      <label>
        <input
          type="checkbox"
          checked={todo.done}
          onChange={() => onUpdate(todo.id, { done: !todo.done })}
        />
        <span className="title">{todo.title}</span>
      </label>
      <div className="meta">
        {todo.priority !== 'normal' && (
          <span className={`badge ${todo.priority}`}>
            {todo.priority === 'high' ? 'High' : 'Low'}
          </span>
        )}
        {todo.due && (
          <span className={overdue ? 'badge overdue' : 'badge'}>
            {overdue ? 'Overdue · ' : ''}
            {dueToday ? 'Today' : formatDue(todo.due)}
          </span>
        )}
      </div>
      <div className="actions">
        <button
          className="icon-button"
          aria-label={`Edit ${todo.title}`}
          onClick={() => setDraft({ title: todo.title, priority: todo.priority, due: todo.due })}
        >
          <Icon name="edit" />
        </button>
        <button
          className="icon-button danger"
          aria-label={`Delete ${todo.title}`}
          onClick={() => onDelete(todo.id)}
        >
          <Icon name="trash" />
        </button>
      </div>
    </li>
  )
}

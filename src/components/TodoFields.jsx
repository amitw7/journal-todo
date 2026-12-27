export default function TodoFields({ value, onChange, titleLabel, autoFocus }) {
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value })

  return (
    <div className="fields">
      <input
        className="title-input"
        aria-label={titleLabel}
        placeholder="What needs doing?"
        autoFocus={autoFocus}
        value={value.title}
        onChange={set('title')}
      />
      <select aria-label="Priority" value={value.priority} onChange={set('priority')}>
        <option value="low">Low</option>
        <option value="normal">Normal</option>
        <option value="high">High</option>
      </select>
      <input type="date" aria-label="Due date" value={value.due} onChange={set('due')} />
    </div>
  )
}

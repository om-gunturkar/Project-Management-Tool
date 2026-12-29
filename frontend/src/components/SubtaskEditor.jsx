import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { baseControlClasses } from '../assets/dummy'

const SubtaskEditor = ({ subtasks, onChange }) => {
  const [title, setTitle] = useState('')

  const add = () => {
    if (!title.trim()) return
    onChange([...subtasks, { title: title.trim(), completed: false }])
    setTitle('')
  }

  const toggle = (index) =>
    onChange(subtasks.map((item, i) => (i === index ? { ...item, completed: !item.completed } : item)))

  return (
    <div className="space-y-2">
      {subtasks.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <label className="flex flex-1 min-w-0 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => toggle(index)}
              className="w-4 h-4 shrink-0 accent-accent"
            />
            <span className={`truncate ${item.completed ? 'line-through text-muted' : ''}`}>{item.title}</span>
          </label>
          <button
            type="button"
            onClick={() => onChange(subtasks.filter((_, i) => i !== index))}
            aria-label={`Remove subtask ${item.title}`}
            className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-danger-soft"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
      {subtasks.length < 50 && (
        <div className="flex gap-2">
          <input
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault()
              add()
            }}
            placeholder="Add a subtask"
            aria-label="New subtask"
            className={baseControlClasses}
          />
          <button
            type="button"
            onClick={add}
            aria-label="Add subtask"
            className="px-3 rounded-lg border border-field-border text-accent hover:bg-field"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export default SubtaskEditor

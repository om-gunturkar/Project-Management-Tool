import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Calendar, FolderKanban, ListTodo, Plus, UserRound } from 'lucide-react'
import { toast } from 'react-toastify'
import { getPriorityBadgeColor } from '../assets/dummy'
import api, { getErrorMessage } from '../utils/api'
import { findPerson, formatDue, isOverdue, sortTasks, STATUSES } from '../utils/tasks'
import TaskModal from './TaskModal'

const DOTS = { todo: 'bg-warning', inprogress: 'bg-accent', done: 'bg-success' }

const KanbanBoard = ({ tasks, projectId = '' }) => {
  const { projects, refreshTasks } = useOutletContext()
  const [moved, setMoved] = useState({})
  const [dragged, setDragged] = useState(null)
  const [overColumn, setOverColumn] = useState(null)
  const [modal, setModal] = useState(null)

  useEffect(() => setMoved({}), [tasks])

  const board = sortTasks(tasks, 'priority').map((task) => ({ ...task, status: moved[task._id] || task.status }))

  const moveTask = async (task, status) => {
    if (task.status === status) return
    setMoved((prev) => ({ ...prev, [task._id]: status }))
    try {
      await api.put(`/tasks/${task._id}/gp`, { status })
      refreshTasks()
    } catch (err) {
      setMoved((prev) => ({ ...prev, [task._id]: undefined }))
      toast.error(getErrorMessage(err))
    }
  }

  const handleDrop = (e, status) => {
    e.preventDefault()
    setOverColumn(null)
    const task = board.find(({ _id }) => _id === dragged)
    if (task) moveTask(task, status)
    setDragged(null)
  }

  return (
    <>
      <div className="grid md:grid-cols-3 gap-4 items-start">
        {STATUSES.map(({ id, label }) => {
          const items = board.filter((task) => task.status === id)
          return (
            <section
              key={id}
              aria-label={label}
              onDragOver={(e) => { e.preventDefault(); setOverColumn(id) }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOverColumn(null)}
              onDrop={(e) => handleDrop(e, id)}
              className={`rounded-xl border p-3 min-w-0 transition-colors ${overColumn === id && dragged ? 'border-accent bg-accent-soft' : 'border-line bg-field'}`}
            >
              <header className="flex items-center gap-2 px-1 mb-3">
                <span className={`w-2.5 h-2.5 rounded-full ${DOTS[id]}`} />
                <h2 className="text-sm font-semibold">{label}</h2>
                <span className="text-xs text-muted">{items.length}</span>
                <button
                  type="button"
                  onClick={() => setModal({ defaults: { status: id, project: projectId } })}
                  aria-label={`Add task to ${label}`}
                  className="ml-auto p-1.5 rounded-lg text-muted hover:text-accent hover:bg-card"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </header>

              <div className="space-y-2 md:min-h-32">
                {items.map((task) => {
                  const project = !projectId && projects.find(({ _id }) => _id === task.project)
                  const person = findPerson(projects, task)
                  const subtasks = task.subtasks || []
                  return (
                    <article
                      key={task._id}
                      draggable
                      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', task.title); setDragged(task._id) }}
                      onDragEnd={() => { setDragged(null); setOverColumn(null) }}
                      className={`bg-card border border-line rounded-lg p-3 shadow-sm cursor-grab active:cursor-grabbing ${dragged === task._id ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button type="button" onClick={() => setModal({ task })} className="min-w-0 text-left text-sm font-medium break-words hover:text-accent">
                          {task.title}
                        </button>
                        <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${getPriorityBadgeColor(task.priority)}`}>{task.priority}</span>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-muted">
                        <span className={`flex items-center gap-1 ${isOverdue(task) ? 'text-danger font-medium' : ''}`}><Calendar className="w-3.5 h-3.5" />{formatDue(task)}</span>
                        {project && <span className="flex items-center gap-1"><FolderKanban className="w-3.5 h-3.5" />{project.name}</span>}
                        {person && <span className="flex items-center gap-1"><UserRound className="w-3.5 h-3.5" />{person.name}</span>}
                        {subtasks.length > 0 && <span className="flex items-center gap-1"><ListTodo className="w-3.5 h-3.5" />{subtasks.filter((item) => item.completed).length}/{subtasks.length}</span>}
                      </div>
                      <select
                        value={task.status}
                        onChange={(e) => moveTask(task, e.target.value)}
                        aria-label={`Move ${task.title}`}
                        className="mt-2 w-full h-9 px-2 text-xs bg-field text-ink border border-line rounded-lg md:hidden"
                      >
                        {STATUSES.map((status) => <option key={status.id} value={status.id}>{status.label}</option>)}
                      </select>
                    </article>
                  )
                })}
                {items.length === 0 && <p className="text-xs text-muted text-center py-6">No tasks here</p>}
              </div>
            </section>
          )
        })}
      </div>

      <TaskModal isOpen={Boolean(modal)} taskToEdit={modal?.task} defaults={modal?.defaults} onClose={() => setModal(null)} onSave={refreshTasks} />
    </>
  )
}

export default KanbanBoard

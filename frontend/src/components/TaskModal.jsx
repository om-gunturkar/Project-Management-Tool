import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { PlusCircle, Save, X } from 'lucide-react'
import { baseControlClasses, PRIMARY_BUTTON } from '../assets/dummy'
import api, { getErrorMessage } from '../utils/api'
import { getPreferences } from '../utils/preferences'
import { dueKey, getPeople, STATUSES, toKey } from '../utils/tasks'
import SubtaskEditor from './SubtaskEditor'

const getInitialData = (task, defaults) => ({
  title: task?.title || '',
  description: task?.description?.trim() || '',
  priority: task?.priority || getPreferences().priority,
  dueDate: task ? dueKey(task) : '',
  status: task?.status || 'todo',
  project: task?.project || '',
  assignee: task?.assignee || '',
  subtasks: task?.subtasks || [],
  ...(!task && defaults),
})

const Field = ({ label, id, children }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-muted mb-1">{label}</label>
    {children}
  </div>
)

const TaskForm = ({ onClose, taskToEdit, defaults, onSave }) => {
  const { projects, userId } = useOutletContext()
  const [taskData, setTaskData] = useState(() => getInitialData(taskToEdit, defaults))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const isEdit = Boolean(taskToEdit)
  const today = toKey(new Date())
  const people = getPeople(projects.find((project) => project._id === taskData.project))
  const canMove = !isEdit || taskToEdit.owner === userId

  useEffect(() => {
    const handleKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  const handleChange = (e) => {
    const { name, value } = e.target
    setTaskData((prev) => ({ ...prev, [name]: value, ...(name === 'project' && { assignee: '' }) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (taskData.dueDate < today && taskData.dueDate !== (isEdit ? dueKey(taskToEdit) : '')) {
      setError('Due date cannot be in the past')
      return
    }
    setLoading(true)
    setError(null)
    try {
      if (isEdit) await api.put(`/tasks/${taskToEdit._id}/gp`, taskData)
      else await api.post('/tasks/gp', taskData)
      onSave?.()
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/60 z-50 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edit task' : 'Add new task'}
        className="bg-card border border-line rounded-xl max-w-lg w-full max-h-full overflow-y-auto shadow-2xl p-6 text-ink"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{isEdit ? 'Edit task' : 'Add new task'}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="p-2 -mr-2 text-muted hover:text-danger hover:bg-danger-soft rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div role="alert" className="bg-danger-soft border border-danger text-danger text-sm rounded-lg p-2">{error}</div>
          )}

          <Field label="Title" id="task-title">
            <input id="task-title" name="title" required autoFocus value={taskData.title} onChange={handleChange} placeholder="What needs to be done?" className={baseControlClasses} />
          </Field>

          <Field label="Description" id="task-description">
            <textarea id="task-description" name="description" rows="2" value={taskData.description} onChange={handleChange} placeholder="Add details" className={`${baseControlClasses} block`} />
          </Field>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Field label="Priority" id="task-priority">
              <select id="task-priority" name="priority" value={taskData.priority} onChange={handleChange} className={`${baseControlClasses} h-11`}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </Field>
            <Field label="Status" id="task-status">
              <select id="task-status" name="status" value={taskData.status} onChange={handleChange} className={`${baseControlClasses} h-11`}>
                {STATUSES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
            <div className="col-span-2 sm:col-span-1">
              <Field label="Due date" id="task-due">
                <input id="task-due" type="date" name="dueDate" required value={taskData.dueDate} onChange={handleChange} className={`${baseControlClasses} h-11`} />
              </Field>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Project" id="task-project">
              <select id="task-project" name="project" value={taskData.project} onChange={handleChange} disabled={!canMove} className={`${baseControlClasses} h-11 disabled:opacity-60`}>
                <option value="">Personal (no project)</option>
                {projects.map(({ _id, name }) => <option key={_id} value={_id}>{name}</option>)}
              </select>
            </Field>
            {taskData.project && (
              <Field label="Assigned to" id="task-assignee">
                <select id="task-assignee" name="assignee" value={taskData.assignee} onChange={handleChange} className={`${baseControlClasses} h-11`}>
                  <option value="">Nobody yet</option>
                  {people.map(({ _id, name }) => <option key={_id} value={_id}>{_id === userId ? `${name} (you)` : name}</option>)}
                </select>
              </Field>
            )}
          </div>

          <div>
            <p className="text-sm font-medium text-muted mb-1">Subtasks</p>
            <SubtaskEditor subtasks={taskData.subtasks} onChange={(subtasks) => setTaskData((prev) => ({ ...prev, subtasks }))} />
          </div>

          <button type="submit" disabled={loading} className={`w-full ${PRIMARY_BUTTON}`}>
            {isEdit ? <Save className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
            {loading ? 'Saving...' : isEdit ? 'Update task' : 'Create task'}
          </button>
        </form>
      </div>
    </div>
  )
}

const TaskModal = ({ isOpen, ...props }) => (isOpen ? <TaskForm {...props} /> : null)

export default TaskModal

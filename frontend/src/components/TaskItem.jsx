import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Calendar, CheckCircle2, Clock, FolderKanban, ListTodo, MoreVertical, UserRound } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'react-toastify'
import { MENU_OPTIONS, TI_CLASSES, getPriorityBadgeColor, getPriorityColor } from '../assets/dummy'
import api, { getErrorMessage } from '../utils/api'
import { findPerson, formatDue, isOverdue } from '../utils/tasks'
import ProgressBar from './ProgressBar'
import TaskModal from './TaskModal'

const TaskItem = ({ task, onRefresh, showCompleteCheckbox }) => {
  const { projects } = useOutletContext()
  const [showMenu, setShowMenu] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showSubtasks, setShowSubtasks] = useState(false)
  const [isCompleted, setIsCompleted] = useState(task.completed)
  const [subtasks, setSubtasks] = useState(task.subtasks || [])

  useEffect(() => setIsCompleted(task.completed), [task.completed])
  useEffect(() => setSubtasks(task.subtasks || []), [task.subtasks])

  const project = projects.find(({ _id }) => _id === task.project)
  const person = findPerson(projects, task)
  const doneCount = subtasks.filter((item) => item.completed).length
  const overdue = isOverdue(task)
  const borderColor = isCompleted ? 'border-success' : getPriorityColor(task.priority).split(' ')[0]

  const save = async (body, undo) => {
    try {
      await api.put(`/tasks/${task._id}/gp`, body)
      onRefresh?.()
    } catch (err) {
      undo()
      toast.error(getErrorMessage(err))
    }
  }

  const handleComplete = () => {
    setIsCompleted(!isCompleted)
    save({ completed: !isCompleted }, () => setIsCompleted(isCompleted))
  }

  const toggleSubtask = (index) => {
    const next = subtasks.map((item, i) => (i === index ? { ...item, completed: !item.completed } : item))
    setSubtasks(next)
    save({ subtasks: next }, () => setSubtasks(subtasks))
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/tasks/${task._id}/gp`)
      onRefresh?.()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleAction = (action) => {
    setShowMenu(false)
    if (action === 'edit') setShowEditModal(true)
    if (action === 'delete') handleDelete()
  }

  return (
    <>
      <div className={`${TI_CLASSES.wrapper} ${borderColor}`}>
        <div className={TI_CLASSES.leftContainer}>
          {showCompleteCheckbox && (
            <button
              type="button"
              onClick={handleComplete}
              aria-label={isCompleted ? 'Mark as not completed' : 'Mark as completed'}
              className={`${TI_CLASSES.completeBtn} ${isCompleted ? 'text-success' : 'text-muted'}`}
            >
              <CheckCircle2 className={`${TI_CLASSES.checkboxIconBase} ${isCompleted ? 'fill-success-soft' : ''}`} />
            </button>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <h3 className={`${TI_CLASSES.titleBase} ${isCompleted ? 'text-muted line-through' : 'text-ink'}`}>{task.title}</h3>
              <span className={`${TI_CLASSES.priorityBadge} ${getPriorityBadgeColor(task.priority)}`}>{task.priority}</span>
            </div>
            {task.description?.trim() && <p className={TI_CLASSES.description}>{task.description}</p>}

            {(project || person || subtasks.length > 0) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-muted">
                {project && <span className="flex items-center gap-1.5"><FolderKanban className="w-3.5 h-3.5" />{project.name}</span>}
                {person && <span className="flex items-center gap-1.5"><UserRound className="w-3.5 h-3.5" />{person.name}</span>}
                {subtasks.length > 0 && (
                  <button
                    type="button"
                    aria-expanded={showSubtasks}
                    onClick={() => setShowSubtasks(!showSubtasks)}
                    className="flex items-center gap-1.5 font-medium text-accent hover:underline"
                  >
                    <ListTodo className="w-3.5 h-3.5" />{doneCount}/{subtasks.length} subtasks
                  </button>
                )}
              </div>
            )}

            {showSubtasks && subtasks.length > 0 && (
              <div className={TI_CLASSES.subtasksContainer}>
                <ProgressBar value={Math.round((doneCount / subtasks.length) * 100)} label="Subtask progress" />
                {subtasks.map((item, index) => (
                  <label key={index} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={item.completed} onChange={() => toggleSubtask(index)} className="w-4 h-4 shrink-0 accent-accent" />
                    <span className={item.completed ? 'line-through text-muted' : ''}>{item.title}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={TI_CLASSES.rightContainer}>
          <div className="relative">
            <button type="button" aria-label="Task options" aria-expanded={showMenu} onClick={() => setShowMenu(!showMenu)} className={TI_CLASSES.menuButton}>
              <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            {showMenu && (
              <div className={TI_CLASSES.menuDropdown}>
                {MENU_OPTIONS.map(({ action, icon, label }) => (
                  <button
                    key={action}
                    type="button"
                    onClick={() => handleAction(action)}
                    className="w-full px-4 py-2.5 text-left text-sm text-ink hover:bg-field flex items-center gap-2"
                  >
                    {icon}{label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className={`${TI_CLASSES.dateRow} ${overdue ? 'text-danger' : formatDue(task) === 'Today' ? 'text-accent' : 'text-muted'}`}>
              <Calendar className="w-3.5 h-3.5" />
              {formatDue(task)}{overdue && ' (overdue)'}
            </div>
            <div className={TI_CLASSES.createdRow}>
              <Clock className="w-3.5 h-3.5" />
              {task.createdAt ? `Created ${format(new Date(task.createdAt), 'MMM dd')}` : 'No date'}
            </div>
          </div>
        </div>
      </div>

      <TaskModal isOpen={showEditModal} onClose={() => setShowEditModal(false)} taskToEdit={task} onSave={onRefresh} />
    </>
  )
}

export default TaskItem

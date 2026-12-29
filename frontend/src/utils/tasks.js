import { addDays, format, isToday } from 'date-fns'

export const STATUSES = [
  { id: 'todo', label: 'To Do' },
  { id: 'inprogress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
]

const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 }

const priorityOf = (task) => PRIORITY_ORDER[task.priority?.toLowerCase()] || 0

export const toKey = (date) => format(date, 'yyyy-MM-dd')

export const dueKey = (task) => task.dueDate?.slice(0, 10) || ''

export const formatDue = (task) => {
  const key = dueKey(task)
  if (!key) return 'No date'
  const date = new Date(`${key}T00:00`)
  return isToday(date) ? 'Today' : format(date, 'MMM dd')
}

export const isOverdue = (task) => !task.completed && dueKey(task) !== '' && dueKey(task) < toKey(new Date())

export const isDueWithin = (task, days) => {
  const key = dueKey(task)
  return key >= toKey(new Date()) && key <= toKey(addDays(new Date(), days))
}

export const isMine = (task, userId) => (task.assignee || task.owner) === userId

export const matchesSearch = (task, search) => {
  const query = search.trim().toLowerCase()
  if (!query) return true
  return [task.title, task.description, ...(task.subtasks || []).map((item) => item.title)]
    .some((text) => text?.toLowerCase().includes(query))
}

export const sortTasks = (tasks, sortBy) =>
  [...tasks].sort((a, b) => {
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt)
    if (sortBy === 'priority') return priorityOf(b) - priorityOf(a)
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

export const getPeople = (project) => (project ? [project.owner, ...project.members].filter(Boolean) : [])

export const findPerson = (projects, task) =>
  getPeople(projects.find((project) => project._id === task.project)).find((person) => person._id === task.assignee)

export const getProgress = (tasks) =>
  tasks.length ? Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100) : 0

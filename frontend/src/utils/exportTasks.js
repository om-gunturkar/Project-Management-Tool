import { STATUSES } from './tasks'

const HEADERS = ['Title', 'Description', 'Priority', 'Due date', 'Status', 'Created']

const toDate = (value) => (value ? new Date(value).toISOString().split('T')[0] : '')

const toCell = (value) => {
  const text = String(value ?? '').trim()
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text
  return `"${safe.replace(/"/g, '""')}"`
}

export const exportTasks = (tasks) => {
  const rows = tasks.map((task) => [
    task.title,
    task.description,
    task.priority,
    toDate(task.dueDate),
    STATUSES.find(({ id }) => id === task.status)?.label,
    toDate(task.createdAt),
  ])
  const csv = [HEADERS, ...rows].map((row) => row.map(toCell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'focusflow-tasks.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

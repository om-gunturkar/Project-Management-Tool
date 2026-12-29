import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from 'date-fns'
import { getPriorityBadgeColor, HEADER, PRIMARY_BUTTON } from '../assets/dummy'
import TaskItem from '../components/TaskItem'
import TaskModal from '../components/TaskModal'
import { dueKey, matchesSearch, toKey } from '../utils/tasks'

const WEEK = { weekStartsOn: 1 }
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const NAV_BUTTON = 'h-10 px-3 rounded-lg border border-field-border text-sm font-medium hover:bg-field'

const CalendarPage = () => {
  const { tasks, search, refreshTasks } = useOutletContext()
  const today = toKey(new Date())
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [selected, setSelected] = useState(today)
  const [showModal, setShowModal] = useState(false)

  const days = eachDayOfInterval({ start: startOfWeek(month, WEEK), end: endOfWeek(endOfMonth(month), WEEK) })
  const byDay = {}
  for (const task of tasks) {
    if (matchesSearch(task, search)) (byDay[dueKey(task)] ||= []).push(task)
  }
  const selectedTasks = byDay[selected] || []

  const showToday = () => {
    setMonth(startOfMonth(new Date()))
    setSelected(today)
  }

  return (
    <div className="min-w-0">
      <div className={HEADER}>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <CalendarDays className="w-6 h-6 shrink-0 text-accent" />{format(month, 'MMMM yyyy')}
        </h1>
        <div className="flex gap-2">
          <button type="button" onClick={showToday} className={NAV_BUTTON}>Today</button>
          <button type="button" aria-label="Previous month" onClick={() => setMonth(addMonths(month, -1))} className={NAV_BUTTON}><ChevronLeft className="w-4 h-4" /></button>
          <button type="button" aria-label="Next month" onClick={() => setMonth(addMonths(month, 1))} className={NAV_BUTTON}><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_24rem] gap-5 items-start">
        <div className="bg-card border border-line rounded-xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-7 border-b border-line">
            {DAY_NAMES.map((name) => <p key={name} className="py-2 text-center text-xs font-medium text-muted">{name}</p>)}
          </div>
          <div className="grid grid-cols-7 gap-px bg-line">
            {days.map((day) => {
              const key = toKey(day)
              const items = byDay[key] || []
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected === key}
                  aria-label={`${format(day, 'd MMMM')}, ${items.length} ${items.length === 1 ? 'task' : 'tasks'}`}
                  onClick={() => setSelected(key)}
                  className={`min-w-0 h-14 sm:h-[5.5rem] p-1 sm:p-1.5 text-left flex flex-col gap-0.5 hover:bg-field focus-visible:-outline-offset-2 ${selected === key ? 'bg-accent-soft' : 'bg-card'}`}
                >
                  <span className={`w-6 h-6 grid place-items-center rounded-full text-xs ${key === today ? 'bg-accent text-on-accent font-semibold' : isSameMonth(day, month) ? '' : 'text-muted opacity-60'}`}>{format(day, 'd')}</span>
                  {items.slice(0, 2).map((task) => (
                    <span key={task._id} className={`hidden sm:block w-full truncate px-1.5 rounded text-xs leading-5 ${getPriorityBadgeColor(task.priority)} ${task.completed ? 'line-through' : ''}`}>{task.title}</span>
                  ))}
                  {items.length > 2 && <span className="hidden sm:block text-xs leading-none text-muted px-1.5">+{items.length - 2} more</span>}
                  {items.length > 0 && <span className="sm:hidden mx-auto px-1.5 rounded-full bg-accent text-on-accent text-xs">{items.length}</span>}
                </button>
              )
            })}
          </div>
        </div>

        <section aria-label="Tasks on the selected day">
          <div className="flex items-center justify-between gap-3 mb-3 min-h-11">
            <h2 className="text-lg font-semibold">{format(new Date(`${selected}T00:00`), 'EEEE, d MMMM')}</h2>
            {selected >= today && (
              <button type="button" onClick={() => setShowModal(true)} className={`${PRIMARY_BUTTON} text-sm shrink-0`}><Plus className="w-4 h-4" />Add</button>
            )}
          </div>
          <div className="space-y-3">
            {selectedTasks.map((task) => <TaskItem key={task._id} task={task} onRefresh={refreshTasks} showCompleteCheckbox />)}
            {selectedTasks.length === 0 && <p className="text-sm text-muted bg-card border border-line rounded-xl p-6 text-center">Nothing due on this day</p>}
          </div>
        </section>
      </div>

      <TaskModal isOpen={showModal} defaults={{ dueDate: selected }} onClose={() => setShowModal(false)} onSave={refreshTasks} />
    </div>
  )
}

export default CalendarPage

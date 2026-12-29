import { useMemo, useState } from 'react'
import { FILTER_LABELS, FILTER_OPTIONS, FILTER_WRAPPER, HEADER, ICON_WRAPPER, PRIMARY_BUTTON, SELECT_CLASSES, STAT_CARD, STATS, STATS_GRID, TAB_ACTIVE, TAB_BASE, TAB_INACTIVE, TABS_WRAPPER, VALUE_CLASS } from '../assets/dummy'
import { HomeIcon, Plus, Filter, Calendar } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import TaskItem from '../components/TaskItem'
import TaskModal from '../components/TaskModal'
import { getPreferences } from '../utils/preferences'
import { isDueWithin, matchesSearch } from '../utils/tasks'

const Dashboard = () => {

  const { tasks, search, refreshTasks } = useOutletContext()
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState(() => getPreferences().filter)

  const stats = useMemo(() => {
    const count = (priority) => tasks.filter((task) => task.priority === priority).length
    return { total: tasks.length, lowPriority: count('Low'), mediumPriority: count('Medium'), highPriority: count('High') }
  }, [tasks])

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    if (!matchesSearch(task, search)) return false
    if (filter === 'all') return true
    if (filter === 'today') return isDueWithin(task, 0)
    if (filter === 'week') return isDueWithin(task, 7)
    return task.priority?.toLowerCase() === filter
  }), [tasks, filter, search])

  return (
    <div className="min-w-0 text-ink">
      {/* Header */}
      <div className={HEADER}>
        <div className="min-w-0">
          <h1 className='text-2xl font-bold text-ink flex items-center gap-2'>
            <HomeIcon className='w-6 h-6 shrink-0 text-accent' />
            <span className='truncate text-ink'>Task Overview</span>
          </h1>
          <p className='text-sm text-muted mt-1'>Manage Your Tasks Efficiently</p>
        </div>
        <button onClick={() => setShowModal(true)} className={`${PRIMARY_BUTTON}`}>
          <Plus size={18} /> Add New Task
        </button>
      </div>

      {/* STATS */}
      <div className={STATS_GRID}>
        {STATS.map(({ key, label, icon: Icon, iconColor, borderColor = "border-line", valueKey, textColor, gradient }) => (
          <div key={key} className={`${STAT_CARD} border ${borderColor}`}>
            <div className='flex items-center justify-between gap-2'>
                <p className={`${VALUE_CLASS} ${gradient ?
                  "text-ink" : textColor}`}>{stats[valueKey]}
                </p>
              <div className={`${ICON_WRAPPER} ${iconColor}`}>
                <Icon className='w-4 h-4' />
              </div>
            </div>
            <p className="text-muted text-sm mt-1.5 whitespace-nowrap">{label}</p>
          </div>
        ))}
      </div>

      {/* Contents  */}
      <div className="space-y-3">
        {/* FILTER */}
        <div className={FILTER_WRAPPER}>
          <div className="flex items-center gap-2 min-h-0">
            <Filter className='w-5 h-5 text-accent shrink-0' />
            <h2 className='text-base md:text-lg font-semibold text-ink truncate'>
              {FILTER_LABELS[filter]}
            </h2>
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className={SELECT_CLASSES}>
            {FILTER_OPTIONS.map(opt => <option key={opt} value={opt}>
              {opt.charAt(0).toUpperCase() + opt.slice(1)}
            </option>)}
          </select>

          <div className={TABS_WRAPPER}>
            {FILTER_OPTIONS.map(opt => (
              <button key={opt} onClick={() => setFilter(opt)} className={`${TAB_BASE} ${filter === opt ? TAB_ACTIVE : TAB_INACTIVE}`}>
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </button>
            ))}
          </div>

        </div>

        {/* TASK LIST */}
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="text-center bg-card p-6 rounded-xl">
              <div className="flex justify-center">
                <div className={`${PRIMARY_BUTTON} p-3 rounded-full`}>
                  <Calendar className="w-8 h-8 text-on-accent" />
                </div>
              </div>
              <h3 className='text-lg font-semibold mb-2 text-ink'>
                No Tasks Found
              </h3>
              <p className='text-sm text-muted mb-4'>{search ? `Nothing matches "${search}"` : filter === "all" ? "Create your first task to get started" : "Try another filter"}</p>

            </div>
          ) : (
            filteredTasks.map(task => (
              <TaskItem key={task._id || task.id}
                task={task}
                onRefresh={refreshTasks}
                showCompleteCheckbox
              />
            ))
          )}
        </div>

        {/* ADD Task Desktop */}
        <div
          onClick={() => setShowModal(true)}
          className="hidden md:flex items-center justify-center p-3 border-2 border-dashed border-field-border hover:border-accent bg-card cursor-pointer transition-colors rounded-xl">
          <Plus className='w-5 h-5 text-accent mr-2' />
          <span className='text-ink font-medium'>Add New Tasks</span>
        </div>
      </div>

      <TaskModal isOpen={showModal} onClose={() => setShowModal(false)} onSave={refreshTasks} />
    </div>
  )
}

export default Dashboard

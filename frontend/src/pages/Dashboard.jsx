import React, { useState, useMemo, useCallback } from 'react'
import { ADD_BUTTON, EMPTY_STATE, FILTER_LABELS, FILTER_OPTIONS, FILTER_WRAPPER, HEADER, ICON_WRAPPER, LABEL_CLASS, PRIMARY_BUTTON, SELECT_CLASSES, STAT_CARD, STATS, STATS_GRID, TAB_ACTIVE, TAB_BASE, TAB_INACTIVE, TABS_WRAPPER, VALUE_CLASS, WRAPPER } from '../assets/dummy'
import { HomeIcon, Plus, Icon, Filter, Calendar } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import TaskItem from '../components/TaskItem'
import axios from 'axios'
import TaskModal from '../components/TaskModal'
import { getPreferences } from '../utils/preferences'

const API_BASE = 'http://localhost:4000/api/tasks'

const Dashboard = () => {

  const { tasks, refreshTasks } = useOutletContext()
  const [showModal, setShowModal] = useState(false)
  const [selectedTasks, setSelectTask] = useState(null)
  const [filter, setFilter] = useState(() => getPreferences().filter)

  const stats = useMemo(() => ({
    total: tasks.length,
    lowPriority: tasks.filter(t => t.priority?.toLowerCase() === 'low').length,
    mediumPriority: tasks.filter(t => t.priority?.toLowerCase() === 'medium').length,
    highPriority: tasks.filter(t => t.priority?.toLowerCase() === 'high').length,
    completed: tasks.filter(t => t.completed === true || t.completed === 1 || (
      typeof t.completed === 'string' && t.completed.toLowerCase() === 'yes'
    )).length
  }), [tasks]);


  //FILTER TASKS
  const filteredTasks = useMemo(() => tasks.filter(task => {
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today); nextWeek.setDate(today.getDate() + 7);
    switch (filter) {
      case 'today':
        return dueDate.toDateString() === today.toDateString();

      case 'week':
        return dueDate >= today && dueDate <= nextWeek;

      case "high":
      case "medium":
      case "low":
        return task.priority?.toLowerCase() === filter;

      default:
        return true; // 'all' or any other case, return all tasks
    }
  }), [tasks, filter]);

  //Saving Tasks
  const handleTaskSave = useCallback(async (taskData) => {
    try {
      if (taskData.id) await axios.put(`${API_BASE}/${taskData.id}/gp`, taskData);
      refreshTasks();
      setShowModal(false);
      setSelectTask(null);

    } catch (error) {
      console.log("Error saving task : ", error)

    }
  }, [refreshTasks]);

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
              <p className='text-sm text-muted mb-4'>{filter === "all" ? "Create your first tasks to get started" : "No task"}</p>

            </div>
          ) : (
            filteredTasks.map(task => (
              <TaskItem key={task._id || task.id}
                task={task}
                onRefresh={refreshTasks}
                showCompleteCheckbox
                onEdit={() => {
                  setSelectTask(task);
                  setShowModal(true);
                }}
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

      {/* MODAL */}
      <TaskModal isOpen={showModal || !!selectedTasks}
        onClose={() => {
          setShowModal(false);
          setSelectTask(null);
        }}
        taskToEdit={selectedTasks}
        onSave={handleTaskSave} />

    </div>
  )
}

export default Dashboard

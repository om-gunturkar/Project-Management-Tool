import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Columns3 } from 'lucide-react'
import { baseControlClasses, HEADER } from '../assets/dummy'
import KanbanBoard from '../components/KanbanBoard'
import { matchesSearch } from '../utils/tasks'

const BoardPage = () => {
  const { tasks, allTasks, projects, search } = useOutletContext()
  const [projectId, setProjectId] = useState('')

  const shown = projectId ? allTasks.filter((task) => task.project === projectId) : tasks

  return (
    <div className="min-w-0">
      <div className={HEADER}>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Columns3 className="w-6 h-6 shrink-0 text-accent" />Board
          </h1>
          <p className="hidden md:block text-sm text-muted mt-1">Drag tasks between columns to update them</p>
        </div>
        <select value={projectId} onChange={(e) => setProjectId(e.target.value)} aria-label="Show tasks from" className={`${baseControlClasses} h-11 md:w-60`}>
          <option value="">All my tasks</option>
          {projects.map(({ _id, name }) => <option key={_id} value={_id}>{name}</option>)}
        </select>
      </div>
      <KanbanBoard tasks={shown.filter((task) => matchesSearch(task, search))} projectId={projectId} />
    </div>
  )
}

export default BoardPage

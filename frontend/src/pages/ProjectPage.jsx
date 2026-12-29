import { useState } from 'react'
import { Link, Navigate, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { toast } from 'react-toastify'
import { HEADER, PRIMARY_BUTTON } from '../assets/dummy'
import ConfirmDialog from '../components/ConfirmDialog'
import KanbanBoard from '../components/KanbanBoard'
import ProgressBar from '../components/ProgressBar'
import ProjectDialog from '../components/ProjectDialog'
import ProjectTeam from '../components/ProjectTeam'
import TaskModal from '../components/TaskModal'
import api, { getErrorMessage } from '../utils/api'
import { getProgress, matchesSearch } from '../utils/tasks'

const SECONDARY = 'px-4 py-2.5 rounded-lg border border-field-border text-sm font-medium hover:bg-field'

const ProjectPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { allTasks, projects, search, userId, refreshAll } = useOutletContext()
  const [dialog, setDialog] = useState(null)
  const [busy, setBusy] = useState(false)

  const project = projects.find(({ _id }) => _id === id)
  if (!project) return <Navigate to="/projects" replace />

  const tasks = allTasks.filter((task) => task.project === id)
  const progress = getProgress(tasks)
  const closeDialog = () => setDialog(null)

  const leaveOrDelete = async () => {
    setBusy(true)
    try {
      const { data } = await api.delete(project.isOwner ? `/projects/${id}` : `/projects/${id}/members/${userId}`)
      toast.success(data.message)
      navigate('/projects', { replace: true })
      await refreshAll()
    } catch (err) {
      toast.error(getErrorMessage(err))
      setBusy(false)
      closeDialog()
    }
  }

  return (
    <div className="min-w-0">
      <div className={HEADER}>
        <div className="min-w-0">
          <p className="text-sm text-muted"><Link to="/projects" className="text-accent hover:underline">Projects</Link> /</p>
          <h1 className="text-2xl font-bold break-words">{project.name}</h1>
          {project.description && <p className="text-sm text-muted mt-1 max-w-2xl">{project.description}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {project.isOwner && <button type="button" onClick={() => setDialog('edit')} className={SECONDARY}>Edit</button>}
          <button type="button" onClick={() => setDialog('end')} className={`${SECONDARY} text-danger`}>{project.isOwner ? 'Delete' : 'Leave'}</button>
          <button type="button" onClick={() => setDialog('task')} className={PRIMARY_BUTTON}><Plus size={18} />Add task</button>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-5">
        <div className="flex-1"><ProgressBar value={progress} label="Project progress" /></div>
        <p className="text-sm text-muted shrink-0">{progress}% done</p>
      </div>

      <ProjectTeam project={project} onChanged={refreshAll} />
      <KanbanBoard tasks={tasks.filter((task) => matchesSearch(task, search))} projectId={id} />

      {dialog === 'edit' && <ProjectDialog project={project} onClose={closeDialog} onSaved={refreshAll} />}
      <TaskModal isOpen={dialog === 'task'} defaults={{ project: id }} onClose={closeDialog} onSave={refreshAll} />
      <ConfirmDialog
        open={dialog === 'end'}
        title={project.isOwner ? 'Delete this project?' : 'Leave this project?'}
        message={project.isOwner
          ? 'The project will be deleted for everyone. Its tasks are kept as personal tasks of the people who created them.'
          : "You'll lose access to its tasks, and you'll need a new invitation to come back."}
        confirmLabel={project.isOwner ? 'Delete project' : 'Leave project'}
        busy={busy}
        onConfirm={leaveOrDelete}
        onClose={closeDialog}
      />
    </div>
  )
}

export default ProjectPage

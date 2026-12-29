import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { FolderKanban, Plus, Users } from 'lucide-react'
import { toast } from 'react-toastify'
import { HEADER, PRIMARY_BUTTON } from '../assets/dummy'
import ProgressBar from '../components/ProgressBar'
import ProjectDialog from '../components/ProjectDialog'
import api, { getErrorMessage } from '../utils/api'
import { getProgress } from '../utils/tasks'

const ProjectsPage = () => {
  const { allTasks, projects, invitations, refreshAll } = useOutletContext()
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)

  const respond = async (id, answer) => {
    setBusy(true)
    try {
      const { data } = await api.post(`/projects/${id}/${answer}`)
      toast.success(data.message)
      await refreshAll()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-w-0">
      <div className={HEADER}>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FolderKanban className="w-6 h-6 shrink-0 text-accent" />Projects
          </h1>
          <p className="text-sm text-muted mt-1">Group tasks and work on them with other people</p>
        </div>
        <button type="button" onClick={() => setCreating(true)} className={PRIMARY_BUTTON}><Plus size={18} />New project</button>
      </div>

      {invitations.map(({ _id, name, from }) => (
        <div key={_id} className="flex flex-wrap items-center justify-between gap-3 mb-4 p-4 bg-accent-soft border border-accent rounded-xl">
          <p className="text-sm"><strong className="font-semibold">{from}</strong> invited you to <strong className="font-semibold">{name}</strong></p>
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => respond(_id, 'decline')} className="px-4 py-2.5 rounded-lg border border-field-border bg-card text-sm font-medium">Decline</button>
            <button type="button" disabled={busy} onClick={() => respond(_id, 'accept')} className={`${PRIMARY_BUTTON} text-sm`}>Accept</button>
          </div>
        </div>
      ))}

      {projects.length === 0 ? (
        <div className="p-10 bg-card border border-line rounded-xl shadow-sm text-center">
          <h2 className="text-lg font-semibold">No projects yet</h2>
          <p className="text-sm text-muted mt-1">Create one to group related tasks and invite your team.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 2xl:grid-cols-3 gap-4">
          {projects.map((project) => {
            const tasks = allTasks.filter((task) => task.project === project._id)
            const progress = getProgress(tasks)
            return (
              <Link key={project._id} to={`/projects/${project._id}`} className="flex flex-col bg-card border border-line rounded-xl p-5 shadow-sm hover:border-accent transition-colors min-w-0">
                <h2 className="text-lg font-semibold break-words">{project.name}</h2>
                {project.description && <p className="text-sm text-muted mt-1 line-clamp-2">{project.description}</p>}
                <div className="mt-auto pt-5">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted">{tasks.filter((task) => task.completed).length} of {tasks.length} tasks done</span>
                    <span className="font-medium text-accent">{progress}%</span>
                  </div>
                  <ProgressBar value={progress} label={`${project.name} progress`} />
                  <p className="flex items-center gap-1.5 text-xs text-muted mt-3">
                    <Users className="w-3.5 h-3.5" />
                    {project.members.length + 1} {project.members.length ? 'people' : 'person'}{!project.isOwner && `, owned by ${project.owner?.name}`}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {creating && <ProjectDialog onClose={() => setCreating(false)} onSaved={refreshAll} />}
    </div>
  )
}

export default ProjectsPage

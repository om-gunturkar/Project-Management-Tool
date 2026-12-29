import { useEffect, useRef, useState } from 'react'
import { baseControlClasses, PRIMARY_BUTTON } from '../assets/dummy'
import api, { getErrorMessage } from '../utils/api'

const ProjectDialog = ({ project, onClose, onSaved }) => {
  const ref = useRef(null)
  const [form, setForm] = useState({ name: project?.name || '', description: project?.description || '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const title = project ? 'Edit project' : 'New project'

  useEffect(() => ref.current.showModal(), [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (project) await api.put(`/projects/${project._id}`, form)
      else await api.post('/projects', form)
      onSaved()
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-line bg-card text-ink p-6 shadow-2xl backdrop:bg-black/60">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <div>
          <label htmlFor="project-name" className="block text-sm font-medium mb-1.5">Name</label>
          <input id="project-name" required maxLength={80} autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${baseControlClasses} h-11`} />
        </div>
        <div>
          <label htmlFor="project-description" className="block text-sm font-medium mb-1.5">Description (optional)</label>
          <textarea id="project-description" rows="3" maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${baseControlClasses} block`} />
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-lg border border-field-border text-sm font-medium hover:bg-field">Cancel</button>
          <button type="submit" disabled={saving} className={`${PRIMARY_BUTTON} text-sm`}>{saving ? 'Saving...' : project ? 'Save changes' : 'Create project'}</button>
        </div>
      </form>
    </dialog>
  )
}

export default ProjectDialog

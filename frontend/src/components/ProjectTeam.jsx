import { useState } from 'react'
import { Mail, X } from 'lucide-react'
import { toast } from 'react-toastify'
import { baseControlClasses, PRIMARY_BUTTON } from '../assets/dummy'
import api, { getErrorMessage } from '../utils/api'
import Avatar from './Avatar'
import ConfirmDialog from './ConfirmDialog'

const ProjectTeam = ({ project, onChanged }) => {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [removing, setRemoving] = useState(null)
  const path = `/projects/${project._id}`

  const run = async (request, message) => {
    setBusy(true)
    try {
      await request()
      if (message) toast.success(message)
      await onChanged()
      return true
    } catch (err) {
      toast.error(getErrorMessage(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  const invite = async (e) => {
    e.preventDefault()
    if (await run(() => api.post(`${path}/invites`, { email }), `Invitation ready for ${email}`)) setEmail('')
  }

  const removeMember = async () => {
    await run(() => api.delete(`${path}/members/${removing._id}`), `${removing.name} was removed`)
    setRemoving(null)
  }

  return (
    <section className="bg-card border border-line rounded-xl p-4 shadow-sm mb-5">
      <h2 className="text-sm font-semibold mb-3">Team</h2>
      <ul className="flex flex-wrap gap-2">
        {[project.owner, ...project.members].filter(Boolean).map((person) => (
          <li key={person._id} title={person.email} className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border border-line bg-field text-sm">
            <Avatar user={person} className="w-7 h-7 text-xs" />
            {person.name}
            {person._id === project.owner?._id ? (
              <span className="text-xs text-muted">Owner</span>
            ) : project.isOwner && (
              <button type="button" aria-label={`Remove ${person.name}`} onClick={() => setRemoving(person)} className="p-1 -mr-2 rounded-full text-muted hover:text-danger">
                <X className="w-4 h-4" />
              </button>
            )}
          </li>
        ))}
        {project.invites.map((invited) => (
          <li key={invited} className="flex items-center gap-2 px-3 py-1 rounded-full border border-dashed border-field-border text-sm text-muted">
            <Mail className="w-4 h-4" />
            {invited} (invited)
            <button type="button" disabled={busy} aria-label={`Cancel invitation for ${invited}`} onClick={() => run(() => api.delete(`${path}/invites/${encodeURIComponent(invited)}`))} className="p-1 -mr-2 rounded-full hover:text-danger">
              <X className="w-4 h-4" />
            </button>
          </li>
        ))}
      </ul>

      {project.isOwner && (
        <form onSubmit={invite} className="mt-4 max-w-md">
          <div className="flex gap-2">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@example.com" aria-label="Email to invite" className={baseControlClasses} />
            <button type="submit" disabled={busy} className={`${PRIMARY_BUTTON} text-sm`}>Invite</button>
          </div>
          <p className="text-xs text-muted mt-2">They'll see the invitation on their Projects page when they log in with this email.</p>
        </form>
      )}

      <ConfirmDialog
        open={Boolean(removing)}
        title={`Remove ${removing?.name || 'member'}?`}
        message="They'll lose access to this project, and tasks assigned to them will have nobody assigned."
        confirmLabel="Remove"
        busy={busy}
        onConfirm={removeMember}
        onClose={() => setRemoving(null)}
      />
    </section>
  )
}

export default ProjectTeam

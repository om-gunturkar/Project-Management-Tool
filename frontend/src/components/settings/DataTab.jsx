import { useState } from 'react'
import { Download } from 'lucide-react'
import { toast } from 'react-toastify'
import api, { getErrorMessage } from '../../utils/api'
import { exportTasks } from '../../utils/exportTasks'
import ConfirmDialog from '../ConfirmDialog'
import PasswordField from './PasswordField'
import SettingsCard from './SettingsCard'

const DataTab = ({ tasks, onLogout }) => {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  const closeDialog = () => {
    setOpen(false)
    setPassword('')
  }

  const deleteAccount = async () => {
    setBusy(true)
    try {
      await api.delete('/user', { data: { password } })
      localStorage.removeItem('email')
      toast.success('Your account was deleted')
      onLogout()
    } catch (err) {
      toast.error(getErrorMessage(err))
      setBusy(false)
      closeDialog()
    }
  }

  return (
    <div className="grid xl:grid-cols-2 items-start gap-5">
      <SettingsCard title="Export tasks" description="Download your tasks as a CSV file that opens in Excel or Google Sheets.">
        <button
          type="button"
          disabled={tasks.length === 0}
          onClick={() => exportTasks(tasks)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-field-border text-sm font-medium hover:bg-field disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          <Download className="w-4 h-4" />
          {tasks.length === 0 ? 'No tasks to export' : `Export ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}
        </button>
      </SettingsCard>

      <SettingsCard title="Delete account" description="This permanently deletes your account, your projects and your tasks. Tasks you added to someone else's project pass to its owner. It can't be undone.">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-4 py-2.5 rounded-lg bg-danger text-on-accent text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Delete account
        </button>
      </SettingsCard>

      <ConfirmDialog
        open={open}
        title="Delete your account?"
        message="Your account, projects and tasks will be permanently deleted. Enter your password to confirm."
        confirmLabel="Delete account"
        busy={busy}
        onConfirm={deleteAccount}
        onClose={closeDialog}
      >
        <PasswordField id="delete-password" label="Password" value={password} onChange={setPassword} autoComplete="current-password" />
      </ConfirmDialog>
    </div>
  )
}

export default DataTab

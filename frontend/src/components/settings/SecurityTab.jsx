import { useState } from 'react'
import { toast } from 'react-toastify'
import { PRIMARY_BUTTON } from '../../assets/dummy'
import api, { getErrorMessage } from '../../utils/api'
import ConfirmDialog from '../ConfirmDialog'
import PasswordField from './PasswordField'
import SettingsCard from './SettingsCard'

const EMPTY = { current: '', new: '', confirm: '' }

const LEVELS = [
  { label: 'Too short', bar: 'w-1/12 bg-danger', text: 'text-danger' },
  { label: 'Weak', bar: 'w-1/3 bg-danger', text: 'text-danger' },
  { label: 'Good', bar: 'w-2/3 bg-warning', text: 'text-warning' },
  { label: 'Strong', bar: 'w-full bg-success', text: 'text-success' },
]

const getStrength = (password) => {
  if (password.length < 8) return LEVELS[0]
  const types = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((test) => test.test(password)).length
  const score = types + (password.length >= 12 ? 1 : 0) + (password.length >= 16 ? 1 : 0)
  if (new Set(password).size < 5 || score <= 2) return LEVELS[1]
  return score === 3 ? LEVELS[2] : LEVELS[3]
}

const SecurityTab = ({ onLogout }) => {
  const [passwords, setPasswords] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [busy, setBusy] = useState(false)

  const strength = getStrength(passwords.new)
  const update = (name) => (value) => setPasswords((prev) => ({ ...prev, [name]: value }))

  const changePassword = async (e) => {
    e.preventDefault()
    if (passwords.new.length < 8) return toast.error('New password must be at least 8 characters')
    if (passwords.new !== passwords.confirm) return toast.error('The new passwords do not match')

    setSaving(true)
    try {
      await api.put('/user/password', { currentPassword: passwords.current, newPassword: passwords.new })
      setPasswords(EMPTY)
      toast.success('Password changed')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const logoutAll = async () => {
    setBusy(true)
    try {
      await api.post('/user/logout-all')
      toast.success('Logged out of all devices')
      onLogout()
    } catch (err) {
      toast.error(getErrorMessage(err))
      setBusy(false)
      setDialog(null)
    }
  }

  return (
    <div className="grid xl:grid-cols-2 items-start gap-5">
      <SettingsCard title="Change password">
        <form onSubmit={changePassword} className="space-y-4 max-w-md">
          <PasswordField id="current-password" label="Current password" value={passwords.current} onChange={update('current')} autoComplete="current-password" />
          <div>
            <PasswordField id="new-password" label="New password" value={passwords.new} onChange={update('new')} autoComplete="new-password" />
            {passwords.new ? (
              <div className="mt-2">
                <div className="h-1.5 rounded-full bg-field border border-line overflow-hidden">
                  <div className={`h-full transition-all duration-300 ${strength.bar}`} />
                </div>
                <p aria-live="polite" className={`text-xs font-medium mt-1 ${strength.text}`}>{strength.label}</p>
              </div>
            ) : (
              <p className="text-xs text-muted mt-2">At least 8 characters. Longer is stronger.</p>
            )}
          </div>
          <PasswordField id="confirm-password" label="Confirm new password" value={passwords.confirm} onChange={update('confirm')} autoComplete="new-password" />
          <button type="submit" disabled={saving} className={PRIMARY_BUTTON}>
            {saving ? 'Saving...' : 'Change password'}
          </button>
        </form>
      </SettingsCard>

      <SettingsCard title="Sessions" description="If you think someone else has used your account, change your password first, then log out of all devices.">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setDialog('logout')}
            className="px-4 py-2.5 rounded-lg border border-field-border text-sm font-medium hover:bg-field transition-colors"
          >
            Log out
          </button>
          <button
            type="button"
            onClick={() => setDialog('all')}
            className="px-4 py-2.5 rounded-lg border border-danger text-danger text-sm font-medium hover:bg-danger-soft transition-colors"
          >
            Log out of all devices
          </button>
        </div>
      </SettingsCard>

      <ConfirmDialog
        open={dialog === 'logout'}
        title="Log out?"
        message="You'll need to log in again to see your tasks."
        confirmLabel="Log out"
        onConfirm={onLogout}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === 'all'}
        title="Log out of all devices?"
        message="This ends every session, including this one."
        confirmLabel="Log out everywhere"
        busy={busy}
        onConfirm={logoutAll}
        onClose={() => setDialog(null)}
      />
    </div>
  )
}

export default SecurityTab

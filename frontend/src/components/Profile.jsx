import { useEffect, useState } from 'react'
import { Database, Shield, SlidersHorizontal, UserCircle } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { toast } from 'react-toastify'
import api, { getErrorMessage } from '../utils/api'
import { getAvatarUrl } from '../utils/avatar'
import DataTab from './settings/DataTab'
import PreferencesTab from './settings/PreferencesTab'
import ProfileTab from './settings/ProfileTab'
import SecurityTab from './settings/SecurityTab'

const TABS = [
  { id: 'profile', label: 'Profile', icon: UserCircle },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  { id: 'data', label: 'Data', icon: Database },
]

const Profile = ({ user, setCurrentUser, onLogout, themeChoice, onThemeChange }) => {
  const { tasks } = useOutletContext()
  const [tab, setTab] = useState('profile')
  const [reminders, setReminders] = useState({ loaded: false, enabled: false, available: false })

  useEffect(() => {
    api
      .get('/user/me')
      .then(({ data }) => {
        const { name, email, avatar, emailReminders } = data.user
        setCurrentUser((prev) => prev && { ...prev, name, email, avatar: avatar || getAvatarUrl(name) })
        setReminders({ loaded: true, enabled: Boolean(emailReminders), available: Boolean(data.emailConfigured) })
      })
      .catch((err) => toast.error(getErrorMessage(err)))
  }, [setCurrentUser])

  return (
    <div className="min-w-0">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="text-sm text-muted mt-1">Manage your profile, security and preferences</p>

      <nav aria-label="Settings sections" className="grid grid-cols-2 sm:flex gap-1 my-5 p-1 bg-card border border-line rounded-xl">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => setTab(id)}
            className={`flex flex-1 items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${tab === id ? 'bg-accent-soft text-accent' : 'text-muted hover:text-accent'}`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </nav>

      {tab === 'profile' && <ProfileTab user={user} setCurrentUser={setCurrentUser} />}
      {tab === 'security' && <SecurityTab onLogout={onLogout} />}
      {tab === 'preferences' && (
        <PreferencesTab
          themeChoice={themeChoice}
          onThemeChange={onThemeChange}
          reminders={reminders}
          setReminders={setReminders}
        />
      )}
      {tab === 'data' && <DataTab tasks={tasks} onLogout={onLogout} />}
    </div>
  )
}

export default Profile

import { useState } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { baseControlClasses, FILTER_LABELS, FILTER_OPTIONS } from '../../assets/dummy'
import { getPreferences, savePreferences } from '../../utils/preferences'
import SettingsCard from './SettingsCard'

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

const TASK_DEFAULTS = [
  {
    name: 'priority',
    label: 'Priority for new tasks',
    options: ['Low', 'Medium', 'High'].map((value) => [value, value]),
  },
  {
    name: 'sort',
    label: 'Sort tasks by',
    options: [['newest', 'Newest first'], ['oldest', 'Oldest first'], ['priority', 'Priority']],
  },
  {
    name: 'filter',
    label: 'Dashboard shows',
    options: FILTER_OPTIONS.map((value) => [value, FILTER_LABELS[value]]),
  },
]

const PreferencesTab = ({ themeChoice, onThemeChange }) => {
  const [preferences, setPreferences] = useState(getPreferences)

  const updatePreference = (e) => {
    const next = { ...preferences, [e.target.name]: e.target.value }
    setPreferences(next)
    savePreferences(next)
  }

  return (
    <div className="grid xl:grid-cols-2 items-start gap-5">
      <SettingsCard title="Appearance" description="System follows your device's setting.">
        <div className="flex flex-wrap gap-3">
          {THEMES.map(({ value, label, icon: Icon }) => {
            const active = themeChoice === value
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => onThemeChange(value)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${active ? 'border-accent bg-accent-soft text-accent' : 'border-field-border hover:bg-field'}`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            )
          })}
        </div>
      </SettingsCard>

      <SettingsCard title="Task defaults" description="Saved automatically in this browser.">
        <div className="grid sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3 gap-4">
          {TASK_DEFAULTS.map(({ name, label, options }) => (
            <div key={name}>
              <label htmlFor={`default-${name}`} className="block text-sm font-medium mb-1.5">{label}</label>
              <select
                id={`default-${name}`}
                name={name}
                value={preferences[name]}
                onChange={updatePreference}
                className={`${baseControlClasses} h-11`}
              >
                {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </div>
          ))}
        </div>
      </SettingsCard>
    </div>
  )
}

export default PreferencesTab

const KEY = 'preferences'

const DEFAULTS = { priority: 'Low', sort: 'newest', filter: 'all' }

export const getPreferences = () => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    return DEFAULTS
  }
}

export const savePreferences = (preferences) =>
  localStorage.setItem(KEY, JSON.stringify(preferences))

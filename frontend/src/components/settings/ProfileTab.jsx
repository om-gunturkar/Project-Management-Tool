import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { baseControlClasses, PRIMARY_BUTTON } from '../../assets/dummy'
import api, { getErrorMessage } from '../../utils/api'
import { getAvatarUrl, isPhoto } from '../../utils/avatar'
import { resizeImage } from '../../utils/resizeImage'
import Avatar from '../Avatar'
import SettingsCard from './SettingsCard'

const ProfileTab = ({ user, setCurrentUser }) => {
  const fileRef = useRef(null)
  const [profile, setProfile] = useState({ name: user.name, email: user.email })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    setProfile({ name: user.name, email: user.email })
  }, [user.name, user.email])

  const saveAvatar = async (avatar) => {
    await api.put('/user/avatar', { avatar })
    setCurrentUser((prev) => ({ ...prev, avatar: avatar || getAvatarUrl(prev.name) }))
  }

  const handleFile = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return

    setUploading(true)
    try {
      const photo = await resizeImage(file).catch(() => {
        throw new Error("That file couldn't be opened as an image")
      })
      await saveAvatar(photo)
      toast.success('Photo updated')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  const removePhoto = async () => {
    setUploading(true)
    try {
      await saveAvatar('')
      toast.success('Photo removed')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.put('/user/profile', profile)
      setCurrentUser((prev) => ({
        ...prev,
        name: data.user.name,
        email: data.user.email,
        avatar: isPhoto(prev.avatar) ? prev.avatar : getAvatarUrl(data.user.name),
      }))
      toast.success('Profile updated')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid xl:grid-cols-2 items-start gap-5">
      <SettingsCard title="Profile photo" description="JPG, PNG or WebP. It will be cropped to a square.">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar user={user} className="w-20 h-20 text-3xl" />
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            aria-label="Choose a profile photo"
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current.click()}
            className="px-4 py-2.5 rounded-lg border border-field-border text-sm font-medium hover:bg-field disabled:opacity-60 transition-colors"
          >
            {uploading ? 'Saving...' : 'Upload photo'}
          </button>
          {isPhoto(user.avatar) && (
            <button
              type="button"
              disabled={uploading}
              onClick={removePhoto}
              className="px-2 py-2.5 text-sm font-medium text-danger hover:underline disabled:opacity-60"
            >
              Remove
            </button>
          )}
        </div>
      </SettingsCard>

      <SettingsCard title="Personal information">
        <form onSubmit={saveProfile} className="space-y-4 max-w-md">
          <div>
            <label htmlFor="settings-name" className="block text-sm font-medium mb-1.5">Full name</label>
            <input
              id="settings-name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              autoComplete="name"
              className={`${baseControlClasses} h-11`}
              required
            />
          </div>
          <div>
            <label htmlFor="settings-email" className="block text-sm font-medium mb-1.5">Email</label>
            <input
              id="settings-email"
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              autoComplete="email"
              className={`${baseControlClasses} h-11`}
              required
            />
          </div>
          <button type="submit" disabled={saving} className={PRIMARY_BUTTON}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </SettingsCard>
    </div>
  )
}

export default ProfileTab

import { isPhoto } from '../utils/avatar'

const Avatar = ({ user, className = '' }) => {
  const base = `rounded-full shrink-0 ${className}`

  if (isPhoto(user?.avatar)) {
    return <img src={user.avatar} alt="" className={`${base} object-cover`} />
  }

  return (
    <div className={`${base} bg-accent text-on-accent font-bold flex items-center justify-center`}>
      {(user?.name || 'User').charAt(0).toUpperCase()}
    </div>
  )
}

export default Avatar

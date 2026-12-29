export const getAvatarUrl = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=random`

export const isPhoto = (avatar) => Boolean(avatar?.startsWith('data:'))

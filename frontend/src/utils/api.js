import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:4000/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const getErrorMessage = (err) =>
  err.code === 'ERR_NETWORK'
    ? "Can't reach the server. Check that the backend is running."
    : err.response?.data?.message || err.message

export default api

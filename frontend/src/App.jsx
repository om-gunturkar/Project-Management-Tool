import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';

import Layout from './components/Layout';
import Login from './components/Login'
import Signup from './components/Signup'
import Profile from './components/Profile'
import Dashboard from './pages/Dashboard';
import CompletePage from './pages/CompletePage';
import PendingPage from './pages/PendingPage';
import BoardPage from './pages/BoardPage';
import CalendarPage from './pages/CalendarPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectPage from './pages/ProjectPage';
import { getAvatarUrl } from './utils/avatar';

const getInitialTheme = () => {
  const saved = localStorage.getItem('theme');
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

const App = () => {

  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = localStorage.getItem('currentUser');
    return stored ? JSON.parse(stored) : null
  });

  const [themeChoice, setThemeChoice] = useState(getInitialTheme);
  const [systemDark, setSystemDark] = useState(darkQuery.matches);
  const theme = themeChoice === 'system' ? (systemDark ? 'dark' : 'light') : themeChoice;

  useEffect(() => {
    const handleChange = (e) => setSystemDark(e.matches);
    darkQuery.addEventListener('change', handleChange);
    return () => darkQuery.removeEventListener('change', handleChange);
  }, [])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme])

  const changeTheme = (choice) => {
    setThemeChoice(choice);
    localStorage.setItem('theme', choice);
  }

  const toggleTheme = () => changeTheme(theme === 'dark' ? 'light' : 'dark')

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser))
    }
    else {
      localStorage.removeItem('currentUser');
    }
  }, [currentUser])

  const handleAuthSubmit = data => {
    const user = {
      email: data.email,
      name: data.name || 'User',
      avatar: data.avatar || getAvatarUrl(data.name)
    }
    setCurrentUser(user);
    navigate('/', { replace: true })
  }

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    setCurrentUser(null);
    navigate('/login', { replace: true })
  }, [navigate])

  const themeProps = { theme, onToggleTheme: toggleTheme }

  return (
    <>
    <ToastContainer position='top-center' autoClose={3000} hideProgressBar theme={theme} />
    <Routes>
      <Route path='/login' element={<Login onSubmit={handleAuthSubmit} onSwitchMode={() => navigate('/signup')} {...themeProps} />} />
      <Route path='/signup' element={<Signup onSubmit={handleAuthSubmit} onSwitchMode={() => navigate('/login')} {...themeProps} />} />

      <Route element={currentUser ? <Layout user={currentUser} onLogout={handleLogout} {...themeProps} /> : <Navigate to='/login' replace />}>
        <Route path='/' element={<Dashboard />} />
        <Route path='/board' element={<BoardPage />} />
        <Route path='/calendar' element={<CalendarPage />} />
        <Route path='/projects' element={<ProjectsPage />} />
        <Route path='/projects/:id' element={<ProjectPage />} />
        <Route path='/pending' element={<PendingPage />} />
        <Route path='/complete' element={<CompletePage />} />
        <Route path='/profile' element={<Profile user={currentUser} setCurrentUser={setCurrentUser} onLogout={handleLogout} themeChoice={themeChoice} onThemeChange={changeTheme} />} />
      </Route>


      <Route path='*' element={<Navigate to={currentUser ? '/' : '/login'} replace />} />
    </Routes>
    </>
  )
}

export default App

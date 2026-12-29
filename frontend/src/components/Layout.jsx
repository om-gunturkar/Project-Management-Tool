import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import { Clock, TrendingUp, Zap, Circle } from 'lucide-react'
import { Outlet, useLocation } from 'react-router-dom';
import SearchBox from './SearchBox'
import api, { getErrorMessage } from '../utils/api'
import { getProgress, isMine } from '../utils/tasks'

const PANEL_PAGES = ['/', '/pending', '/complete'];
const NO_SEARCH = ['/profile', '/projects'];

const Layout = ({ onLogout, user, theme, onToggleTheme }) => {

  const { pathname } = useLocation();
  const showPanels = PANEL_PAGES.includes(pathname);
  const showSearch = !NO_SEARCH.includes(pathname);
  const userId = localStorage.getItem('userId');
  const [allTasks, setAllTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshAll = useCallback(async () => {
    try {
      const [taskRes, projectRes] = await Promise.all([api.get('/tasks/gp'), api.get('/projects')]);
      setAllTasks(taskRes.data.tasks);
      setProjects(projectRes.data.projects);
      setInvitations(projectRes.data.invitations);
      setError(null);
    } catch (err) {
      if (err.response?.status === 401) return onLogout();
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => { refreshAll() }, [refreshAll]);

  const tasks = useMemo(() => allTasks.filter((task) => isMine(task, userId)), [allTasks, userId]);

  const stats = useMemo(() => {
    const completedTasks = tasks.filter((task) => task.completed).length;
    return {
      totalCount: tasks.length,
      completedTasks,
      pendingCount: tasks.length - completedTasks,
      completionPercentage: getProgress(tasks),
    };
  }, [tasks]);

  const StatCard = ({ title, value, icon }) => (
    <div className='p-3 rounded-xl bg-field border border-line'>
      <div className='flex items-center justify-between'>
        <p className='text-lg font-bold text-ink leading-none'>{value}</p>
        {icon}
      </div>
      <p className='text-xs text-muted font-medium mt-1.5'>{title}</p>
    </div>
  );

  if (loading) return (
    <div className='min-h-screen bg-page flex items-center justify-center'>
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-page p-6 flex items-center justify-center">
      <div className="bg-danger-soft text-danger p-4 rounded-xl border border-danger max-w-md">
        <p className="font-medium mb-2">Error loading tasks</p>
        <p className="text-sm">{error}</p>
        <button onClick={refreshAll} className='mt-4 py-2 px-4 bg-danger text-on-accent rounded-lg text-sm font-medium hover:opacity-90 transition-opacity'>
          Try Again
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-page text-ink">
      <Navbar user={user} onLogout={onLogout} theme={theme} onToggleTheme={onToggleTheme}
        search={showSearch ? <SearchBox value={search} onChange={setSearch} className='hidden md:block w-full max-w-md mx-6' /> : null} />
      <div className='flex items-start gap-5 p-4 pb-24 md:p-5'>
        <Sidebar user={user} tasks={tasks} invitationCount={invitations.length} />

        <div className={`flex-1 min-w-0 grid grid-cols-1 items-start gap-5 ${showPanels ? 'xl:grid-cols-[minmax(0,1fr)_20rem]' : ''}`}>
          <main className='min-w-0'>
            {showSearch && <SearchBox value={search} onChange={setSearch} className='md:hidden mb-4' />}
            <Outlet context={{ tasks, allTasks, projects, invitations, search, userId, refreshTasks: refreshAll, refreshAll }} />
          </main>

          {showPanels && <aside className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-1">
            <div className="bg-card rounded-xl p-4 shadow-sm border border-line">
              <h3 className='text-lg font-semibold mb-3 text-ink flex items-center gap-2'>
                <TrendingUp className='w-5 h-5 text-accent' />
                Task Statistics
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <StatCard title='Total Tasks' value={stats.totalCount} icon={<Circle className='w-4 h-4 text-accent' />} />
                <StatCard title='Completed Tasks' value={stats.completedTasks} icon={<Circle className='w-4 h-4 text-success' />} />
                <StatCard title='Pending Tasks' value={stats.pendingCount} icon={<Circle className='w-4 h-4 text-warning' />} />
                <StatCard title='Completion Rate' value={`${stats.completionPercentage}%`} icon={<Zap className='w-4 h-4 text-accent' />} />
              </div>

              <hr className='my-4 border-line' />
              <div className="space-y-3">
                <div className="flex items-center justify-between text-muted">
                  <span className='text-sm font-medium flex items-center gap-1.5'>
                    <Circle className='w-3 h-3 text-accent fill-accent' />
                    Task Progress
                  </span>
                  <span className='text-xs bg-accent-soft text-accent px-2 py-0.5 rounded-full'>
                    {stats.completedTasks}/{stats.totalCount}
                  </span>
                </div>
                <div className='relative pt-1'>
                  <div className="h-3 bg-accent-soft rounded-full overflow-hidden">
                    <div className="h-full bg-accent transition-all duration-500"
                      style={{ width: `${stats.completionPercentage}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl p-4 shadow-sm border border-line">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-ink">
                <Clock className='w-5 h-5 text-accent' />
                Recent Activity
              </h3>

              <div className="space-y-1">
                {tasks.slice(0, 3).map((task) => (
                  <div key={task._id || task.id} className='flex items-center justify-between p-2 -mx-2 hover:bg-field rounded-lg transition'>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink break-words">{task.title}</p>
                      <p className="text-xs text-muted mt-1">
                        {task.createdAt ? new Date(task.createdAt).toLocaleDateString() : "No Date"}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ml-2 ${task.completed ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'}`}>
                      {task.completed ? "Done" : "Pending"}
                    </span>
                  </div>
                ))}

                {tasks.length === 0 && (
                  <div className="text-center py-2 px-2">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-accent-soft flex items-center justify-center">
                      <Clock className='w-6 h-6 text-accent' />
                    </div>
                    <p className='text-sm text-muted'>No Recent Activity</p>
                    <p className='text-xs text-muted mt-1'>Tasks will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </aside>}
        </div>
      </div>
    </div>
  );
}

export default Layout;

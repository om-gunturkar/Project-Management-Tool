import React, { useEffect, useState } from 'react'
import { LINK_CLASSES, PRODUCTIVITY_CARD, SIDEBAR_CLASSES, menuItems, TIP_CARD } from '../assets/dummy'
import { NavLink } from 'react-router-dom';
import Avatar from './Avatar'
import { Lightbulb, Menu, Sparkles, X } from 'lucide-react'

const Sidebar = ({ user, tasks, invitationCount = 0 }) => {
  const [mobileOpen, setMobileOpen] = useState(false)

  const totalTasks = tasks?.length || 0
  const completedTasks = tasks?.filter((t) => t.completed).length || 0
  const productivity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const username = (user?.name || 'User').split(' ')[0]

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const renderMenuItems = (isMobile = false) => (
    <ul className='space-y-1'>
      {menuItems.map(({ text, path, icon }) => (
        <li key={text}>
          <NavLink
            to={path}
            end={path === '/'}
            title={text}
            className={({ isActive }) => [
              LINK_CLASSES.base,
              isActive ? LINK_CLASSES.active : LINK_CLASSES.inactive,
              isMobile ? "justify-start" : "lg:justify-start"
            ].join(" ")}
            onClick={() => setMobileOpen(false)}
          >
            <span className={LINK_CLASSES.icon}>
              {icon}
            </span>
            <span className={`${isMobile ? "block" : "hidden lg:block"} ${LINK_CLASSES.text}`}>
              {text}
            </span>
            {path === '/projects' && invitationCount > 0 && (
              <span aria-label={`${invitationCount} new invitations`} className='ml-auto px-1.5 rounded-full bg-accent text-on-accent text-xs font-medium'>{invitationCount}</span>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <div className={SIDEBAR_CLASSES.desktop}>
        <div className="hidden lg:block p-4 border-b border-line">
          <div className="flex items-center gap-3">
            <Avatar user={user} className="w-10 h-10" />
            <div className="min-w-0">
              <h2 className='text-base font-bold text-ink truncate'>Heyy, {username}</h2>
              <p className='text-xs text-accent font-medium flex items-center gap-1 whitespace-nowrap'>
                <Sparkles className='w-3 h-4 ' /> Lets Crush Some Tasks!
              </p>
            </div>
          </div>
        </div>
        <div className="p-3 lg:p-4 space-y-4">
          <div className={`hidden lg:block ${PRODUCTIVITY_CARD.container}`}>
            <div className={PRODUCTIVITY_CARD.header}>
              <h3 className={PRODUCTIVITY_CARD.label}>Productivity</h3>
              <span className={PRODUCTIVITY_CARD.badge}>{productivity}%</span>
            </div>
            <div className={PRODUCTIVITY_CARD.barBg}>
              <div className={PRODUCTIVITY_CARD.barFg} style={{ width: `${productivity}%` }} />
            </div>
          </div>

          {renderMenuItems()}
          <div className="hidden lg:block [@media(max-height:52rem)]:hidden">
            <div className={TIP_CARD.container}>
              <div className='flex items-start gap-3'>
                <div className={TIP_CARD.iconWrapper}>
                  <Lightbulb className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h3 className={TIP_CARD.title}>Tip of the Day</h3>
                  <p className={TIP_CARD.text}>Stay focused and take breaks to boost your productivity!</p>
                  <a href="https://omgunturkar.me/" target='_blank' className='block mt-2 text-sm text-accent hover:underline'>
                    Visit My personal website
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {!mobileOpen && (
        <button aria-label="Open menu" className={SIDEBAR_CLASSES.mobileButton} onClick={() => setMobileOpen(true)}>
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60]">
          <div className={SIDEBAR_CLASSES.mobileDrawerBackdrop} onClick={() => setMobileOpen(false)}>
            <div className={SIDEBAR_CLASSES.mobileDrawer} onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4 border-b border-line pb-2">
                <h2 className='text-lg font-bold text-accent'>Menu</h2>
                <button aria-label="Close menu" className="text-ink hover:text-accent" onClick={() => setMobileOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center gap-3 mb-6 ">
                <Avatar user={user} className="w-10 h-10" />
                <div>
                  <h2 className='text-lg font-bold text-ink'>Heyy, {username}</h2>
                  <p className='text-sm text-accent font-medium flex items-center gap-1'>
                    <Sparkles className='w-3 h-4' /> Lets Crush Some Tasks!
                  </p>
                </div>
              </div>
              {renderMenuItems(true)}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Sidebar

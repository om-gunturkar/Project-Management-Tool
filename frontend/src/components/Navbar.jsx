import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Compass, Settings, LogOut } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog'
import ThemeToggle from './ThemeToggle'


const Navbar = ({ user = {}, onLogout, theme, onToggleTheme, search }) => {
    const menuref = useRef(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const [confirmOpen, setConfirmOpen] = useState(false)
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuref.current && !menuref.current.contains(event.target)) {
                setMenuOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const handleMenuToggle = () => setMenuOpen((prev) => !prev)
    const handleLogout = () => {
        setMenuOpen(false)
        setConfirmOpen(true)
    }
    return (
        <header className='sticky top-0 z-50 bg-card border-b border-line font-sans'>

            <div className='flex items-center justify-between h-16 px-4 md:px-5 w-full'>
                {/*Logo*/}
                <div className='flex items-center gap-2 cursor-pointer group'
                    onClick={() => navigate('/')}>
                    {/* LOGO */}
                    <div className='relative w-10 h-10 flex items-center justify-center rounded-xl bg-accent'>
                        <Compass className='w-6 h-6 text-on-accent' />
                    </div>

                    {/* Brand Name */}
                    <span className='text-xl md:text-2xl font-extrabold text-ink'>FocusFlow
                    </span>
                </div>

                {/* Right Side */}
                {search}
                <div className='flex items-center gap-2 md:gap-4 shrink-0'>
                    <ThemeToggle theme={theme} onToggle={onToggleTheme} />

                    {/* User Dropdown Meny */}
                    <div ref={menuref} className='relative'>
                        <button onClick={handleMenuToggle} className='flex items-center gap-2 px-3 py-2 rounded-full cursor-pointer hover:bg-field transition-colors duration-300 border border-transparent hover:border-line'>
                            <div className="relative">
                                {user.avatar ? (
                                    <img src={user.avatar} alt="Avatar" className='w-9 h-9 rounded-full object-cover shadow-sm' />
                                ) : (
                                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-accent text-on-accent font-semibold shadow-md ">
                                        {user.name?.[0]?.toUpperCase() || 'U'}
                                    </div>
                                )}
                                <div className='absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-success rounded-full border-2 border-card animate-pulse' />
                            </div>

                            <div className="text-left hidden md:block">
                                <p className='text-sm font-medium text-ink'>{user.name}</p>
                                <p className='truncate max-w-32 lg:max-w-56 text-xs text-muted font-normal '>{user.email}</p>
                            </div>

                            <ChevronDown className={`w-4 h-4 text-muted transition-transform duration-300 ${menuOpen ? 'rotate-180' : ""}`} />
                        </button>

                        {menuOpen && (
                            <ul className='absolute top-full mt-2 right-0 w-56 bg-card rounded-2xl shadow-xl border border-line z-50 overflow-hidden animate-fadeIn'>
                                <li className='p-2'>
                                    <button onClick={() => {
                                        setMenuOpen(false)
                                        navigate('/profile')
                                    }}
                                        className='w-full px-4 py-2.5 text-left hover:bg-field rounded-xl text-sm text-ink transition-colors flex items-center gap-2 group' role='menuitem'>
                                        <Settings className='w-4 h-4 text-ink' />Settings
                                    </button>
                                </li>

                                <li className='p-2'>
                                    {/* FIX APPLIED HERE: Ensure 'className' prop is a single string */}
                                    <button onClick={handleLogout} className='flex w-full items-center gap-2 rounded-lg px-4 py-2.5 text-sm hover:bg-field text-danger' role='menuitem' >
                                        <LogOut className='w-4 h-4' />Logout
                                    </button>
                                </li>
                            </ul>
                        )}
                    </div>
                </div>
            </div>
            <ConfirmDialog
                open={confirmOpen}
                title='Log out?'
                message="You'll need to log in again to see your tasks."
                confirmLabel='Log out'
                onConfirm={onLogout}
                onClose={() => setConfirmOpen(false)}
            />
        </header>
    )
}

export default Navbar

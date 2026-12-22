import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth, useCurrentUser } from '@/auth/AuthContext'
import { ROLE_GLYPH, ROLE_LABEL } from '@/lib/labels'
import { cn } from '@/lib/utils'
import { Glyph } from './Badges'

const MAIN_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/incidents', label: 'Incidents' },
  { to: '/status', label: 'Status' },
  { to: '/oncall', label: 'On-call' },
  { to: '/services', label: 'Services' },
  { to: '/my-actions', label: 'My actions' },
  { to: '/reports', label: 'Reports' },
]

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')

export function AppShell() {
  const user = useCurrentUser()
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // Menus remember the page they were opened on, so they close on navigation.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null)
  const [userMenuOpenOn, setUserMenuOpenOn] = useState<string | null>(null)
  const menuOpen = menuOpenOn === location.pathname
  const userMenuOpen = userMenuOpenOn === location.pathname
  const setMenuOpen = (f: (o: boolean) => boolean) => setMenuOpenOn(f(menuOpen) ? location.pathname : null)
  const setUserMenuOpen = (v: boolean | ((o: boolean) => boolean)) =>
    setUserMenuOpenOn((typeof v === 'function' ? v(userMenuOpen) : v) ? location.pathname : null)
  const userMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!userMenuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setUserMenuOpenOn(null)
    const onClick = (e: MouseEvent) => {
      if (!userMenuRef.current?.contains(e.target as Node)) setUserMenuOpenOn(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [userMenuOpen])

  const nav = user.role === 'admin' ? [...MAIN_NAV, { to: '/admin', label: 'Admin' }] : MAIN_NAV
  // OP-1 provisional reading (FR-ADM-02 wins): Viewers cannot declare, so the button is hidden for them.
  const canDeclare = user.role === 'admin' || user.role === 'responder'

  const navLink = ({ isActive }: { isActive: boolean }) =>
    cn(
      'touch flex items-center rounded-md px-2.5 py-1.5 text-sm text-foreground no-underline hover:bg-muted',
      isActive && 'bg-[var(--sev3-b)] font-semibold text-[var(--sev3-t)] shadow-[inset_0_-2px_0_var(--primary)]',
    )

  return (
    <div className="min-h-svh bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-2">
        Skip to content
      </a>
      <header className="flex flex-wrap items-center gap-2 border-b bg-card px-3 py-2 sm:px-4">
        <button
          type="button"
          className="touch inline-flex size-11 items-center justify-center rounded-lg border border-[var(--input)] sm:hidden"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <Glyph>☰</Glyph>
        </button>
        <Link to="/" className="mr-2 font-bold text-foreground no-underline">
          System Tracker
        </Link>
        <nav
          id="main-nav"
          aria-label="Main"
          className={cn('order-last w-full flex-col gap-0.5 sm:order-none sm:flex sm:w-auto sm:flex-row sm:flex-wrap', menuOpen ? 'flex' : 'hidden')}
        >
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLink}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <span className="flex-1" />
        {canDeclare && (
          <Link
            to="/incidents/new"
            className="touch inline-flex min-h-8 items-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground no-underline hover:bg-[var(--primary-hover)]"
          >
            Declare incident
          </Link>
        )}
        {/* ASSUMPTION (spec silent): unread count comes from 02-notifications-integrations; none shown until it exists. */}
        <button
          type="button"
          aria-label="Notifications"
          className="touch inline-flex min-h-8 min-w-8 max-sm:min-w-11 items-center justify-center rounded-lg border border-[var(--input)] px-2"
        >
          <Glyph>🔔</Glyph>
        </button>
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={userMenuOpen}
            aria-controls="user-menu"
            onClick={() => setUserMenuOpen((o) => !o)}
            className="touch flex items-center gap-1.5 rounded-lg px-1 text-sm"
          >
            <i
              aria-hidden="true"
              className="inline-flex size-7 items-center justify-center rounded-full bg-[#C9D4F2] text-[11px] font-bold text-[#1B2A57] not-italic"
            >
              {initials(user.name)}
            </i>
            <span className="max-sm:sr-only">{user.name}</span>
            <span className="text-xs text-muted-foreground max-sm:sr-only">
              <Glyph>{ROLE_GLYPH[user.role]}</Glyph> {ROLE_LABEL[user.role]}
            </span>
          </button>
          {userMenuOpen && (
            <div id="user-menu" role="menu" className="absolute right-0 z-40 mt-1 w-56 rounded-lg border bg-card p-2 shadow-md">
              <div className="px-2 pb-2 text-sm" role="none">
                <b className="block">{user.name}</b>
                <span className="text-muted-foreground">
                  <Glyph>{ROLE_GLYPH[user.role]}</Glyph> {ROLE_LABEL[user.role]} · {user.timezone}
                </span>
              </div>
              <button
                type="button"
                role="menuitem"
                className="touch w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
                onClick={async () => {
                  await signOut()
                  navigate('/sign-in', { replace: true })
                }}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>
      <Outlet />
    </div>
  )
}

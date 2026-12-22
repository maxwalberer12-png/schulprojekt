'use client'

import { useEffect, useState } from 'react'
import { WorksheetExportGate } from '@/components/WorksheetExportGate'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import {
  GraduationCap,
  LogOut,
  BookOpen,
  Calculator,
  Compass,
  Languages,
  ClipboardCheck,
  ChevronRight,
  ChevronLeft,
  Shield,
  LayoutDashboard,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'

const SIDEBAR_SUBJECTS = [
  {
    fach: 'Mathematik',
    label: 'Mathematik',
    grades: 'Kl. 1–4',
    icon: Calculator,
    iconTone: 'bg-blue-50 text-blue-700',
  },
  {
    fach: 'Deutsch',
    label: 'Deutsch',
    grades: 'Kl. 1–4',
    icon: BookOpen,
    iconTone: 'bg-emerald-50 text-emerald-700',
  },
  {
    fach: 'Sachunterricht (HSU)',
    label: 'Sachunterricht',
    grades: 'Kl. 1–4',
    icon: Compass,
    iconTone: 'bg-amber-50 text-amber-800',
  },
  {
    fach: 'Englisch',
    label: 'Englisch (en-GB)',
    grades: 'Kl. 3–4',
    icon: Languages,
    iconTone: 'bg-violet-50 text-violet-700',
  },
] as const

interface DashboardShellProps {
  user: User | null
  children: React.ReactNode
}

export default function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    try { if (localStorage.getItem('schul-assistent.theme') === 'dark') setTheme('dark') }
    catch { /* Optional display preferences must not block the dashboard. */ }
  }, [])

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    try { localStorage.setItem('schul-assistent.theme', next) }
    catch { /* Switching still works without persistent browser storage. */ }
  }

  useEffect(() => {
    try { setSidebarCollapsed(localStorage.getItem('schul-assistent.sidebar-collapsed') === 'true') }
    catch { /* Navigation still works if browser storage is unavailable. */ }
  }, [])

  const toggleSidebar = () => {
    const collapsed = !sidebarCollapsed
    setSidebarCollapsed(collapsed)
    try { localStorage.setItem('schul-assistent.sidebar-collapsed', String(collapsed)) }
    catch { /* Saving this optional display preference must not block the UI. */ }
  }

  const userInitial = (user?.email ?? 'G').charAt(0).toUpperCase()

  return (
    <div data-dashboard-theme={theme} className="min-h-screen bg-slate-50 flex">
      <WorksheetExportGate />
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── SIDEBAR ─────────────────────────────────────────── */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-72 bg-white border-r border-gray-200 z-30
          flex flex-col shadow-xl shrink-0
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:shadow-none lg:sticky lg:top-0 lg:h-screen lg:z-20
          ${sidebarCollapsed ? 'lg:w-0 lg:border-r-0' : 'lg:w-72'}
        `}
      >
        <button
          type="button"
          data-sidebar-toggle="true"
          aria-label={sidebarCollapsed ? 'Navigation ausklappen' : 'Navigation einklappen'}
          title={sidebarCollapsed ? 'Navigation ausklappen' : 'Navigation einklappen'}
          aria-expanded={!sidebarCollapsed}
          aria-controls="dashboard-navigation"
          onClick={toggleSidebar}
          className={`hidden lg:flex absolute top-5 z-40 w-9 h-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm hover:bg-blue-50 hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${sidebarCollapsed ? 'left-2' : '-right-[18px]'}`}
        >
          {sidebarCollapsed ? <ChevronRight className="w-5 h-5" aria-hidden="true" /> : <ChevronLeft className="w-5 h-5" aria-hidden="true" />}
        </button>
        <div id="dashboard-navigation" className={`flex flex-col h-full min-h-0 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-gray-900 text-base leading-tight block">
              Schul-Assistent
            </span>
            <span className="text-xs text-gray-400">KI für Grundschule</span>
          </div>
          {/* Mobile Close */}
          <button
            type="button"
            aria-label="Menü schließen"
            className="ml-auto lg:hidden text-gray-400 hover:text-gray-600"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          {/* Übersicht */}
          <Link
            href="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className={`
              flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm font-medium transition-all
              ${pathname === '/dashboard'
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }
            `}
          >
            <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
            <span>Übersicht</span>
            {pathname === '/dashboard' && (
              <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
            )}
          </Link>

          {/* Fächer */}
          <div className="mt-5 mb-2 px-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Fächer
            </span>
          </div>

          {SIDEBAR_SUBJECTS.map((item) => {
            const Icon = item.icon
            const href = `/dashboard/tool/aufgaben-differenziert?fach=${encodeURIComponent(item.fach)}`
            return (
              <Link
                key={item.fach}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl mb-0.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-all group"
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${item.iconTone}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="truncate">{item.label}</span>
                <span className="ml-auto text-[11px] text-gray-400">{item.grades}</span>
              </Link>
            )
          })}

          {/* Schnellaktionen */}
          <div className="mt-5 mb-2 px-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Modus
            </span>
          </div>

          <Link
            href="/dashboard/tool/aufgaben-differenziert?mode=probearbeit"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-xl mb-0.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-all group"
          >
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 bg-amber-50 text-amber-800">
              <ClipboardCheck className="w-3.5 h-3.5" />
            </div>
            <span className="truncate">Probearbeit erstellen</span>
            <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-40 transition-opacity" />
          </Link>
        </nav>

        {/* User & Logout */}
        <div className="border-t border-gray-100 p-4 space-y-3">
          {/* DSGVO-Badge */}
          <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-xl">
            <Shield className="w-4 h-4 text-green-600 flex-shrink-0" />
            <span className="text-xs text-green-700 font-medium">DSGVO-konform · EU-Daten</span>
          </div>

          {/* User */}
          <div className="flex items-center gap-3 px-1">
            <div className="w-9 h-9 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
              {userInitial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate">{user?.email ?? 'Gast'}</p>
              <p className="text-xs text-gray-400">{user ? 'Lehrkraft' : 'PDF-Export nach Anmeldung'}</p>
            </div>
          </div>

          {/* Logout */}
          {user ? <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Abmelden</span>
            </button>
          </form> : <Link href="/login" className="block px-3 py-2.5 text-sm text-blue-700">Anmelden</Link>}
        </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Top Bar */}
        <header data-dashboard-header className={`bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4 sticky top-0 z-10 ${sidebarCollapsed ? 'lg:pl-14' : ''}`}>
          {/* Mobile Hamburger */}
          <button
            className="lg:hidden text-gray-500 hover:text-gray-700 p-1"
            onClick={() => setSidebarOpen(true)}
            aria-label="Menü öffnen"
            aria-controls="dashboard-navigation"
            aria-expanded={sidebarOpen}
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Context Label */}
          <div className="dashboard-greeting flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-600 hidden sm:block truncate">
              {pathname === '/dashboard'
                ? 'Grundschul-Werkstatt · LehrplanPLUS Bayern'
                : 'Arbeitsblatt-Generator'}
            </p>
          </div>

          <div id="dashboard-worksheet-controls" className="no-print" />

          <button
            type="button"
            data-theme-toggle="true"
            aria-label={theme === 'light' ? 'Dunkelmodus aktivieren' : 'Hellmodus aktivieren'}
            title={theme === 'light' ? 'Dunkelmodus aktivieren' : 'Hellmodus aktivieren'}
            aria-pressed={theme === 'dark'}
            onClick={toggleTheme}
            className="-my-2 inline-flex shrink-0 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
            <span className="hidden sm:inline">{theme === 'light' ? 'Dunkel' : 'Hell'}</span>
          </button>

          {/* Mobile Logo (when sidebar closed) */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-sm">Schul-Assistent</span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

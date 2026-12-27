'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { WorksheetExportGate } from '@/components/WorksheetExportGate'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import {
  LogOut,
  ClipboardCheck,
  ChevronRight,
  ChevronLeft,
  Shield,
  LayoutDashboard,
  Menu,
  Moon,
  Sun,
  X,
  SlidersHorizontal,
  Zap,
  Calculator,
  CalendarDays,
  AlignJustify,
  BookOpen,
  Building2,
  Search,
  CheckSquare,
  Radio,
  PenLine,
} from 'lucide-react'
const CommandPalette = dynamic(
  () => import('@/components/dashboard/CommandPalette').then(m => m.CommandPalette),
  { ssr: false }
)
const ClassDnaDialog = dynamic(() => import('@/components/ClassDnaDialog'), { ssr: false })
import { DEFAULT_CLASS_DNA, loadClassDna, type TeacherClassDna } from '@/lib/teacherProfile'
import { getRegionalProfile } from '@/lib/regionalProfile'

const SIDEBAR_SUBJECTS = [
  { fach: 'Mathematik', label: 'Mathematik', grades: '1–4', code: 'MA' },
  { fach: 'Deutsch', label: 'Deutsch', grades: '1–4', code: 'DE' },
  { fach: 'Sachunterricht (HSU)', label: 'Sachunterricht', grades: '1–4', code: 'SU' },
  { fach: 'Englisch', label: 'Englisch (en-GB)', grades: '3–4', code: 'EN' },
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
  const [classDna, setClassDna] = useState<TeacherClassDna>(DEFAULT_CLASS_DNA)
  const [classDnaOpen, setClassDnaOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  useEffect(() => {
    setClassDna(loadClassDna())
  }, [])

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

  const isFreeAtelierTool = Boolean(pathname?.startsWith('/dashboard/werkzeug/'))

  const headerContextLabel = (() => {
    const curriculumLabel = getRegionalProfile(classDna.region).curriculumLabel
    if (pathname === '/dashboard') return `Grundschul-Werkstatt · ${curriculumLabel}`
    const map: Record<string, string> = {
      '/dashboard/werkzeug/eigene-woerter': 'Eigene Lernwörter & Texte',
      '/dashboard/werkzeug/vertretung': 'Vertretungspaket (20 Sekunden)',
      '/dashboard/werkzeug/wochenplan': 'Wochenplan & Stationen',
      '/dashboard/werkzeug/korrektur': 'Atelier Korrektur',
      '/dashboard/werkzeug/lernraum': 'Klassenraum Live',
      '/dashboard/werkzeug/notenschluessel': 'Notenschlüssel-Rechner (DACH)',
      '/dashboard/werkzeug/lineatur': 'Blanko-Lineatur-Drucker',
    }
    return (pathname && map[pathname]) || 'Arbeitsblatt-Generator'
  })()

  return (
    <div data-dashboard-theme={theme} className="min-h-screen bg-[var(--atelier-bg)] flex print:block print:min-h-0 print:bg-white">
      {!isFreeAtelierTool && <WorksheetExportGate />}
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
          className={`hidden lg:flex absolute top-5 z-40 w-9 h-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm hover:bg-gray-100 hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--atelier-accent)] ${sidebarCollapsed ? 'left-2' : '-right-[18px]'}`}
        >
          {sidebarCollapsed ? <ChevronRight className="w-5 h-5" aria-hidden="true" /> : <ChevronLeft className="w-5 h-5" aria-hidden="true" />}
        </button>
        <div id="dashboard-navigation" className={`flex flex-col h-full min-h-0 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200">
          <div className="atelier-cta w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 font-serif text-sm font-bold tracking-tight">
            SA
          </div>
          <div>
            <span className="font-semibold text-gray-900 text-sm tracking-tight leading-tight block">
              Schul-Assistent
            </span>
            <span className="text-[11px] text-gray-500">Lehrmittel-Atelier</span>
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
        <nav className="flex-1 px-4 py-5 overflow-y-auto">
          {/* Übersicht */}
          <Link
            href="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className={`
              flex items-center gap-2.5 px-3 py-2 rounded-lg mb-1 text-sm font-medium transition-colors
              ${pathname === '/dashboard'
                ? 'atelier-pill-active'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }
            `}
          >
            <LayoutDashboard className="w-4 h-4 flex-shrink-0 opacity-80" />
            <span>Übersicht</span>
          </Link>

          {/* Fächer */}
          <div className="mt-6 mb-2 px-3">
            <span className="text-[10.5px] font-semibold text-gray-600 uppercase tracking-[0.12em]">
              Fächer
            </span>
          </div>

          {SIDEBAR_SUBJECTS.map((item) => {
            const href = `/dashboard/tool/aufgaben-differenziert?fach=${encodeURIComponent(item.fach)}`
            return (
              <Link
                key={item.fach}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg mb-0.5 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors group"
              >
                <span className="font-mono text-[10px] tracking-wider text-gray-500 w-5 shrink-0">
                  {item.code}
                </span>
                <span className="truncate font-medium">{item.label}</span>
                <span className="ml-auto font-mono text-[10.5px] text-gray-500 tabular-nums">
                  {item.grades}
                </span>
              </Link>
            )
          })}

          {/* Prüfungsformat */}
          <div className="mt-6 mb-2 px-3">
            <span className="text-[10.5px] font-semibold text-gray-600 uppercase tracking-[0.12em]">
              Format
            </span>
          </div>

          <Link
            href="/dashboard/tool/aufgaben-differenziert?mode=probearbeit"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg mb-0.5 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors group"
          >
            <ClipboardCheck className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            <span className="truncate font-medium">Probearbeit</span>
            <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-50 transition-opacity" />
          </Link>

          {/* Alltags-Werkzeuge */}
          <div className="mt-6 mb-2 px-3">
            <span className="text-[10.5px] font-semibold text-gray-600 uppercase tracking-[0.12em]">
              Werkzeuge
            </span>
          </div>
          {([
            ['/dashboard/werkzeug/eigene-woerter', 'Eigene Wörter & Texte', PenLine],
            ['/dashboard/werkzeug/vertretung', 'Vertretung (20 s)', Zap],
            ['/dashboard/werkzeug/wochenplan', 'Wochenplan', CalendarDays],
            ['/dashboard/werkzeug/korrektur', 'Korrekturhilfe', CheckSquare],
            ['/dashboard/werkzeug/lernraum', 'Lernraum Live', Radio],
            ['/dashboard/werkzeug/notenschluessel', 'Notenschlüssel', Calculator],
            ['/dashboard/werkzeug/lineatur', 'Blanko-Lineatur', AlignJustify],
            ['/arbeitsblatt', 'Themenkatalog', BookOpen],
            ['/schulen', 'Für Schulen', Building2],
          ] as const).map(([href, label, ToolIcon]) => {
            const isActive = pathname === href
            return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-1.5 rounded-lg mb-0.5 text-sm transition-colors ${
                isActive
                  ? 'atelier-pill-active font-semibold'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <ToolIcon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'opacity-90' : 'text-gray-400'}`} aria-hidden="true" />
              <span className="truncate font-medium">{label}</span>
            </Link>
            )
          })}
        </nav>

        {/* User & Logout */}
        <div className="border-t border-gray-200 p-4 space-y-3">
          {/* User */}
          <div className="flex items-center gap-3 px-1">
            <div className="w-8 h-8 border border-gray-300 bg-gray-100 text-gray-800 rounded-full flex items-center justify-center font-medium text-xs flex-shrink-0">
              {userInitial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate">{user?.email ?? 'Gast'}</p>
              <p className="text-[11px] text-gray-500">{user ? 'Lehrkraft' : 'Export nach Anmeldung'}</p>
            </div>
          </div>

          {/* Logout / Login */}
          {user ? <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Abmelden</span>
            </button>
          </form> : <Link href="/login" className="block px-3 py-2 text-xs font-medium text-gray-800 border border-gray-200 rounded-lg text-center hover:bg-gray-100 transition-colors">Anmelden</Link>}

          <p className="px-1 text-[10.5px] text-gray-500 flex items-center gap-1.5">
            <Shield className="w-3 h-3 shrink-0" />
            <span>DSGVO · EU-Hosting · Keine Schülerdaten</span>
          </p>
        </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Top Bar */}
        <header data-dashboard-header className={`bg-white border-b border-gray-200 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-3 sticky top-0 z-10 ${sidebarCollapsed ? 'lg:pl-14' : ''}`}>
          {/* Mobile Hamburger */}
          <button
            type="button"
            className="lg:hidden inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--atelier-accent)]"
            onClick={() => setSidebarOpen(true)}
            aria-label="Menü öffnen"
            aria-controls="dashboard-navigation"
            aria-expanded={sidebarOpen}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* Context Label */}
          <div className="dashboard-greeting flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-600 hidden sm:block truncate">
              {headerContextLabel}
            </p>
          </div>

          <div id="dashboard-worksheet-controls" className="no-print" />

          <button
            type="button"
            data-command-palette-trigger="true"
            onClick={() => setCommandOpen(true)}
            aria-label="Schnellsuche öffnen (Strg+K)"
            title="Schnellsuche über alle Themen & Werkzeuge (Strg+K)"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-[#dfdad0] bg-white px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#54504a] hover:bg-[#faf8f4] hover:text-[#14161a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--atelier-accent)]"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Suche</span>
            <kbd className="hidden md:inline rounded border border-[#dfdad0] bg-[#f4f1ea] px-1.5 py-0.5 font-mono text-[10px] text-[#54504a]">Strg+K</kbd>
          </button>

          <button
            type="button"
            data-class-dna-trigger="true"
            aria-label="Klassenprofil und Einstellungen anpassen"
            onClick={() => setClassDnaOpen(true)}
            title="Klassenprofil anpassen: Bundesland/Region, Standardschrift, Inklusion & Eltern-Brücke"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--atelier-accent)]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {getRegionalProfile(classDna.region).shortLabel}
              {classDna.classLabel ? ` · ${classDna.classLabel}` : ` · Kl. ${classDna.defaultGrade}`}
            </span>
          </button>

          <button
            type="button"
            data-theme-toggle="true"
            aria-label={theme === 'light' ? 'Dunkelmodus aktivieren' : 'Hellmodus aktivieren'}
            title={theme === 'light' ? 'Dunkelmodus aktivieren' : 'Hellmodus aktivieren'}
            aria-pressed={theme === 'dark'}
            onClick={toggleTheme}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--atelier-accent)]"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
            <span className="hidden sm:inline">{theme === 'light' ? 'Dunkel' : 'Hell'}</span>
          </button>

          {/* Mobile Logo (when sidebar closed) */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="atelier-cta w-7 h-7 rounded-lg flex items-center justify-center font-serif text-xs font-bold tracking-tight">
              SA
            </div>
            <span className="font-semibold text-gray-900 text-sm">Schul-Assistent</span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 overflow-auto print:p-0 print:overflow-visible">
          {children}
        </main>
      </div>
      {commandOpen && (
        <CommandPalette open={true} onClose={() => setCommandOpen(false)} inAtelier={true} />
      )}
      {classDnaOpen && (
        <ClassDnaDialog
          open={true}
          onClose={() => setClassDnaOpen(false)}
          value={classDna}
          onSave={next => setClassDna(next)}
        />
      )}
    </div>
  )
}

import ToolGrid from '@/components/dashboard/ToolGrid'
import { DashboardQuickStart } from '@/components/dashboard/DashboardQuickStart'
import { TOOLS, TOOL_CATEGORIES } from '@/config/tools.config'
import { createClient, hasSupabaseConfig } from '@/lib/supabase/server'

export const metadata = {
  title: 'Dashboard – Schul-Assistent',
}

export default async function DashboardPage() {
  let isAuthenticated = false
  if (hasSupabaseConfig()) {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      isAuthenticated = Boolean(user)
    } catch {
      isAuthenticated = false
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* 4-Fächer-Schnellstart, letzte Entwürfe & Workflow-Übersicht */}
      <DashboardQuickStart isAuthenticated={isAuthenticated} />

      {/* Weitere Werkzeuge erst einblenden, wenn mehr als ein Tool registriert ist */}
      {TOOLS.length > 1 && (
        <div className="mt-10">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-gray-900">Alle Werkzeuge</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Weitere Assistenten für deine Unterrichtsvorbereitung – DSGVO-konform erstellt.
            </p>
          </div>
          <ToolGrid tools={TOOLS} categories={TOOL_CATEGORIES} />
        </div>
      )}
    </div>
  )
}

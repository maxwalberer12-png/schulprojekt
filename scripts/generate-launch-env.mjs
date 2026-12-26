import fs from 'node:fs'
import path from 'node:path'

// Liest NIEMALS echte .env*-Dateien. Erzeugt ausschließlich ein Platzhalter-Template.
const TEMPLATE = `# =============================================================================
# Schul-Assistent – Produktions-Umgebungsvorlage (.env.production.example)
# =============================================================================
# WICHTIG: Niemals echte Geheimnisse committen. Echte Werte nur direkt auf dem
# Zielsystem (z. B. Hetzner VPS / Deployment-Umgebung) hinterlegen.
# Prüfen mit: node scripts/site-launch-audit.mjs --strict
# =============================================================================

# --- 1. Pflichtangaben (von scripts/site-launch-audit.mjs geprüft) -----------
SITE_OWNER_NAME="Vorname Nachname oder Schulträger / Gesellschaft"
SITE_OWNER_ADDRESS="Straße Hausnummer, PLZ Ort, Deutschland"
SITE_CONTACT_EMAIL="kontakt@example.org"
SITE_URL="https://app.example.org"
SITE_HOSTING_PROVIDER="Hetzner Online GmbH"
SITE_HOSTING_REGION="DE (Nürnberg / Falkenstein, EU)"
SITE_SUPABASE_REGION="EU (eu-central-1 Frankfurt)"
NEXT_PUBLIC_SUPABASE_URL="https://YOUR-PROJECT-REF.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"

# --- 2. Fachliche Launch-Bestätigungen (erst nach echter Prüfung auf true) ---
SITE_LEGAL_REVIEWED="false"
SITE_AUTH_URLS_VERIFIED="false"
SITE_SMTP_VERIFIED="false"
SITE_DPA_VERIFIED="false"
SITE_ABUSE_PROTECTION_VERIFIED="false"
SITE_ACCESSIBILITY_REVIEWED="false"
SITE_LAUNCH_STRICT="true"

# --- 3. Optionale Runtime- & Sicherheits-Flags -------------------------------
NEXT_PUBLIC_SITE_URL="https://app.example.org"
# In Produktion zwingend false lassen:
ALLOW_DEV_AUTH_BYPASS="false"

# --- 4. Optional: Hetzner / PDF-Export (Chromium) ----------------------------
# Pfad zur installierten Chromium-/Chrome-Binary für serverseitigen PDF-Export.
# Beispiel Debian/Ubuntu auf Hetzner VPS: /usr/bin/chromium
CHROME_PATH=""

# --- 5. Optional: KI-Text / Vision / Bildgenerierung -------------------------
# Standardmäßig deaktiviert; nur aktivieren, wenn ein passender Dienst läuft.
ALLOW_LLM_GENERATION="false"
AI_PROVIDER="ollama"
MISTRAL_API_KEY=""
OLLAMA_BASE_URL="http://127.0.0.1:11434"
OLLAMA_MODEL=""
OLLAMA_KEEP_ALIVE="5m"
WORKSHEET_ASSISTANT_OLLAMA_MODEL=""

# Optionale lokale Bildgenerierung (ComfyUI)
ALLOW_AI_IMAGE_GENERATION="false"
COMFYUI_API_URL="http://127.0.0.1:8188"
COMFYUI_PYTHON_PATH=""
`

function main() {
  const args = process.argv.slice(2)
  const shouldPrint = args.includes('--print')
  const shouldWrite = args.includes('--write')
  const forceOverwrite = args.includes('--force')

  if (shouldPrint) {
    process.stdout.write(TEMPLATE)
    return
  }

  const targetPath = path.resolve(process.cwd(), '.env.production.example')
  const exists = fs.existsSync(targetPath)

  if (exists && !shouldWrite && !forceOverwrite) {
    console.log(
      '.env.production.example existiert bereits und wurde nicht überschrieben (nutze --write zum Aktualisieren oder --print zur Ausgabe).'
    )
    return
  }

  fs.writeFileSync(targetPath, TEMPLATE, 'utf8')
  console.log(`Template geschrieben: ${path.basename(targetPath)} (ohne echte Secrets).`)
}

main()

/**
 * PII-Filter – Maskiert personenbezogene Daten vor einer LLM-Übermittlung.
 *
 * Hinweis: Ein heuristischer Textfilter ersetzt keine Datensparsamkeit der
 * Lehrkraft („keine echten Namen oder Schülerdaten eingeben“), verhindert aber
 * versehentliche Weitergabe typischer Kontaktdaten, Anreden und Vornamen.
 */

const KNOWN_FIRST_NAMES = new Set([
  'emma', 'mia', 'hannah', 'hanna', 'sofia', 'sophia', 'lena', 'lea', 'julia', 'anna',
  'lina', 'marie', 'lara', 'lisa', 'nora', 'sarah', 'sara', 'laura', 'katharina', 'klara',
  'clara', 'nina', 'amelie', 'charlotte', 'franziska', 'luisa', 'louisa', 'paula', 'maja',
  'maya', 'leonie', 'jasmin', 'alina', 'ida', 'eva', 'emilia', 'lotte', 'frida', 'frieda',
  'ella', 'mila', 'mathilda', 'matilda', 'greta', 'johanna', 'nele', 'zoe', 'elena', 'tabea',
  'noah', 'leon', 'luca', 'lukas', 'lucas', 'finn', 'felix', 'jonas', 'ben', 'jan',
  'max', 'moritz', 'paul', 'tim', 'tom', 'nico', 'niko', 'david', 'julian', 'tobias',
  'fabian', 'philipp', 'alexander', 'simon', 'michael', 'daniel', 'christian', 'sebastian',
  'maximilian', 'elias', 'luis', 'louis', 'henry', 'henri', 'oskar', 'oscar', 'theo',
  'niklas', 'niclas', 'matteo', 'emil', 'anton', 'liam', 'jakob', 'jacob', 'moritz', 'jannik',
  'cem', 'fatima', 'ayasha', 'aisha', 'mehmet', 'ali', 'zeynep', 'leyla', 'yusuf', 'emir',
  'can', 'elif', 'mina', 'amir', 'omer', 'ömer',
])

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi
const IBAN_RE = /\b[A-Z]{2}\d{2}(?:[ -]?\d{4}){3,6}(?:[ -]?\d{1,4})?\b/gi
const PHONE_RE = /(?:\+49|0049|0)(?:[\s./-]*\d){6,13}\b/g
const BIRTHDATE_RE = /\b((?:(?:geb\.?|geboren)(?:\s+am)?|geburtsdatum|geburtstag)\s*[:.]?\s*)(\d{1,2}\.\d{1,2}\.\d{2,4}|\d{4}-\d{2}-\d{2})/gi
const SALUTATION_NAME_RE = /\b(Herrn?|Frau|Familie|Fam\.|Schüler(?:in)?|Kind)\s+([A-ZÄÖÜa-zäöüß][a-zäöüß-]{2,}(?:\s+[A-ZÄÖÜa-zäöüß][a-zäöüß-]{2,})?)/gi
const CONTEXT_LOWER_NAME_RE = /\b(für|fuer|von|bei|mit|schüler|schueler|schülerin|kind)\s+([a-zäöüß]{3,})(?:\s+([a-zäöüß]{2,}))?\b/gi
const STREET_ADDRESS_RE = /\b[A-ZÄÖÜ][a-zäöüß-]+(?:straße|strasse|str\.|weg|allee|platz|gasse)\s+\d+[a-zA-Z]?\b/g
const WORD_RE = /\b([A-ZÄÖÜ][a-zäöüß]{2,})\b/g

/**
 * Maskiert erkannte personenbezogene Daten im Text.
 * Gibt den gefilterten Text und die Anzahl der Ersetzungen zurück.
 */
export function applyPiiFilter(text: string): {
  filtered: string
  replacements: number
  warning: boolean
} {
  if (!text || text.trim() === '') {
    return { filtered: text, replacements: 0, warning: false }
  }

  let replacements = 0
  let filtered = text

  filtered = filtered.replace(EMAIL_RE, () => {
    replacements++
    return '[E-MAIL]'
  })

  filtered = filtered.replace(IBAN_RE, () => {
    replacements++
    return '[IBAN]'
  })

  filtered = filtered.replace(BIRTHDATE_RE, (_match, prefix: string) => {
    replacements++
    return `${prefix}[DATUM]`
  })

  filtered = filtered.replace(PHONE_RE, match => {
    const digits = match.replace(/\D/g, '')
    if (digits.length < 7) return match
    replacements++
    return '[TELEFON]'
  })

  filtered = filtered.replace(STREET_ADDRESS_RE, () => {
    replacements++
    return '[ADRESSE]'
  })

  filtered = filtered.replace(SALUTATION_NAME_RE, (_match, salutation: string) => {
    replacements++
    return `${salutation} [NAME]`
  })

  filtered = filtered.replace(CONTEXT_LOWER_NAME_RE, (full, prefix: string, first: string, second?: string) => {
    if (!KNOWN_FIRST_NAMES.has(first.toLowerCase())) return full
    replacements++
    return second ? `${prefix} [KIND] [NAME]` : `${prefix} [KIND]`
  })

  filtered = filtered.replace(WORD_RE, match => {
    if (KNOWN_FIRST_NAMES.has(match.toLowerCase())) {
      replacements++
      return '[KIND]'
    }
    return match
  })

  return {
    filtered,
    replacements,
    warning: replacements > 3,
  }
}

/**
 * Wendet den PII-Filter auf alle Felder eines Prompt-Objekts an.
 */
export function filterPromptFields(
  fields: Record<string, string>
): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(fields)) {
    result[key] = applyPiiFilter(value).filtered
  }
  return result
}

/**
 * Baut den finalen Prompt aus dem Template und den (gefilterten) Feldern zusammen.
 */
export function buildPrompt(
  template: string,
  fields: Record<string, string>
): string {
  let prompt = template
  for (const [key, value] of Object.entries(fields)) {
    prompt = prompt.replaceAll(`{{${key}}}`, value || '(keine Angabe)')
  }
  prompt = prompt.replace(/\{\{[^}]+\}\}/g, '(keine Angabe)')
  return prompt
}

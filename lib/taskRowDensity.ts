import type { GeneratedTask } from '@/types/tools'
import { DEUTSCH_KEY_TO_LABEL_MAP } from '@/lib/curriculum/deutsch/deutsch'
import { LOCAL_TYPE_LABELS } from '@/lib/generators/englisch/localLanguageGenerator'
import { HSU_LABELS } from '@/lib/curriculum/sachunterricht/hsu'
import { MATHE_LABEL_TO_KEY } from '@/lib/curriculum/mathe/mathTaskLabels'

const aliases = Object.fromEntries(Object.entries({ ...DEUTSCH_KEY_TO_LABEL_MAP, ...LOCAL_TYPE_LABELS, ...HSU_LABELS }).map(([key, label]) => [label, key]))
export function rowDensityTypeKey(type: string): string {
  const key = MATHE_LABEL_TO_KEY[type] || aliases[type] || type
  // The K3 selector emits the shared renderer task type `achsensymmetrie`.
  return key === 'achsensymmetrie_k3' ? 'achsensymmetrie' : key
}

export function rowDensityChoices(type: string): number[] {
  const key = rowDensityTypeKey(type)
  if (/^basic_(multiply|divide)(_missing)?$/.test(key)) return [1, 2, 3, 4]
  if (/^(schuettelboxen|rechenhaeuser|rechendreiecke|zahlenmauern|zahlenmauern_k3|kopfrechnen|kopfrechnen_k2|kopfrechnen_k3|zwanzigerfeld|vergleich|groesser_kleiner_gleich|zahlen_vergleichen_k3|einmaleins|einmaleins_quadratzahlen|einmaleins_tauschaufgaben|division|division_rest|zehner_einmaleins|schriftlich_addition|schriftlich_subtraktion|schriftlich_fehlende_ziffern|schriftlich_multiplikation|runden|runden_zehner_k3|runden_hunderter_k3|nachbarzahlen_k2|nachbarzahlen_k3|ergaenzen100|laengen_umrechnen_einzeln_k3|laengen_ergaenzen_km|laengen_komma_k3|laengen_komma_k4|laengen_umrechnen_k4|gewichte_umrechnen_einzeln_k3|gewichte_ergaenzen_kg|gewichte_umrechnen_k4|bruchteile_groessen_k4|hohlmasse_ergaenzen_liter|gewichte_hohlmasse|zeiteinheiten_k3|geld_schriftlich|geld_vergleich_k2)$/.test(key)) return [1, 2, 3, 4]
  if (/^(uhrzeit_ablesen|uhrzeit_zeichnen|einmaleins|division|analogie|aufgabenfamilien)$/.test(key)) return [1, 2]
  if (rowDensityRestriction(key)) return []
  return [1, 2]
}

export function applyTaskRowDensity(task: GeneratedTask, value: unknown): GeneratedTask {
  const { rowDensity: _density, paginationGridCols: _geometry, ...rest } = task
  const cols = typeof value === 'number' && rowDensityChoices(task.type || '').includes(value) ? value : undefined
  return { ...rest, ...(cols ? { rowDensity: cols } : {}) }
}

export function taskDensityValue(settings: Record<string, number>, type: string): number | undefined {
  return settings[rowDensityTypeKey(type)] ?? settings[type]
}

export function rowDensityRestriction(type: string): string | undefined {
  const key = rowDensityTypeKey(type)
  if (key === 'raetsel_kreuzwort') return 'Kreuzworträtsel mit Hinweisliste: volle Breite.'
  if (/^(strichliste_zaehlen|geometrie_formen_zaehlen|raum_gitter_orientierung|raum_pfeile_zaehlen|raum_gitter_zeichnen|zahlenstrahl_1000|zahlenstrahl|balkendiagramm_k3|diagramm_k2|diagramm|tabelle_k2|tabellen|kombinatorik_k2|wuerfelnetze)$/.test(key)) return 'Gemeinsame Grafik: bleibt einmal in voller Breite.'
  if (/messen|massstab|maßstab|recht.*winkel|kreis.*zeichnen/.test(key)) return 'Maßhaltige Zeichnung: feste Größe und volle Breite.'
  if (/lesetext|lesespur|abschreib|schlangen|buchstaben_training|lese_mal/.test(key)) return 'Zusammenhängender Text oder Schreibauftrag: volle Breite.'
}

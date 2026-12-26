import type { TripletTier } from './differentiationTriplet'
import { TRIPLET_META } from './differentiationTriplet'

export type BatchPacketKind = 'triplet' | 'probearbeit_ab'

export interface BatchPacketEntry {
  id: string
  badge: string
  subtitle?: string
  worksheetJson: string
  isSolution?: boolean
  tier?: TripletTier
  probearbeitGroup?: 'A' | 'B'
}

export interface BatchPacketSpec {
  kind: BatchPacketKind
  title: string
  entries: BatchPacketEntry[]
}

export function buildTripletBatchPacket(
  baseTitle: string,
  tierPayloads: Record<TripletTier, string>,
  includeSolutions: boolean
): BatchPacketSpec {
  const tiers: TripletTier[] = ['basis', 'regel', 'profi']
  const entries: BatchPacketEntry[] = []

  tiers.forEach(tier => {
    const meta = TRIPLET_META[tier]
    const payload = tierPayloads[tier]
    if (!payload) return
    entries.push({
      id: `triplet-${tier}-student`,
      badge: `${meta.symbol} ${meta.teacherLabel}`,
      subtitle: meta.description,
      worksheetJson: payload,
      isSolution: false,
      tier,
    })
  })

  if (includeSolutions) {
    tiers.forEach(tier => {
      const meta = TRIPLET_META[tier]
      const payload = tierPayloads[tier]
      if (!payload) return
      entries.push({
        id: `triplet-${tier}-solution`,
        badge: `${meta.symbol} ${meta.teacherLabel} · Lösung`,
        subtitle: 'Lösungsblatt für die Lehrkraft',
        worksheetJson: payload,
        isSolution: true,
        tier,
      })
    })
  }

  return {
    kind: 'triplet',
    title: `3-fach-Paket: ${baseTitle || 'Arbeitsblatt'}`,
    entries,
  }
}

export function buildProbearbeitAbBatchPacket(
  baseTitle: string,
  groupAJson: string,
  groupBJson: string,
  includeSolutions: boolean
): BatchPacketSpec {
  const entries: BatchPacketEntry[] = []
  if (groupAJson) {
    entries.push({
      id: 'probearbeit-a-student',
      badge: 'Gruppe A',
      subtitle: 'Schülerblatt',
      worksheetJson: groupAJson,
      isSolution: false,
      probearbeitGroup: 'A',
    })
  }
  if (groupBJson) {
    entries.push({
      id: 'probearbeit-b-student',
      badge: 'Gruppe B',
      subtitle: 'Parallelversion gegen Abschreiben',
      worksheetJson: groupBJson,
      isSolution: false,
      probearbeitGroup: 'B',
    })
  }
  if (includeSolutions) {
    if (groupAJson) {
      entries.push({
        id: 'probearbeit-a-solution',
        badge: 'Gruppe A · Lösung',
        subtitle: 'Lösungsblatt für die Lehrkraft',
        worksheetJson: groupAJson,
        isSolution: true,
        probearbeitGroup: 'A',
      })
    }
    if (groupBJson) {
      entries.push({
        id: 'probearbeit-b-solution',
        badge: 'Gruppe B · Lösung',
        subtitle: 'Lösungsblatt für die Lehrkraft',
        worksheetJson: groupBJson,
        isSolution: true,
        probearbeitGroup: 'B',
      })
    }
  }

  return {
    kind: 'probearbeit_ab',
    title: `Probearbeit A + B: ${baseTitle || 'Probearbeit'}`,
    entries,
  }
}

import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const WORD_PROBLEM_4_REASONING = 'sachaufgaben_entdecken_k4'
export interface WordProblem4Data { a: number; b: number; c: number; result: number; second?: number; packs?: number[][]; costs?: number[] }
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const money = (cents: number) => (cents / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
const blank = (answer: number | string) => ({ answer: String(answer), width: 110, height: 36 })

export function generateWordProblem4Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<WordProblem4Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const name = ['Mia', 'Ben', 'Lina', 'Emil'][rand(0, 3)], a = rand(20, 28), b = rand(6, 18) * 50, c = rand(6, 15) * 1000
    const item: ReasoningItem<WordProblem4Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 200, data: { a, b, c, result: a * b + c } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'tripCost'
      item.prompt = `${name} plant einen Ausflug für ${a} Kinder. Der Eintritt kostet pro Kind ${money(b)} €. Der Bus kostet für alle zusammen ${money(c)} €. Weitere Kosten gibt es nicht. Wie viel kostet der Ausflug insgesamt? Notiere die Teilrechnungen und einen Antwortsatz.`
      item.lines = [['Gesamtkosten (€):', blank(money(a * b + c))]]
      item.solution = `Eintritte: ${a} · ${money(b)} € = ${money(a * b)} €. Dazu Bus: ${money(a * b)} € + ${money(c)} € = ${money(a * b + c)} €. Der Ausflug kostet insgesamt ${money(a * b + c)} €. Andere richtige Rechenwege mit passenden Einheiten und Antwortsatz gelten.`
    } else if (level === 'AB_I') {
      const start = rand(8, 11) * 60 + rand(0, 3) * 15, ride = rand(25, 55), walk = rand(5, 15), end = start + ride + walk + 15
      item.variant = 'tripTime'; item.data = { a: start, b: ride, c: walk, result: end }
      item.prompt = `${name} fährt um ${time(start)} Uhr los. Die Busfahrt dauert ${ride} min, der Fußweg danach ${walk} min. Anschließend macht die Gruppe 1/4 h Pause. Wann endet die Pause? Rechne die Viertelstunde um und zeige die Zeitabschnitte.`
      item.lines = [['1/4 h (min):', blank(15)], ['Ende der Pause (Uhr):', blank(time(end))]]
      item.solution = `1/4 h = 60 min : 4 = 15 min. Dauer insgesamt ${ride} + ${walk} + 15 = ${ride + walk + 15} min. ${time(start)} Uhr plus ${ride} min ergibt ${time(start + ride)} Uhr; plus ${walk} min ergibt ${time(start + ride + walk)} Uhr; nach der Pause ist es ${time(end)} Uhr. Andere richtige Zeitwege gelten.`
    } else if (level === 'AB_II' && slot % 4 === 0) {
      const sizeA = rand(4, 6), sizeB = rand(7, 10), priceA = sizeA * rand(9, 15) * 10, priceB = sizeB * rand(5, 10) * 10
      const costA = Math.ceil(a / sizeA) * priceA, costB = Math.ceil(a / sizeB) * priceB
      item.variant = 'packCompare'; item.data = { a, b: sizeA, c: sizeB, result: costA, second: costB, costs: [priceA, priceB] }
      item.prompt = `${name} braucht mindestens ${a} Hefte. Angebot A: ${sizeA} Hefte für ${money(priceA)} €. Angebot B: ${sizeB} Hefte für ${money(priceB)} €. Es gibt nur volle Packungen. Vergleiche einen Einkauf nur mit A und einen nur mit B: Anzahl Packungen, gekaufte Hefte, Überschuss und Gesamtkosten. Welche Wahl ist günstiger? Begründe, warum der Stückpreis allein nicht genügt.`
      item.lines = [['Kosten A (€):', blank(money(costA)), 'B (€):', blank(money(costB))]]
      item.solution = `A: ${Math.ceil(a / sizeA)} Packungen, ${Math.ceil(a / sizeA) * sizeA} Hefte, ${Math.ceil(a / sizeA) * sizeA - a} übrig, ${money(costA)} €. B: ${Math.ceil(a / sizeB)} Packungen, ${Math.ceil(a / sizeB) * sizeB} Hefte, ${Math.ceil(a / sizeB) * sizeB - a} übrig, ${money(costB)} €. ${costA === costB ? 'Beide kosten gleich viel.' : `Nur ${costA < costB ? 'A' : 'B'} ist hier günstiger, um ${money(Math.abs(costA - costB))} €.`} Volle Packungen können einen Überschuss erzwingen; für diese Frage sind die tatsächlichen Gesamtkosten entscheidend. Mischkäufe sind nicht Teil dieses Vergleichs.`
    } else if (level === 'AB_II' && slot % 4 === 1) {
      item.variant = 'missingInformation'
      item.prompt = `${a} Kinder und 2 Erwachsene besuchen ein Museum. Ein Kind zahlt ${money(b)} € Eintritt. Der Bus kostet insgesamt ${money(c)} €. Wie viel kostet alles zusammen? Prüfe, ob die Angaben genügen. Berechne den sicher bestimmbaren Teil, nenne die fehlende Angabe und zeige mit zwei möglichen Ergänzungen, warum es kein eindeutiges Gesamtergebnis gibt.`
      item.lines = [['Kinder + Bus (€):', blank(money(a * b + c))]]
      item.solution = `Kinder und Bus: ${a} · ${money(b)} € + ${money(c)} € = ${money(a * b + c)} €. Der Eintrittspreis für die beiden Erwachsenen fehlt. Bei freiem Eintritt für Erwachsene wären es ${money(a * b + c)} €; bei je ${money(b)} € wären es ${money(a * b + c + b * 2)} €. Beide Ergänzungen passen zu den Angaben. Andere plausible unterschiedliche Ergänzungen mit korrekter Rechnung gelten. Ohne weitere Angabe kein eindeutiger Gesamtpreis.`
    } else if (level === 'AB_II' && slot % 4 === 2) {
      const seats = rand(8, 12), full = rand(2, 3), rest = rand(1, seats - 1), people = seats * full + rest
      item.variant = 'busRemainder'; item.data = { a: people, b: seats, c: rest, result: full + 1 }
      item.prompt = `${people} Personen sollen gleichzeitig in Kleinbussen mit je ${seats} Fahrgastplätzen fahren. Die Fahrer haben eigene Plätze. ${name} rechnet ${people} : ${seats} = ${full} Rest ${rest} und bestellt ${full} Busse. Prüfe und verbessere. Wie viele Busse sind mindestens nötig und wie viele Fahrgastplätze bleiben frei? Begründe die Bedeutung des Restes.`
      item.lines = [['Busse:', blank(full + 1)], ['Freie Plätze:', blank((full + 1) * seats - people)]]
      item.solution = `${full} Busse haben ${full * seats} Fahrgastplätze; ${rest} Personen hätten keinen Platz. Es ist ein weiterer Bus nötig: mindestens ${full + 1} Busse. Dann sind ${(full + 1) * seats} Plätze vorhanden und ${(full + 1) * seats - people} frei. Der Rest zählt mitfahrende Personen und darf nicht weggelassen werden.`
    } else if (level === 'AB_II') {
      const price1 = rand(12, 18) * 100 + rand(1, 9) * 10, price2 = rand(14, 22) * 100 + rand(1, 9) * 10
      const approx1 = Math.round(price1 / 100) * 100, approx2 = Math.round(price2 / 100) * 100
      const exactSum = price1 + price2, budget = 5000, change = budget - exactSum
      item.variant = 'exactVsEstimate'; item.space = 240
      item.data = { a: budget, b: price1, c: price2, result: change, second: approx1 + approx2 }
      item.prompt = `${name} hat 50,00 € und kauft zwei Dinge für ${money(price1)} € und ${money(price2)} €. Frage 1: Reicht das Geld? Frage 2: Wie viel Wechselgeld gibt es genau? Entscheide begründet, für welche Frage ein Überschlag genügt und wo exakt gerechnet werden muss. Notiere deinen Überschlag und berechne das exakte Wechselgeld.`
      item.lines = [['Überschlag (ca. €):', blank(money(approx1 + approx2))], ['Exaktes Wechselgeld (€):', blank(money(change))]]
      item.solution = `Frage 1 (Reicht das Geld?): Hier genügt ein Überschlag: ca. ${money(approx1)} € + ${money(approx2)} € = ${money(approx1 + approx2)} € < 50,00 €. Das Geld reicht sicher. Frage 2 (Wechselgeld): Hier muss exakt auf den Cent gerechnet werden: 50,00 € − (${money(price1)} € + ${money(price2)} €) = 50,00 € − ${money(exactSum)} € = ${money(change)} €. Begründung: Überschläge dienen der schnellen Orientierung und Machbarkeit; Bezahlung und Rückgeld verlangen genaue Cent-Beträge. Andere plausible Rundungen mit korrekter Rechnung und Begründung gelten.`
    } else if (slot % 3 === 0) {
      const small = rand(2, 4), large = small + rand(1, 3)
      const validTotals: number[] = []
      for (let t = 2 * large; t <= 10 * large; t++) {
        let count = 0
        for (let x = 0; x * small <= t; x++) if ((t - x * small) % large === 0) count++
        // Bound the comparison workload; physical handwriting fit needs print review.
        if (count >= 2 && count <= 6) validTotals.push(t)
      }
      const total = validTotals[Math.floor(Math.random() * validTotals.length)]
      const priceA = rand(5, 9) * 20, priceB = rand(8, 14) * 20, packs: number[][] = []
      for (let x = 0; x <= Math.floor(total / small); x++) for (let y = 0; y <= Math.floor(total / large); y++) if (x * small + y * large === total) packs.push([x, y])
      const costs = packs.map(([x, y]) => x * priceA + y * priceB), best = Math.min(...costs)
      item.variant = 'allPicnicPlans'; item.space = 280; item.data = { a: total, b: small, c: large, result: best, packs, costs: [priceA, priceB] }
      item.prompt = `Für ein Picknick werden genau ${total} Brötchen gebraucht. Eine kleine Packung enthält ${small} Stück und kostet ${money(priceA)} €, eine große enthält ${large} Stück und kostet ${money(priceB)} €. Es dürfen keine Brötchen übrig bleiben. Finde alle möglichen Anzahlen kleiner und großer Packungen, berechne jede Gesamtsumme und bestimme alle günstigsten Pläne. Von einer Sorte darfst du 0 kaufen. Begründe die Vollständigkeit.`
      item.solution = `${packs.map(([x, y], j) => `(${x} klein; ${y} groß): ${money(costs[j])} €`).join('; ')}. Günstig: ${packs.filter((_, j) => costs[j] === best).map(([x, y]) => `(${x}; ${y})`).join(', ')} für ${money(best)} €. Jede kleine Anzahl von 0 bis ${Math.floor(total / small)} wurde geprüft; die übrigen Brötchen müssen ohne Rest durch ${large} teilbar sein. Damit fehlt kein Plan. Andere vollständige Suchordnungen mit schlüssiger Begründung gelten.`
    } else if (slot % 3 === 1) {
      const countKids = rand(22, 28), perKid = 500, totalMl = countKids * perKid
      const bottles = Math.ceil(totalMl / 1000)
      item.variant = 'benchmarkEstimate'; item.space = 280
      item.data = { a: countKids, b: perKid, c: bottles, result: totalMl }
      item.prompt = `Für ein Klassenfest mit ${countKids} Kindern werden Getränke geplant. Es gibt keine genaue Verbrauchsangabe. Wähle als Richtwert eine begründete Bezugsgröße (z. B. 2 Becher mit je 250 ml = 500 ml oder 1/2 l pro Kind). Berechne damit den geschätzten Gesamtbedarf in Litern und bestimme, wie viele 1-Liter-Flaschen mindestens gekauft werden müssen. Erkläre, warum man in der Praxis zusätzlich einen Puffer einplant.`
      item.lines = [['Bedarf (ml je Kind):', blank('individuell')], ['Mindestflaschen (1 l):', blank('individuell')]]
      item.solution = `Bezugsgröße: ${perKid} ml (${(perKid / 1000).toLocaleString('de-DE')} l) je Kind. Für ${countKids} Kinder: ${countKids} · ${perKid} ml = ${totalMl} ml = ${(totalMl / 1000).toLocaleString('de-DE')} l. Bei 1-Liter-Flaschen werden mindestens ${bottles} Flaschen benötigt. Pufferbegründung: Einzelne Kinder haben mehr Durst, es kann etwas verschüttet werden, oder es kommen zusätzliche Gäste; ohne Reserve droht Engpass. Andere plausible Bezugsgrößen mit korrekter Rechnung und Puffererklärung gelten.`
    } else {
      const boxes = rand(3, 8), perBox = rand(4, 9), given = rand(1, perBox - 1), result = boxes * perBox - given
      item.variant = 'ownStory'; item.space = 280; item.data = { a: boxes, b: perBox, c: given, result }
      item.prompt = `Erfinde eine passende zweischrittige Sachaufgabe zur Rechnung ${boxes} · ${perBox} − ${given}. Wähle passende Gegenstände und Einheiten. Schreibe eine eindeutige Frage, löse deine Aufgabe und erkläre, wofür jede Zahl und die Reihenfolge der Rechenschritte steht.`
      item.solution = `Beispiel: Es gibt ${boxes} Schachteln mit je ${perBox} Stiften. Jemand verschenkt insgesamt ${given} ${given === 1 ? 'Stift' : 'Stifte'}. Wie viele bleiben? ${boxes} · ${perBox} = ${boxes * perBox}; ${boxes * perBox} − ${given} = ${result}. Es bleiben ${result} Stifte. Kriterien: ${boxes} gleich große Gruppen mit je ${perBox}; genau ${given} werden insgesamt weggenommen, nicht je Gruppe; passende Einheiten, vollständige Angaben, eindeutige Frage, zwei korrekte Rechenschritte und passender Antwortsatz. Andere schlüssige Geschichten gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: WORD_PROBLEM_4_REASONING, title: `Sachaufgaben in Klasse 4 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Lies genau. Notiere Rechnungen, Einheiten und Antwortsätze. Prüfe und begründe.', items, solutionItems: items.map(item => item.solution) }
}

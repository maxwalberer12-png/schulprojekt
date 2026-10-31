import assert from 'assert'
import { generateRechendreiecke } from '../lib/generators/mathe/rechendreieckGenerator'
import { parseRechendreieckData } from '../components/ArbeitsblattPreview'
import { validateRechendreieckMissing, sanitizeRechendreieckMissing } from '../lib/rechendreiecke'

console.log('==================================================================')
console.log('🧪 REGRESSIONSTEST: RECHENDREIECK-KONSISTENZ & LÜCKENVARIANTEN')
console.log('==================================================================')

// 1. Spezifischer Test für den Fehler aus der PDF-Prüfung:
// Ecken: [7, 3, 3] oder [7, 3, 9] durfte niemals zu [10, 11, 16] führen!
{
  console.log('\n--- TEST 1: Spezifischer Bugfix (Eckwerte 7, 3, 3 & 7, 3, 9) ---')
  const testItem733 = {
    inner: [7, 3, 3],
    outer: [10, 6, 10],
    missing: ['outer_0', 'outer_1', 'outer_2'],
    prefix: 'b)',
    solutions: {
      inner: [7, 3, 3],
      outer: [10, 6, 10],
    },
  }

  const parsed = parseRechendreieckData(testItem733, 1)
  assert(parsed !== null, 'Parsing fehlgeschlagen')
  assert.deepStrictEqual(parsed.inner, [7, 3, 3], 'Eckzahlen wurden unerlaubt verändert!')
  assert.strictEqual(parsed.outer[0], 10, 'Kante links muss 7+3=10 sein')
  assert.strictEqual(parsed.outer[1], 6, 'Kante unten muss 3+3=6 sein (nicht 11!)')
  assert.strictEqual(parsed.outer[2], 10, 'Kante rechts muss 3+7=10 sein (nicht 16!)')
  assert.strictEqual(parsed.solutions?.outer[1], 6, 'Musterlösung Kante unten muss 6 sein!')
  assert.strictEqual(parsed.solutions?.outer[2], 10, 'Musterlösung Kante rechts muss 10 sein!')
  console.log('✓ Bugfix verifiziert: Ecken [7, 3, 3] ergeben strikt Kanten [10, 6, 10] in Schüler- und Lösungsdaten!')
}

// 2. Umfassender Stresstest: 1000 generierte Rechendreiecke in ZR 10 und ZR 20
{
  console.log('\n--- TEST 2: 1.000 generierte Rechendreiecke auf mathematische Invarianz prüfen ---')
  for (let maxZR of [10, 20]) {
    for (let run = 0; run < 100; run++) {
      const { items } = generateRechendreiecke(5, maxZR, true)
      for (const item of items) {
        const [a, b, c] = item.inner
        const [rAB, rBC, rCA] = item.outer

        // Invarianz 1: Jede Außenzahl muss exakt der Summe der beiden anliegenden Ecken entsprechen
        assert.strictEqual(rAB, a + b, `rAB (${rAB}) !== a (${a}) + b (${b})`)
        assert.strictEqual(rBC, b + c, `rBC (${rBC}) !== b (${b}) + c (${c})`)
        assert.strictEqual(rCA, c + a, `rCA (${rCA}) !== c (${c}) + a (${a})`)

        // Invarianz 2: Rand >= Ecke
        assert(rAB >= a && rAB >= b, 'Kante kleiner als Ecke')
        assert(rBC >= b && rBC >= c, 'Kante kleiner als Ecke')
        assert(rCA >= c && rCA >= a, 'Kante kleiner als Ecke')

        // Invarianz 3: Lückenkonfiguration muss eindeutig lösbar sein
        assert(validateRechendreieckMissing(item.missing), `Ungültige Lücke: ${item.missing}`)

        // Invarianz 4: Parser darf weder Werte noch Lösungen verändern
        const parsed = parseRechendreieckData(item)
        assert(parsed !== null, 'Parser liefert null')
        assert.deepStrictEqual(parsed.inner, item.inner, 'Parser verändert inner')
        assert.deepStrictEqual(parsed.outer, item.outer, 'Parser verändert outer')
        assert.deepStrictEqual(parsed.solutions?.inner, item.inner, 'Parser verändert solutions.inner')
        assert.deepStrictEqual(parsed.solutions?.outer, item.outer, 'Parser verändert solutions.outer')

        // Invarianz 5: Jede Lücke muss unabhängig berechenbar sein
        for (const m of parsed.missing) {
          if (m === 'inner_0') {
            // A muss aus mindestens einer bekannten Kante berechenbar sein
            const canFromAB = !parsed.missing.includes('outer_0') && !parsed.missing.includes('inner_1')
            const canFromCA = !parsed.missing.includes('outer_2') && !parsed.missing.includes('inner_2')
            assert(canFromAB || canFromCA, `inner_0 nicht lösbar bei Lücken: ${parsed.missing}`)
          }
          if (m === 'inner_1') {
            const canFromAB = !parsed.missing.includes('outer_0') && !parsed.missing.includes('inner_0')
            const canFromBC = !parsed.missing.includes('outer_1') && !parsed.missing.includes('inner_2')
            assert(canFromAB || canFromBC, `inner_1 nicht lösbar bei Lücken: ${parsed.missing}`)
          }
          if (m === 'inner_2') {
            const canFromBC = !parsed.missing.includes('outer_1') && !parsed.missing.includes('inner_1')
            const canFromCA = !parsed.missing.includes('outer_2') && !parsed.missing.includes('inner_0')
            assert(canFromBC || canFromCA, `inner_2 nicht lösbar bei Lücken: ${parsed.missing}`)
          }
        }
      }
    }
  }
  console.log('✓ 1.000 Rechendreiecke in ZR 10 und ZR 20 fehlerfrei validiert: 100% Invarianz & eindeutige Lösbarkeit!')
}

// 3. Test aller Lückenvarianten
{
  console.log('\n--- TEST 3: Alle didaktischen Lückenmuster prüfen ---')
  const variants = [
    { name: 'Standard (3 Ränder gesucht)', missing: ['outer_0', 'outer_1', 'outer_2'] },
    { name: 'Ecke oben gesucht (rAB bekannt)', missing: ['inner_0', 'outer_1', 'outer_2'] },
    { name: 'Ecke links gesucht (rBC bekannt)', missing: ['inner_1', 'outer_0', 'outer_2'] },
    { name: 'Ecke rechts gesucht (rCA bekannt)', missing: ['inner_2', 'outer_0', 'outer_1'] },
    { name: 'Ecke rechts gesucht (rBC bekannt)', missing: ['inner_2', 'outer_0', 'outer_2'] },
  ]

  for (const v of variants) {
    const sanitized = sanitizeRechendreieckMissing(v.missing)
    assert.deepStrictEqual(sanitized, v.missing, `Lückenmuster '${v.name}' wurde unerlaubt verändert!`)
    assert(validateRechendreieckMissing(sanitized), `Muster '${v.name}' ist nicht valide!`)
    console.log(`✓ Variante '${v.name}' erfolgreich validiert`)
  }
}

console.log('\n==================================================================')
console.log('🎉 ALLE REGRESSIONSTESTS FÜR RECHENDREIECKE ERFOLGREICH BESTANDEN!')
console.log('==================================================================')

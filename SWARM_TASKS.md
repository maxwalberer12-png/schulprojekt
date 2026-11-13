# SWARM – sequenzieller Masterplan

Arbeitsmodell für die Abnahme: Sol 6.1 implementiert, prüft und committet jede Task direkt als Single Agent. Keine Delegation an Subagents (kein Gemini Flash). Die Kennzeichnungen [STANDARD] / [COMPLEX] beschreiben den Schwierigkeitsgrad. Vorhandene Implementierungen bleiben erhalten.

## Erneute sequenzielle Abnahme auf Nutzerauftrag

Korrektur nach Nutzerhinweis: Der Neustart ab TASK-001 war eine zu weitgehende Auslegung. TASK-001 bis TASK-007 einschließlich TASK-007A/B waren bereits abgeschlossen; ihre bestehenden Erledigt-Markierungen werden wiederhergestellt, ohne eine neue Vollprüfung zu behaupten. TASK-001 bis TASK-004 wurden zusätzlich erneut geprüft. Die unnötige Wiederholungsprüfung von TASK-005 wurde ohne Dateiänderungen gestoppt. Fortsetzung bei TASK-008, danach strikt eine Task gleichzeitig. Keine späteren Tasks parallel implementieren oder abnehmen.

`DONE` bedeutet: alle ausdrücklich genannten Anforderungen der aktuellen Task erfüllt, aussagekräftige Tests erfolgreich, erforderliche Browser-/PDF-Belege vorhanden, Sol-Prüfung abgeschlossen und Änderungen gezielt committet. Ein grüner Teiltest oder eine Gemini-Selbstauskunft genügt nicht. Fehlende Nachweise oder offene Defekte innerhalb der Task verhindern `DONE` und den Wechsel zur nächsten Task. Spätere Integrationsaufgaben bleiben ausdrücklich offen; die Abnahme einer Shell-Task ist keine Fachfreigabe.

Bekannter Ausgangsbefund: Die uncommittete Umbruchreparatur für TASK-024 ist nicht abgenommen; der Regressionstest zur unveränderten Schreibweise überlanger Wörter ist noch rot. TASK-026 enthält erhaltene Vorarbeiten. Beides wird nicht als erledigt gezählt.

## Arbeitsvertrag

Reihenfolge strikt einhalten. Nutzerfreigabe: Die unter `Files:` genannten Dateien sind der Ausgangsscope, keine harte Dateigrenze mehr. Alle zusätzlichen Projektdateien und Bereiche dürfen ohne erneute Scope-Rückfrage geändert werden, soweit dies nachweislich nötig ist, um die jeweilige aktuelle Task vollständig wie gewünscht umzusetzen und zu prüfen. Notwendige Erweiterungen und Gründe im Task-Befund dokumentieren; keine sachfremden Änderungen. Diese Freigabe ersetzt auch die bisherige Pflicht, bei mehr als drei Dateien anzuhalten. Kein Umordnen, keine neue Aufgabe, kein pauschales Abhaken. Vorhandene Implementierungen gezielt verbessern; keine Doppelstrukturen. Neue Fachdateien brauchen tatsächliche Integration, bevor eine Funktion als über die UI verfügbar gilt. Sequenzielle Abnahme, Schutz fremder Änderungen, Qualitätsprüfungen und die gesonderten Datenschutz-/Auth-/Supabase-/Kostenregeln bleiben bestehen.

Für jeden Task: Architektur/Design/Projektregeln lesen → relevante Fachquellen prüfen → Typen/Logik planen → direkte Test-first-Implementierung durch Sol 6.1 (keine Subagent-Delegation) → `npx tsc --noEmit`, den genannten Verify-Befehl und `git diff --check` erfolgreich ausführen → Diff inhaltlich prüfen → aktuellen Task `[DONE]` setzen → nur freigegebene Dateien mit TASK-ID committen. Kein `git add .`, kein Reset/Clean, keine Supabase-/Auth-/Middleware-/Env-Änderung. Keine Tests abschwächen und keine stillen Netz-/Kostenabhängigkeiten hinzufügen.

Jede Fachprüfung muss Aufgaben UND Lösungen unabhängig validieren, Grenzen testen und bei offenen Antworten Kriterien prüfen. Offizielle Kompetenzbezüge im Testheader oder Fachindex dokumentieren. LehrplanPLUS nutzt Doppeljahrgänge; Klassenverteilung nicht als offizielle jährliche Pflicht ausgeben. 100 % korrekte Lösungen sind Akzeptanzziel, kein durch das Setup bewiesener Zustand. Browser-/PDF-Abnahme ist ausdrücklich von Logiktests getrennt.

# Block 1 – UI, Split-Screen, Druck

## TASK-001 [DONE] [STANDARD] Ruhige Shell-Tokens im bestehenden Workspace
Files: `components/GeneratorWorkspace.tsx`, `tests/generator_workspace_shell.test.cjs`, `faecher/README.md`
Verify: `node tests/generator_workspace_shell.test.cjs`
Scope: Ausschließlich Shell-Flächen auf stone-50/zinc-100, neutrale Rahmen und klaren Tastaturfokus abstimmen. Bestehendes 280–340px-Split-Layout, mobile Stapelung, unabhängiges Scrollen, A4-Maße und Druckverhalten unverändert lassen. Keine Toolbar/Generatorlogik ändern. Test zuerst: tatsächliche React-SSR-Ausgabe von BlankWorksheet und Styles prüfen (JSX-Style im Test korrekt behandeln), neutrale Tokens, Grid und Print-Vertrag absichern. Kein reiner Dateiexistenztest. Fachindex um tatsächlichen Prüfungsumfang und offene Browserabnahme ergänzen.

## TASK-002 [DONE] [COMPLEX] Smart Defaults und erweiterte Einstellungen
Files: `components/dashboard/ToolDetailClient.tsx`, `tests/generator_settings.test.cjs`, `faecher/README.md`
Verify: `node tests/generator_settings.test.cjs`
Scope: Maximal vier primäre Entscheidungsgruppen; restliche Optionen in tastaturbedienbare Accordions. Klassen-/Themenwechsel, aktive Chips und lokale Mengen erhalten. Keine Generator-Ausgabe, APIs oder Auth verändern. Tests prüfen Default-Auswahl, Accordion-Semantik und keine versteckten Pflichtaktionen.

## TASK-003 [DONE] [STANDARD] Direkter Schüler-/Lösungsumschalter
Files: `components/ArbeitsblattToolbar.tsx`, `tests/worksheet_toolbar.test.cjs`, `faecher/README.md`
Verify: `node tests/worksheet_toolbar.test.cjs`
Scope: Schülerblatt/Lösungsblatt sichtbar und semantisch eindeutig; Tastatur, aria-pressed oder tabs, Druckauswahl separat. Beide Modi mit identischen Aufgaben-IDs und stabiler Seitenwahl testen.

## TASK-004 [DONE] [COMPLEX] A4-Print-CSS konsolidieren
Files: `components/ArbeitsblattPrintStyles.tsx`, `tests/worksheet_print_contract.test.cjs`, `faecher/README.md`
Verify: `node tests/worksheet_print_contract.test.cjs`
Scope: A4-Ränder und Seitenfläche ohne Doppelmargen, keine Preview-Transforms oder App-Bedienflächen beim Druck, eindeutige Breaks. Bestehende Maße nicht unbelegt ersetzen. CSS-Rendervertrag für Schüler/Lösung/beide und Mehrseiten testen; tatsächliche PDF-Abnahme folgt TASK-007.

## TASK-005 [DONE] [COMPLEX] Überfüllung und stabile Seitenzuordnung
Files: `lib/mathWorksheetPagination.ts`, `tests/math_pagination.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_pagination.test.cjs`
Scope: Vorhandene Pagination gezielt auf Aufgabenverlust, stabile IDs und unteilbare Überhöhe prüfen; konkreten Fehler mit Test reproduzieren und beheben. Kein stilles Weglassen/Schrumpfen. Kein Neuschreiben funktionierender Logik ohne Befund.

## TASK-006 [DONE] [STANDARD] Pädagogisches Wording und zugängliche Meldungen
Files: `components/ArbeitsblattPreview.tsx`, `tests/worksheet_wording.test.cjs`, `faecher/README.md`
Verify: `node tests/worksheet_wording.test.cjs`
Scope: Technische Diagnosetexte in hilfreiche Lehrkraft-Sprache überführen, Zahlenraum/Zehnerübergang/Lineatur verwenden, Status-/Fehlermeldungen zugänglich machen. Aufgabeninhalt und Pagination unangetastet lassen.

## TASK-007A [DONE] [STANDARD] Reparatur: kopierfester S/W-Druck
Files: `components/ArbeitsblattPrintStyles.tsx`, `components/ArbeitsblattPreview.tsx`, `tests/worksheet_bw_print.test.cjs`
Verify: `node tests/worksheet_bw_print.test.cjs`
Scope: Vom Nutzer ausdrücklich genehmigter Reparaturtask vor TASK-007. Reproduziere im echten Browser die farbigen sichtbaren Lösungsblatt-Stile trotz aktivem S/W-Modus und Print-Media. Korrigiere Farben/Kontraste innerhalb des Arbeitsblatt-Druckbereichs und isoliere dessen Druckfluss von festen Höhen/Overflow der App-Shell (reproduzierte leere Anfangsseite und abgeschnittene PDF-Inhalte); Farbausgabe und Bildschirm-App-Shell erhalten. Dunkle Schrift, kopierbare Linien und unterscheidbare SVG-Füllungen; keine universelle schwarze SVG-Füllung, die Figuren zerstört. A4-Maße, Messstrecken, Pagination und Aufgaben-/Lösungsdaten unverändert lassen. Test-first mit echtem DOM/Print, Schüler/Lösung/beide, sowie Farbausgabe-Regression. Dokumentation nur für tatsächlich bestandene Prüfungen. Kein Supabase-/Auth-Eingriff.

## TASK-007B [DONE] [STANDARD] Reparatur: Druck-Vertragstest nach Hydration bedienen
Files: `tests/worksheet_print_contract.test.cjs`, `faecher/README.md`
Verify: `node tests/worksheet_print_contract.test.cjs`
Scope: Der vorhandene Test klickt Mehrblatt vor React-Hydration; danach wird irrtümlich im Einblatt-Modus generiert und der Test wartet vergeblich auf Druckfreigabe. Vor UI-Aktionen auf tatsächlich gebundene Event-Handler warten und den ausgewählten Mehrblatt-Modus belegen. Keine Produktlogik, Aufgabenmengen, Prüfassertionen oder Auth ändern. Reale bestehende SSR-/CDP-Druckprüfungen müssen bestehen; Diagnose und Grenzen ehrlich dokumentieren.

## TASK-007 [DONE] [COMPLEX] Browser- und PDF-Abnahme der gemeinsamen Shell
Files: `scripts/check_generator_workspace.mjs`, `tests/worksheet_print_geometry.test.cjs`, `faecher/README.md`
Verify: `node scripts/check_generator_workspace.mjs`
Scope: Bestehenden echten Browsercheck um Tastatur, Umschalter und S/W-Print erweitern. Desktop/mobile, leeres Blatt, Mengenwechsel, mehrere Seiten, PDF-A4-MediaBox und keine Überläufe prüfen. Kein Auth-Bypass und keine fingierten Browserbelege. Falls Infrastruktur blockiert: offen lassen. Geometrieprüfer separat testen.

# Block 2 – Mathematik Klassen 1–4

## TASK-008 [DONE] [COMPLEX] Lehrplanmatrix und fachliche Themen-Grenzen
Files: `lib/curriculum/mathe/mathTopicRoutes.ts`, `tests/math_curriculum_boundaries.test.cjs`, `faecher/mathe/LEHRPLAN_ABGLEICH.md`
Verify: `node tests/math_curriculum_boundaries.test.cjs`
Scope: Aktuelle offizielle Kompetenzbereiche 1/2 und 3/4 gegen bestehenden Abgleich prüfen; nur belegte Lücken korrigieren. Sichtbare Chips gehören zum Thema; Nutzerwahl darf nicht überschrieben werden. Keine Vollabdeckung ohne Belege behaupten.

## TASK-009 [DONE] [STANDARD] Klasse 1 Zahlzerlegung und Nullfälle
Files: `lib/generators/mathe/zerlegungAnforderungsbereiche.ts`, `tests/m1_01_zerlegung.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/m1_01_zerlegung.test.cjs`
Scope: Zahlenräume 10/20, Nullzerlegung, Vollständigkeit, Umkehrung und unabhängige Summenprüfung über viele Varianten; vorhandenen Stand erhalten und nur nachgewiesene Fehler beheben.

## TASK-010 [DONE] [COMPLEX] Klasse 1 Addition/Subtraktion und Zehnerübergang
Files: `lib/generators/mathe/universalMathGenerator.ts`, `tests/math_generator_invariants.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_generator_invariants.test.cjs`
Scope: Grenzen 0/1/10/20, mit/ohne Übergang, nichtnegative Ergebnisse, exakte Nutzerauswahl und unabhängige Lösungen prüfen. Kein Reparieren durch Entfernen schwieriger Testfälle.

## TASK-011 [DONE] [STANDARD] Klasse 1 Verdoppeln/Halbieren
Files: `lib/generators/mathe/doubleHalfReasoning.ts`, `tests/math_double_half_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_double_half_reasoning.test.cjs`
Scope: Gerade Halbierungen, sichtbare Darstellungen und AB I–III fachlich testen. Offene Antworten über Kriterien validieren.

## TASK-012 [DONE] [COMPLEX] Klasse 2 Stellenwerte und Zahlenfolgen
Files: `lib/generators/mathe/numberSequenceReasoning.ts`, `tests/math_sequence_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_sequence_reasoning.test.cjs`
Scope: ZR100, Randzahlen, Nachbarn und eindeutige Folgenregeln; Lösungen unabhängig ableiten, unzulässige Mehrdeutigkeit vermeiden.

## TASK-013 [DONE] [COMPLEX] Klasse 2 Einmaleins und Division
Files: `lib/generators/mathe/multiplicationReasoning.ts`, `tests/math_multiplication_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_multiplication_reasoning.test.cjs`
Scope: Kern-/Umkehr-/Tauschaufgaben, Restbedingungen und Division durch Null ausschließen; Produkte und Restgleichung unabhängig prüfen.

## TASK-014 [DONE] [STANDARD] Klasse 2 Geld und Dezimalkomma
Files: `lib/generators/mathe/money100Reasoning.ts`, `tests/math_money100_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_money100_reasoning.test.cjs`
Scope: Ganze Cent intern, €-Schreibweise, Rückgeld und Gleichbeträge unabhängig prüfen; keine Fließkomma-Rundungsfehler.

## TASK-015 [DONE] [COMPLEX] Klasse 3 schriftliches Rechnen
Files: `lib/generators/mathe/written1000Reasoning.ts`, `tests/math_written1000_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_written1000_reasoning.test.cjs`
Scope: Überträge, Entbündeln, fehlende Ziffern, Probe und obere Zahl größer unterer Zahl; Rechenweg und Ergebnis unabhängig prüfen.

## TASK-016 [DONE] [STANDARD] Klasse 3 Geometrie und Messaufgaben
Files: `lib/generators/mathe/geometry3Reasoning.ts`, `tests/math_geometry3_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_geometry3_reasoning.test.cjs`
Scope: Symmetrie, Netze und Lagebeziehungen fachlich prüfen; Antworten und offene Konstruktionen mit nachvollziehbaren Kriterien. Physische Maßprüfung nicht durch Logiktest ersetzen.

## TASK-017 [DONE] [COMPLEX] Klasse 4 Zahlenraum bis Million
Files: `lib/generators/mathe/orientationMillionReasoning.ts`, `tests/math_orientation_million_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_orientation_million_reasoning.test.cjs`
Scope: Stellenwert, Rundungsgrenzen und Nachbarn inklusive 0/1.000.000; kein Überschreiten des ausgewählten Zahlenraums.

## TASK-018 [DONE] [COMPLEX] Klasse 4 Multiplikation
Files: `lib/generators/mathe/multiplication4Reasoning.ts`, `tests/math_multiplication4_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_multiplication4_reasoning.test.cjs`
Scope: Teilprodukte, Stellenverschiebung, Nullziffern und Überschlag mit unabhängiger Rechnung prüfen.

## TASK-019 [DONE] [COMPLEX] Klasse 4 Division und Restprobe
Files: `lib/generators/mathe/division4Reasoning.ts`, `tests/math_division4_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_division4_reasoning.test.cjs`
Scope: Dividend = Divisor × Quotient + Rest, 0 ≤ Rest < Divisor; Rechenweg, Nullen im Quotienten und Zehnerdivisoren unabhängig testen.

## TASK-020 [DONE] [STANDARD] Klasse 4 mehrschrittige Sachaufgaben
Files: `lib/generators/mathe/wordProblem4Reasoning.ts`, `tests/math_word_problem4_reasoning.test.cjs`, `faecher/mathe/README.md`
Verify: `node tests/math_word_problem4_reasoning.test.cjs`
Scope: Einheiten, plausible Größen, unabhängige Antwortsätze und notwendige Zwischenschritte testen; keine zufällige unlösbare Geschichte.

## TASK-021 [DONE] [COMPLEX] Mathe-Gesamtabnahme und Lösungsschlüssel
Files: `scripts/check_math.cjs`, `tests/math_applied_correctness.test.cjs`, `MATHE_FERTIGSTELLUNG.md`
Verify: `npm run qa:math`
Scope: Alle vier Klassen, Größen/Zeit/Daten/Geometrie und arithmetische Lösungen gegen unabhängige Orakel prüfen. Vorhandene Fachtests vollständig ausführen. Befundliste/Restlücken statt pauschaler 100%-Behauptung; fachfremde Dateien nicht ändern.

# Block 3 – Deutsch Klassen 1–4

## TASK-022 [DONE] [STANDARD] Lineatur 1–4 mit Schreibraum
Files: `components/deutsch/GrundschulLineatur.tsx`, `tests/deutsch_lineatur.test.cjs`, `faecher/deutsch/README.md`
Verify: `node tests/deutsch_lineatur.test.cjs`
Scope: Lineaturtypen 1–4, Ober-/Mittel-/Unterlängen, S/W-Linien und Zeilenhöhe explizit testen; geeignete Größen dokumentieren. Keine externen Schriften.

## TASK-023 [DONE] [COMPLEX] Deutsch 1 Silben und Lautzuordnung
Files: `lib/generators/deutsch/deutschGenerator1Klasse.ts`, `tests/deutsch1_silben.test.cjs`, `faecher/deutsch/README.md`
Verify: `node tests/deutsch1_silben.test.cjs`
Scope: Vorhandenen Generator gegen offizielle Kompetenzen 1/2 prüfen, eindeutige Silben/Anlaute, altersgerechte Wörter und korrektes Lösungsblatt. Mehrdeutige Wörter gezielt behandeln.

## TASK-024 [DONE] [STANDARD] Deutsch 1 Abschreibtexte rendern
Files: `components/deutsch/AbschreibUebungSection.tsx`, `tests/deutsch_abschreiben.test.cjs`, `faecher/deutsch/README.md`
Verify: `node tests/deutsch_abschreiben.test.cjs`
Scope: Kurze Vorlage plus genügend freie Schreibzeilen, Umlaute, lange Wörter, Lineaturwahl und kein abgeschnittener Text. Bestehenden Renderer verwenden.

## TASK-025 [DONE] [COMPLEX] Deutsch 2 Silbentrennung und Rechtschreibung
Files: `lib/generators/deutsch/deutschGenerator2Klasse.ts`, `tests/deutsch2_rechtschreibung.test.cjs`, `faecher/deutsch/README.md`, `components/deutsch/klasse2/Silbentrennung2Section.tsx`, `components/deutsch/klasse2/Wortbausteine2Section.tsx`, `components/deutsch/klasse2/GrossKleinschreibung2Section.tsx`
Verify: `node tests/deutsch2_rechtschreibung.test.cjs`
Scope: Trennstellen, Groß-/Kleinschreibung und Wortbausteine mit geprüftem Wortmaterial, eindeutigen Aufgaben und unabhängigen Erwartungslösungen. Vom Nutzer ausdrücklich genehmigte Ausnahme vom Drei-Dateien-Limit: die drei genannten Renderer zusätzlich reparieren. Vollständige Lösungen auch bei ausgeschalteter Lineatur, leere Schülerantwortfelder und kopierfähige S/W-Ausgabe prüfen; Farbmodus erhalten. Reproduzierten Lineatur-Defekt und bestehende S/W-Testabweichung fachlich korrekt beheben, keine Assertions abschwächen. Für die geänderte Darstellung echte Browser-/PDF-Belege erzeugen und prüfen. Andere Task-Dateien bleiben gesperrt.

## TASK-026 [DONE] [STANDARD] Deutsch 2 Wortarten-Darstellung
Files: `components/deutsch/klasse2/NomenVerbAdjektiv2Section.tsx`, `tests/deutsch2_wortarten_render.test.cjs`, `faecher/deutsch/README.md`, `lib/generators/deutsch/deutschGenerator2Klasse.ts`
Verify: `node tests/deutsch2_wortarten_render.test.cjs`
Scope: Nomen/Verb/Adjektiv im Kontext, keine ausschließlich farbliche Codierung; Schülerblatt verrät keine Klassifikation, Lösung vollständig. Vom Nutzer ausdrücklich genehmigte Ausnahme: Generator lib/generators/deutsch/deutschGenerator2Klasse.ts für echte Satzkontexte freigegeben.

## TASK-027 [DONE] [COMPLEX] Deutsch 3 Satzglieder und Umstellprobe
Files: `lib/generators/deutsch/deutschGenerator3Klasse.ts`, `tests/deutsch3_satzglieder.test.cjs`, `faecher/deutsch/README.md`
Verify: `node tests/deutsch3_satzglieder.test.cjs`
Scope: Subjekt/Prädikat, zulässige Umstellungen, Satzgrenzen und Varianten; Satzglieder nicht durch naive Wortposition raten. Offizielle 3/4-Kompetenzen belegen.

## TASK-028 [DONE] [STANDARD] Deutsch 3 Satzglied-Renderer
Files: `components/deutsch/klasse3/Umstellprobe3Section.tsx`, `tests/deutsch3_umstellprobe_render.test.cjs`, `faecher/deutsch/README.md`
Verify: `node tests/deutsch3_umstellprobe_render.test.cjs`
Scope: Zusammengehörige Wortgruppen erkennbar, ausreichender Schreibraum, Lösungskriterien für mehrere richtige Sätze.

## TASK-029 [DONE] [COMPLEX] Deutsch 4 Rechtschreibstrategien
Files: `lib/generators/deutsch/deutschGenerator4Klasse.ts`, `tests/deutsch4_rechtschreibung.test.cjs`, `faecher/deutsch/README.md`
Verify: `node tests/deutsch4_rechtschreibung.test.cjs`
Scope: Verlängern/Ableiten, Wortstamm, das/dass und Zeitformen nur mit klaren Kontexten und geprüften Lösungen. Keine ungültigen Aufgaben durch zufällige Wortersetzung.

## TASK-030 [DONE] [STANDARD] Deutsch 4 Satz- und Wortartendruck
Files: `components/deutsch/klasse4/DasOderDassSection.tsx`, `tests/deutsch4_dasdass_render.test.cjs`, `faecher/deutsch/README.md`
Verify: `node tests/deutsch4_dasdass_render.test.cjs`
Scope: Lückenkontext und Lösungsdarstellung, Nummerierung und Schreibraum sichern. Keine Antworten in sichtbaren Schüler-Markern.

## TASK-031 [DONE] [COMPLEX] Deutsch-Normalweg integrieren und lokal prüfen
Files: `components/dashboard/ToolDetailClient.tsx`, `tests/deutsch_ui_routing.test.cjs`, `faecher/deutsch/README.md`, `components/mathe/MathTaskDispatcher.tsx`, `components/ArbeitsblattPreview.tsx`, `components/ArbeitsblattPreviewTypes.ts`, `lib/curriculum/deutsch/deutsch.ts`, `lib/generators/deutsch/deutschGenerator2Klasse.ts`
Verify: `node tests/deutsch_ui_routing.test.cjs`
Scope: Bestehende lokale Generatoren/Lineatur 1–4 über Klassen-/Themen-/Chipwahl erreichbar; Mischungen und Aufgabenmengen bleiben erhalten. Nur Deutsch-Zweig ändern, andere Fächer regressionsprüfen. Vereinbarung laut Generator und README: rechtschreibstrategien_4 bleibt reiner Generator-Vertrag ohne UI-Präsenz. Der UI-Normalweg umfasst die 11 Typen deutsch_anlaute, deutsch_silbenboegen, deutsch_koenigsbuchstaben, deutsch_abschreiben, deutsch2_silbentrennung, deutsch2_wortbausteine, deutsch2_gross_klein, deutsch2_wortarten, deutsch3_satzglieder, deutsch3_umstellprobe, deutsch4_das_dass. Die bestehenden Section-Komponenten sind standardisiert und unverändert; MathTaskDispatcher bindet sie direkt ein und reicht Lineatur/Optionen durch. Vom Nutzer genehmigte Ausnahme: Vorschau-Routing, Dispatcher, Lineaturweitergabe und fachliche Auslaut-/Lautkorrektur in lib/generators/deutsch/deutschGenerator2Klasse.ts freigegeben. tests/deutsch_ui_routing.test.cjs prüft Routing in ToolDetailClient, Dispatching in MathTaskDispatcher und SSR aller 11 Typen isoliert.

## TASK-032 [DONE] [COMPLEX] Deutsch Browser-/PDF-Abnahme
Files: `scripts/check_deutsch_a4.mjs`, `tests/deutsch_a4_contract.test.cjs`, `faecher/deutsch/README.md`
Verify: `node scripts/check_deutsch_a4.mjs`
Scope: Echte Browser- und PDF-Prüfung Klassen1–4, alle Lineaturen, Silben/Abschreiben/Wortarten/Satzglieder/Rechtschreibung, beide Ansichten und Überfüllung. Reale Artefakte ignoriert speichern, repräsentative Seiten ansehen. Fehlende Browserinfrastruktur nicht durch Erfolg vortäuschen.

# Block 4 – HSU Klassen 1–4

## TASK-033 [DONE] [COMPLEX] HSU-Kompetenzen und typisierter Aufgabenvertrag
Files: `lib/curriculum/sachunterricht/hsu.ts`, `tests/hsu_curriculum.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node tests/hsu_curriculum.test.cjs`
Scope: Offizielle Bereiche Demokratie/Gesellschaft, Körper/Gesundheit, Natur/Umwelt, Zeit/Wandel, Raum/Mobilität, Technik/Kultur der Doppeljahrgänge belegen; klare Typen für Zuordnung, Beschriftung, Quiz und Zeitstrahl samt Lösungskriterien. Keine personenbezogenen Daten.

## TASK-034 [DONE] [STANDARD] HSU 1/2 Zuordnungen
Files: `lib/generators/sachunterricht/zuordnung.ts`, `tests/hsu_zuordnung.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node tests/hsu_zuordnung.test.cjs`
Scope: Eindeutige Kategorien und kindgerechte begrenzte Datenbank für Natur/Alltag; stabile IDs, unabhängiger Lösungsschlüssel und keine doppeldeutigen Kategorien.

## TASK-035 [DONE] [STANDARD] HSU Zuordnungsrenderer
Files: `components/sachunterricht/ZuordnungSection.tsx`, `tests/hsu_zuordnung_render.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node tests/hsu_zuordnung_render.test.cjs`
Scope: Lesbare Zuordnungsflächen, Platz für Linien/Antworten, keine rein farbliche Lösung, SSR-Schüler/Lösung mit vollständigen IDs.

## TASK-036 [DONE] [COMPLEX] HSU 1–4 Beschriftungsaufgaben
Files: `lib/generators/sachunterricht/beschriftung.ts`, `tests/hsu_beschriftung.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node tests/hsu_beschriftung.test.cjs`
Scope: Quellengeprüfte einfache Körper-/Pflanzen-/Umweltbegriffe, lokale Diagrammkoordinaten und eindeutige Begriffszuordnung. Komplexität nach Lernziel statt Fachwortlänge.

## TASK-037 [DONE] [STANDARD] HSU Beschriftungsrenderer
Files: `components/sachunterricht/BeschriftungSection.tsx`, `tests/hsu_beschriftung_render.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node tests/hsu_beschriftung_render.test.cjs`
Scope: Eigene lokale SVGs, lesbare Führungslinien ohne Überschneidung und genügend Schreibraum. Alle SVG-Labels/Alternativen und Lösungseinträge prüfen.

## TASK-038 [DONE] [COMPLEX] HSU 3/4 Quiz und Zeitstrahl
Files: `lib/generators/sachunterricht/quizZeitstrahl.ts`, `tests/hsu_quiz_zeitstrahl.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node tests/hsu_quiz_zeitstrahl.test.cjs`
Scope: Sachlich belegte Quizfragen ohne Fangfragen, zeitliche Reihenfolge und Skala; Distraktoren tatsächlich falsch, Varianten nicht beliebig. Keine gefährlichen Versuche oder wechselnden politischen Fakten ohne Stand/Quelle.

## TASK-039 [DONE] [STANDARD] HSU Quiz-/Zeitstrahlrenderer
Files: `components/sachunterricht/QuizZeitstrahlSection.tsx`, `tests/hsu_quiz_zeitstrahl_render.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node tests/hsu_quiz_zeitstrahl_render.test.cjs`
Scope: Antwortkästchen und Zeitstrahletiketten in S/W, platzgerechte Schüler-/Lösungsdarstellung. Zeitabstände nicht irreführend zeichnen.

## TASK-040 [DONE] [COMPLEX] HSU in die lokale Fachauswahl integrieren
Files: `components/dashboard/ToolDetailClient.tsx`, `tests/hsu_ui_routing.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node tests/hsu_ui_routing.test.cjs`
Scope: HSU-Klassen-/Themenauswahl und lokale strukturierte Generatoren aus TASK033–039 anbinden. Kein Auth-/API-/Supabase-Eingriff. Sichtbare Auswahl, Mengen und Offline-Fähigkeit testen.

## TASK-041 [DONE] [COMPLEX] HSU an gemeinsame Vorschau anbinden
Files: `components/ArbeitsblattPreview.tsx`, `tests/hsu_preview.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node tests/hsu_preview.test.cjs`
Scope: Neue lokale Renderer anhand strukturierter Typen dispatchen, Schüler/Lösung und Seitenumbruch integrieren; keine neue inkompatible Vorschau. Mathe/Deutsch-Regressionen testen.

## TASK-042 [DONE] [COMPLEX] HSU Browser-/Print-Abnahme
Files: `scripts/check_hsu_a4.mjs`, `tests/hsu_print_contract.test.cjs`, `faecher/sachunterricht/README.md`
Verify: `node scripts/check_hsu_a4.mjs`
Scope: Alle vier Aufgabentypen und Klassen1–4 im echten UI plus PDF prüfen, Fakten-/Kompetenzbelege und offene Grenzen festhalten. Keine Vollabdeckung durch bloß vier Beispiele behaupten.

# Block 5 – Englisch Klassen 3/4 und Rätsel

## TASK-043 [DONE] [COMPLEX] Englisch-Kompetenzen und kuratierter Wortschatz
Files: `lib/curriculum/englisch/englisch.ts`, `tests/englisch_curriculum.test.cjs`, `faecher/englisch/README.md`
Verify: `node tests/englisch_curriculum.test.cjs`
Scope: Offiziellen Fachlehrplan3/4 zweistündig belegen; alltagsnahe Themen und konsistente britische Variante, klare Matching-Aufgabentypen und geprüfte Übersetzungen. Keine automatische Übersetzung als alleiniger Fachbeleg.

## TASK-044 [DONE] [STANDARD] Vocabulary-Matching-Generator
Files: `lib/generators/englisch/vocabularyMatching.ts`, `tests/englisch_matching.test.cjs`, `faecher/englisch/README.md`
Verify: `node tests/englisch_matching.test.cjs`
Scope: Eindeutige Wort-Bedeutungs-Paare, kontrollierte Mischung ohne Verraten der Reihenfolge, stabile IDs und unabhängig geprüfte Lösungen.

## TASK-045 [DONE] [STANDARD] Matching-Renderer
Files: `components/englisch/VocabularyMatchingSection.tsx`, `tests/englisch_matching_render.test.cjs`, `faecher/englisch/README.md`
Verify: `node tests/englisch_matching_render.test.cjs`
Scope: Sprachkennzeichnung, lesbare Zuordnung, eigener Antwortplatz, vollständige S/W-Lösungsdarstellung ohne externe Bilder/Fonts.

## TASK-046 [DONE] [COMPLEX] Suchsel-Engine
Files: `lib/generators/raetsel/suchsel.ts`, `tests/raetsel_suchsel.test.cjs`, `faecher/englisch/README.md`
Verify: `node tests/raetsel_suchsel.test.cjs`
Scope: Wortplatzierung, erlaubte Richtungen, Umlaute/Sprachalphabet, Überlappung nur bei gleichem Buchstaben, begrenzte Versuche und explizite Fehlermeldung bei unlösbarer Menge. Alle Lösungskoordinaten unabhängig prüfen.

## TASK-047 [DONE] [COMPLEX] Kreuzworträtsel-Engine
Files: `lib/generators/raetsel/kreuzwort.ts`, `tests/raetsel_kreuzwort.test.cjs`, `faecher/englisch/README.md`
Verify: `node tests/raetsel_kreuzwort.test.cjs`
Scope: Konsistente Kreuzungen, Nummerierung, keine unzulässigen Nachbarwörter, alle Hinweise erreichbar, begrenzter deterministischer Suchlauf mit klarer Unlösbarkeitsdiagnose. Umlaute/ß dokumentiert behandeln.

## TASK-048 [DONE] [STANDARD] Rätsel-Renderer mit Lösungsmarkierung
Files: `components/raetsel/RaetselSection.tsx`, `tests/raetsel_render.test.cjs`, `faecher/englisch/README.md`
Verify: `node tests/raetsel_render.test.cjs`
Scope: Druckbare quadratische Zellen und Nummern, Hinweise/Schreibraum, Schüler-/Lösungsdarstellung ausschließlich aus geprüften Koordinaten; S/W-Markierung nicht nur farblich.

## TASK-049 [DONE] [COMPLEX] Englisch und Rätsel lokal integrieren
Files: `components/dashboard/ToolDetailClient.tsx`, `tests/englisch_raetsel_ui.test.cjs`, `faecher/englisch/README.md`
Verify: `node tests/englisch_raetsel_ui.test.cjs`
Scope: Englisch3/4 sowie geeignete Deutsch-/Englisch-Rätsel über Fach-/Themenauswahl lokal generieren; brauchbare Defaults, Mengen/Unlösbarkeit und keine API-Kosten. Bestehende Fächer erhalten.

## TASK-050 [DONE] [COMPLEX] Englisch und Rätsel an Vorschau anbinden
Files: `components/ArbeitsblattPreview.tsx`, `tests/englisch_raetsel_preview.test.cjs`, `faecher/englisch/README.md`
Verify: `node tests/englisch_raetsel_preview.test.cjs`
Scope: Matching- und Rätselrenderer integrieren; Typen sauber eingrenzen statt any-Kaskade, alle Aufgaben/Lösungen/Seiten erhalten. Andere Fächer regressionsprüfen.

## TASK-051 [DONE] [COMPLEX] Englisch-/Rätsel-Browser- und PDF-Abnahme
Files: `scripts/check_englisch_raetsel_a4.mjs`, `tests/englisch_raetsel_print.test.cjs`, `faecher/englisch/README.md`
Verify: `node scripts/check_englisch_raetsel_a4.mjs`
Scope: Englische Klassen3/4, Matching/Suchsel/Kreuzwort über echten UI-Weg und reale PDFs; schwierige Wörter, Grenzgrößen und beide Ansichten. Keine abgeschnittenen Rätsel; Lösungskoordinaten im PDF sichtbar korrekt.

## TASK-052 [DONE] [COMPLEX] Fächerübergreifende Abschlussmatrix ohne falsche Freigaben
Files: `scripts/check_swarm_acceptance.mjs`, `tests/swarm_acceptance.test.cjs`, `faecher/README.md`
Verify: `node scripts/check_swarm_acceptance.mjs`
Scope: Bestehende Fach-/UI-/Print-Checks sequenziell ausführen, Ergebnisstand/Commit und konkrete Fälle dokumentieren; keine Teständerungen zum Erzwingen von Grün. Getrennte Aussagen für technische Funktion, fachliche Stichprobe und vollständige Kompetenzabdeckung. Offene manuelle PDF-/Fachabnahmen klar ausweisen.

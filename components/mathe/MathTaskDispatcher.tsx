'use client'
import { SEPARATED_MATH_TASKS } from '@/lib/separatedMathTasks'
import { SeparatedMathBlock } from './SeparatedMathBlock'
import { BasicTablesBlock } from './BasicTablesBlock'
import { renderLocalLanguageTask } from '../englisch/LocalLanguageTaskDispatcher'
import { isLocalLanguageType } from '../../lib/generators/englisch/localTaskContract'
import { renderHsuTask } from '../sachunterricht/HsuTaskDispatcher'
import { MathWorkGrid } from './MathWorkGrid'
import { hasWorkGrid, workGridRows, workGridPrefix, workGridSingleTask } from '@/lib/mathWorkGrid'
import { Data4ReasoningBlock } from './Data4ReasoningBlock'
import { Space4ReasoningBlock } from './Space4ReasoningBlock'
import { Geometry3ReasoningBlock } from './Geometry3ReasoningBlock'
import { PlaceValueReasoningBlock } from './PlaceValueReasoningBlock'
import { OrientationMillionReasoningBlock } from './OrientationMillionReasoningBlock'

import { GeneratedTask } from '@/types/tools'
import { DecompositionInvestigationBlock } from '@/components/mathe/DecompositionInvestigation'
import { GeometryReasoningBlock } from '@/components/mathe/GeometryReasoningBlock'
import { TimeCalendarReasoningBlock } from '@/components/mathe/TimeCalendarReasoningBlock'
import { AreaPerimeterReasoningBlock } from '@/components/mathe/AreaPerimeterReasoningBlock'
import { BodySymmetryReasoningBlock } from '@/components/mathe/BodySymmetryReasoningBlock'
import { PlusMinusInvestigationBlock } from '@/components/mathe/PlusMinusInvestigation'
import { NumberLine20Block, OrientationInvestigationBlock } from '@/components/mathe/OrientationInvestigation'
import { NoCarryInvestigationBlock } from '@/components/mathe/NoCarryInvestigation'
import { MathReasoningBlock } from '@/components/mathe/MathReasoningBlock'
import { GeometryFormsPlanBlock } from '@/components/mathe/GeometryFormsPlanBlock'
import { GeometrySpacePlanBlock } from '@/components/mathe/GeometrySpacePlanBlock'
import { MoneyPlanBlock } from '@/components/mathe/MoneyPlanBlock'
import { TimePlanBlock } from '@/components/mathe/TimePlanBlock'
import { TallyPlanBlock } from '@/components/mathe/TallyPlanBlock'
import { Zr100OrientationPlanBlock } from '@/components/mathe/Zr100OrientationPlanBlock'
import { Zr100SequencesComparePlanBlock } from '@/components/mathe/Zr100SequencesComparePlanBlock'
import { K2ArithmeticPlanBlock } from '@/components/mathe/K2ArithmeticPlanBlock'
import { K2MeasurePlanBlock } from '@/components/mathe/K2MeasurePlanBlock'
import { K3BatchAPlanBlock } from '@/components/mathe/K3BatchAPlanBlock'
import { K3BatchBPlanBlock } from '@/components/mathe/K3BatchBPlanBlock'
import { K3BatchCPlanBlock } from '@/components/mathe/K3BatchCPlanBlock'
import { K3BatchDPlanBlock } from '@/components/mathe/K3BatchDPlanBlock'
import { K4BatchAPlanBlock } from '@/components/mathe/K4BatchAPlanBlock'
import { K4BatchBPlanBlock } from '@/components/mathe/K4BatchBPlanBlock'
import { K2GeometryDataStoryPlanBlock } from '@/components/mathe/K2GeometryDataStoryPlanBlock'
import { WuerfelnetzItemData, FahrplanItemData } from '@/lib/generators/mathe/klasse3Generator'
import { AnlauteSection } from '@/components/deutsch/AnlauteSection'
import { SilbenboegenSection } from '@/components/deutsch/SilbenboegenSection'
import { KoenigsbuchstabenSection } from '@/components/deutsch/KoenigsbuchstabenSection'
import { Silbentrennung2Section } from '@/components/deutsch/klasse2/Silbentrennung2Section'
import { PurzelwoerterSection } from '@/components/deutsch/PurzelwoerterSection'
import { ErstleseSection } from '@/components/deutsch/ErstleseSection'
import { ReimwoerterSection } from '@/components/deutsch/ReimwoerterSection'
import { ArtikelSection } from '@/components/deutsch/ArtikelSection'
import { EinzahlMehrzahlSection } from '@/components/deutsch/EinzahlMehrzahlSection'
import { SchlangensaetzeSection } from '@/components/deutsch/SchlangensaetzeSection'
import { SatzzeichenSection } from '@/components/deutsch/SatzzeichenSection'
import { WortartenSection } from '@/components/deutsch/WortartenSection'
import { BuchstabenTrainingSection } from '@/components/deutsch/BuchstabenTrainingSection'
import { LautverbindungenSection } from '@/components/deutsch/LautverbindungenSection'
import { LeseMalAuftragSection } from '@/components/deutsch/LeseMalAuftragSection'
import { AbschreibUebungSection } from '@/components/deutsch/AbschreibUebungSection'
import { GrossKleinschreibungSection } from '@/components/deutsch/GrossKleinschreibungSection'
import { Silben2Section } from '@/components/deutsch/klasse2/Silben2Section'
import { Lautbuchstabe2Section } from '@/components/deutsch/klasse2/Lautbuchstabe2Section'
import { Wortbausteine2Section } from '@/components/deutsch/klasse2/Wortbausteine2Section'
import { NomenVerbAdjektiv2Section } from '@/components/deutsch/klasse2/NomenVerbAdjektiv2Section'
import { GrossKleinschreibung2Section } from '@/components/deutsch/klasse2/GrossKleinschreibung2Section'
import { Artikel2Section } from '@/components/deutsch/klasse2/Artikel2Section'
import { Satzarten2Section } from '@/components/deutsch/klasse2/Satzarten2Section'
import { Satzzeichen2Section } from '@/components/deutsch/klasse2/Satzzeichen2Section'
import { SubjektPraedikat2Section } from '@/components/deutsch/klasse2/SubjektPraedikat2Section'
import { Komposita2Section } from '@/components/deutsch/klasse2/Komposita2Section'
import { Zeitformen2Section } from '@/components/deutsch/klasse2/Zeitformen2Section'
import { WortstammBausteineSection } from '@/components/deutsch/klasse3/WortstammBausteineSection'
import { Zeitformen3Section } from '@/components/deutsch/klasse3/Zeitformen3Section'
import { VierFaelle3Section } from '@/components/deutsch/klasse3/VierFaelle3Section'
import { Umstellprobe3Section } from '@/components/deutsch/klasse3/Umstellprobe3Section'
import { SubjektPraedikatSection } from '@/components/deutsch/klasse3/SubjektPraedikatSection'
import { DehnungSchaerfung3Section } from '@/components/deutsch/klasse3/DehnungSchaerfung3Section'
import { Lesetext3KlasseSection } from '@/components/deutsch/klasse3/Lesetext3KlasseSection'
import { Satzglieder4Section } from '@/components/deutsch/klasse4/Satzglieder4Section'
import { WoertlicheRede4Section } from '@/components/deutsch/klasse4/WoertlicheRede4Section'
import { DasOderDassSection } from '@/components/deutsch/klasse4/DasOderDassSection'
import { SLaute4Section } from '@/components/deutsch/klasse4/SLaute4Section'
import { FuturZeitstufen4Section } from '@/components/deutsch/klasse4/FuturZeitstufen4Section'
import { AdjektiveSteigern4Section } from '@/components/deutsch/klasse4/AdjektiveSteigern4Section'
import { PronomenPraepositionen4Section } from '@/components/deutsch/klasse4/PronomenPraepositionen4Section'
import { Lesetext4KlasseSection } from '@/components/deutsch/klasse4/Lesetext4KlasseSection'
import { DeutschAusbauSection } from '@/components/deutsch/DeutschAusbauSection'
import { rowDensityChoices, rowDensityTypeKey } from '@/lib/taskRowDensity'
import { supportsTaskGraphicSize } from '@/lib/taskGraphicSize'
import { SizedArithmeticGraphics } from './SizedArithmeticGraphics'
import { decorateTaskGraphics } from './StyledInstructionalGraphics'
import { SchuettelboxDemandBlock } from './SchuettelboxDemandBlock'
import { isDecompositionDemandType, isRelationDemandType, mathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import { RelationPlanBlock } from './RelationPlanBlock'
import { DecompositionPlanBlock } from './DecompositionPlanBlock'
import { isCoreArithmeticGraphicStyleType } from '@/lib/taskGraphicStyle'
import { isGrade1IllustratedTaskType } from '@/lib/mathe/grade1IllustrationCatalog'
import { IllustratedTaskSection } from './IllustratedTaskFrame'
import type { ComponentType } from 'react'
import type { DeutschRenderOptions } from '@/components/ArbeitsblattPreviewTypes'
import { renderWorksheetItem, renderSolutionItem } from "./items/WorksheetItemRenderers"
import { parseRechendreieckData, RechendreieckItem, parseRechenhausData, RechenhausItem, parseZahlenmauerData, ZahlenmauerSVG } from "./items/RechenformateItems"
import { parseGeldZaehlenData, GeldZaehlenItem, parseGeldRechnenData, GeldRechnenItem, parseGeldVergleichData, GeldVergleichItem, parseGeldKlasse2ItemData, GeldKlasse2Card, parseGeldRueckgeldItemData, GeldRueckgeldCard } from "./items/GeldItems"
import { parseUhrzeitAblesenData, UhrzeitAblesenItem, parseUhrzeitZeichnenData, UhrzeitZeichnenItem, parseUhrzeitRechnenData, UhrzeitRechnenItem, parseWochentagItemData, WochentageCard, parseAnalogClockGrade2ItemData, AnalogClockGrade2Card, parseZeigerEinzeichnenGrade2ItemData, ZeigerEinzeichnenGrade2Card, parseZeitspannenGrade2ItemData, ZeitspannenGrade2Card } from "./items/UhrenItems"
import { parseStrichlisteAblesenData, StrichlisteAblesenItem, parseStrichlisteZeichnenData, StrichlisteZeichnenItem, parseStrichlisteZaehlenData, StrichlisteZaehlenItem, parseGeometrieFormenZaehlenData, GeometrieFormenZaehlenItem, parseGeometrieMusterData, GeometrieMusterItem, parseGeometriePunktgitterData, GeometriePunktgitterItem, parseRaumGitterOrientierungData, RaumGitterOrientierungItem, parseRaumPfeileZaehlenData, RaumPfeileZaehlenItem, parseRaumGitterZeichnenData, RaumGitterZeichnenItem, parseLaengenMessenItemData, LaengenMessenCard, parseGeometrieKoerperItemData, KoerperCard, parseAchsensymmetrieItemData, AchsensymmetrieCard, parseKoerpernetzItemData, KoerpernetzeCard, parseLaengenUmrechnenItemData, LaengenUmrechnenCard, parseLaengenVergleichItemData, LaengenVergleichCard } from "./items/GeometrieItems"
import { parseRechengeschichteItemData, RechengeschichteCard } from "./items/SachaufgabenItems"
import { parseZwanzigerfeldItemData, ZwanzigerfeldCard, parseSchuettelboxItemData, SchuettelboxCard, parseZehnerstoppItemData, ZehnerstoppCard, parseAufgabenfamilieItemData, AufgabenfamilieCard, parseAnalogieItemData, AnalogieCard, parseVerdoppelnHalbierenItemData, VerdoppelnHalbierenCard, parseHundertertafelItemData, HundertertafelCard, parseHalbschriftlichItemData, HalbschriftlichCard, parseEinmaleinsItemData, EinmaleinsCard, parseDienesBlockItemData, DienesBlocksCard, parseNachbarzahlenK2ItemData, NachbarzahlenK2Card, parseMultiplicationArrayItemData, MultiplicationArrayCard, parseDivisionItemData, DivisionCard, parseEinmaleinsUmkehrItemData, EinmaleinsUmkehrCard } from "./items/AnschauungItems"
import { parseDiagrammKlasse2ItemData, BarChartKlasse2Card, parseTabelleKlasse2ItemData, TabelleKlasse2Source, TabelleKlasse2Card, parseKombinatorikKlasse2ItemData, KombinatorikKlasse2Card, parseSachaufgabeStructuredData, SachaufgabeStructuredCard, parseKalenderDatumItemData, KalenderDatumCard, parseZahlenfolgenItemData, ZahlenfolgenCard, parseWrittenCalcGridItemData, WrittenCalcGridCard, parseStellenwertHZEItemData, StellenwertHZECard, parseDienesTausenderItemData, DienesTausenderCard, parseNachbarzahlenK3ItemData, NachbarzahlenK3Card, parseZahlenstrahl1000ItemData, Zahlenstrahl1000Card, parseWuerfelnetzItemData, WuerfelnetzeCard, parseWuerfelgebaeudeItemData, WuerfelgebaeudeCard, parseWaageItemData, WaagenAblesenCard, parseMessbecherItemData, MessbecherAblesenCard, parseWahrscheinlichkeitItemData, WahrscheinlichkeitCard, parseHalbschriftlichK3ItemData, HalbschriftlichK3Card, parseHalbschriftlichMultItemData, HalbschriftlichMultCard, parseHalbschriftlichDivisionItemData, HalbschriftlichDivisionCard, parseRechtWinkelItemData, RechteWinkelParallelenCard, parseFahrplanItemData, FahrplanCard, parseSchriftlichItemData, SchriftlichCard, parseRundenItemData, RundenK3Card, RundenCard, parseStellenwertMillionItemData, StellenwertMillionCard, parseFlaecheUmfangItemData, FlaecheUmfangCard, parseGewichteHohlmasseItemData, GewichteHohlmasseCard, parseDiagrammItemData, DiagrammCard } from "./items/Klasse34Items"

function renderStudentTask(task: GeneratedTask, colorMode: 'color' | 'bw') {
                          if (task.type === 'orientierung_entdecken_k4') return <OrientationMillionReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'daten_entdecken_k4') return <Data4ReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'raum_entdecken_k4') return <Space4ReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'zahlenraetsel') return <MathReasoningBlock task={task} colorMode={colorMode} measureItems />
                          if (task.type === 'geometrie_entdecken_k3') return <Geometry3ReasoningBlock task={task} colorMode={colorMode} />
                      if ((task.type === 'laengen_entdecken_k4' || task.type === 'gewichte_entdecken_k4' || task.type === 'hohlmasse_entdecken_k4' || task.type === 'sachaufgaben_entdecken_k4' || task.type === 'flaechen_entdecken_k4' || task.type === 'division_entdecken_k4' || task.type === 'multiplikation_entdecken_k4' || task.type === 'schriftlich_entdecken_k4' || task.type === 'orientierung_entdecken_k4' || task.type === 'sachaufgaben_entdecken_k3' || task.type === 'daten_entdecken_k3' || task.type === 'geld_entdecken_k3' || task.type === 'zeit_entdecken_k3' || task.type === 'hohlmasse_entdecken_k3' || task.type === 'gewichte_entdecken_k3' || task.type === 'laengen_entdecken_k3' || task.type === 'mult_div_entdecken_k3' || task.type === 'schriftlich_entdecken_k3' || task.type === 'plusminus_entdecken_k3')) return <MathReasoningBlock task={task} colorMode={colorMode} measureItems />
                          if (task.type === 'orientierung_entdecken_k3') return <MathReasoningBlock task={task} colorMode={colorMode} measureItems />
                          if (task.type === 'stellenwerte_entdecken_k2') return <PlaceValueReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'daten_entdecken_k2' || task.type === 'sachaufgaben_entdecken_k2') return <MathReasoningBlock task={task} colorMode={colorMode} measureItems />
                          if (task.type === 'sachaufgaben_entdecken' || task.type === 'stellenwerte_entdecken_k2' || task.type === 'zahlenfolgen_entdecken_k2' || task.type === 'plusminus_entdecken_k2' || task.type === 'einmaleins_entdecken_k2' || task.type === 'division_entdecken_k2' || task.type === 'geld_entdecken_k2' || task.type === 'laengen_entdecken_k2') return <MathReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'koerper_symmetrie_entdecken_k2') return <BodySymmetryReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'flaechen_rand_entdecken_k2') return <AreaPerimeterReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'zeit_entdecken_k2') return <TimeCalendarReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'formen_entdecken' || task.type === 'lage_entdecken') return <GeometryReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'zerlegung_entdecken') return <DecompositionInvestigationBlock task={task} colorMode={colorMode} />
                          if (task.type === 'plusminus_entdecken') return <PlusMinusInvestigationBlock task={task} colorMode={colorMode} />
                          if (task.type === 'orientierung_entdecken') return <OrientationInvestigationBlock task={task} colorMode={colorMode} />
                          if (task.type === 'zahlenstrahl_20') return <NumberLine20Block task={task} colorMode={colorMode} />
                          if (task.type === 'ohne_uebergang_entdecken') return <NoCarryInvestigationBlock task={task} colorMode={colorMode} />
                          if (task.type === 'verdoppeln_entdecken' || task.type === 'zehneruebergang_entdecken' || task.type === 'geld_entdecken' || task.type === 'zeit_entdecken' || task.type === 'daten_entdecken') return <MathReasoningBlock task={task} colorMode={colorMode} />
                          if (task.type === 'verdoppeln_halbieren') {
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseVerdoppelnHalbierenItemData(item, iIdx)
                                  return data ? <VerdoppelnHalbierenCard key={iIdx} data={data} colorMode={colorMode} /> : null
                                })}
                              </div>
                            )
                          }
                          const isRechenhaus =
                            task.type === 'rechenhaeuser' ||
                            task.type === 'rechenhaus' ||
                            /rechenhaus|rechenhäuser|zahlenhaus|zahlenhäuser/i.test(`${task.title} ${task.instruction}`)

                          if (isRechenhaus && task.items && task.items.length > 0) {
                            return (
                              <div className={`grid gap-2.5 justify-items-center my-1.5 py-0.5 break-inside-avoid print:break-inside-avoid ${
                                task.items.length >= 4 && task.items.length !== 6
                                  ? 'grid-cols-4 print:grid-cols-4'
                                  : 'grid-cols-3 print:grid-cols-3'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const hausData = parseRechenhausData(item, iIdx)
                                  if (!hausData) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <RechenhausItem
                                      key={iIdx}
                                      data={hausData}
                                      isSolution={false}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isRechendreieck =
                            task.type !== 'zahlenmauern_k3' && task.type !== 'zahlenmauern' && (
                              task.type === 'rechendreiecke' ||
                              /rechendreieck/i.test(`${task.title} ${task.instruction}`))

                          if (isRechendreieck && task.items && task.items.length > 0) {
                            return (
                              <div className={`grid gap-3 justify-items-center my-1.5 py-0.5 break-inside-avoid print:break-inside-avoid ${
                                task.items.length === 4
                                  ? 'grid-cols-4 print:grid-cols-4'
                                  : 'grid-cols-3 print:grid-cols-3'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const dreieckData = parseRechendreieckData(item, iIdx)
                                  if (!dreieckData) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <RechendreieckItem
                                      key={iIdx}
                                      data={dreieckData}
                                      isSolution={false}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isZahlenmauer =
                            task.type === 'zahlenmauern' ||
                            task.type === 'zahlenmauern_k3' ||
                            /zahlenmauer|rechenmauer/i.test(`${task.title} ${task.instruction}`)

                          if (isZahlenmauer && task.items && task.items.length > 0) {
                            return (
                              <div className={`grid gap-3 justify-items-center my-1.5 py-0.5 break-inside-avoid print:break-inside-avoid ${
                                task.items.some(item => (parseZahlenmauerData(item)?.rows || 3) >= 4) ? 'grid-cols-2 print:grid-cols-2' : task.type !== 'zahlenmauern_k3' && task.items.length >= 4 && task.items.length !== 6 ? 'grid-cols-4 print:grid-cols-4' : 'grid-cols-3 print:grid-cols-3'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const mauerData = parseZahlenmauerData(item, iIdx)
                                  if (!mauerData) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <ZahlenmauerSVG
                                      key={iIdx}
                                      data={mauerData}
                                      colorMode={colorMode}
                                      isSolution={false}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isGeldZaehlen =
                            task.type === 'geld_zaehlen' ||
                            /wie viel geld|münzen und scheine/i.test(`${task.title} ${task.instruction}`)

                          if (isGeldZaehlen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-5 my-1.5 py-0.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseGeldZaehlenData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <GeldZaehlenItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isGeldRechnen =
                            task.type === 'geld_rechnen' ||
                            (task.type !== 'geld_rueckgeld' &&
                              task.type !== 'geld_schriftlich' &&
                              /rechnen mit euro|rechnen mit geld/i.test(`${task.title} ${task.instruction}`))

                          if (isGeldRechnen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 print:grid-cols-2 gap-y-2 gap-x-4 text-sm font-mono my-1.5 py-0.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseGeldRechnenData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <GeldRechnenItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isGeldVergleich =
                            task.type === 'geld_vergleich' ||
                            task.type === 'geld_vergleich_k2' ||
                            ((/vergleich|größer.*kleiner|< > =/i.test(`${task.title} ${task.instruction}`)) &&
                              /€|cent|ct|euro|geld/i.test(`${task.title} ${task.instruction} ${JSON.stringify(task.items || '')}`))

                          if (isGeldVergleich && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 print:grid-cols-2 gap-y-2 gap-x-4 text-sm font-mono my-1.5 py-0.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseGeldVergleichData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <GeldVergleichItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isUhrzeitAblesen =
                            task.type === 'uhrzeit_ablesen' ||
                            (!task.type?.includes('k2') &&
                              task.type !== 'uhrzeit_ablesen_k2' &&
                              /wie spät ist es|uhrzeiten ablesen/i.test(`${task.title} ${task.instruction}`))

                          if (isUhrzeitAblesen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-4 print:grid-cols-4 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseUhrzeitAblesenData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <UhrzeitAblesenItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isUhrzeitZeichnen =
                            task.type === 'uhrzeit_zeichnen' ||
                            (!task.type?.includes('k2') &&
                              task.type !== 'uhrzeit_zeichnen_k2' &&
                              /zeiger einzeichnen|stundenzeiger ein/i.test(`${task.title} ${task.instruction}`))

                          if (isUhrzeitZeichnen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-4 print:grid-cols-4 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseUhrzeitZeichnenData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <UhrzeitZeichnenItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isUhrzeitRechnen =
                            task.type === 'uhrzeit_rechnen' ||
                            (!task.type?.includes('k2') &&
                              task.type !== 'zeitspannen_k2' &&
                              task.type !== 'kalender_datum' &&
                              task.type !== 'kalender' &&
                              /rechnen mit stunden|zeitspannen/i.test(`${task.title} ${task.instruction}`))

                          if (isUhrzeitRechnen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 text-base font-mono my-3 py-1">
                                {task.items.map((item, iIdx) => {
                                  const data = parseUhrzeitRechnenData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-2 border rounded font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <UhrzeitRechnenItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isStrichlisteAblesen =
                            task.type === 'strichliste_ablesen' ||
                            /strichlisten? ablesen/i.test(`${task.title} ${task.instruction}`)

                          if (isStrichlisteAblesen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 gap-y-3 gap-x-8 text-base font-mono my-2 py-1">
                                {task.items.map((item, iIdx) => {
                                  const data = parseStrichlisteAblesenData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-2 border rounded font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <StrichlisteAblesenItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isStrichlisteZeichnen =
                            task.type === 'strichliste_zeichnen' ||
                            /strichlisten? zeichnen/i.test(`${task.title} ${task.instruction}`)

                          if (isStrichlisteZeichnen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 gap-y-3 gap-x-8 text-base font-mono my-2 py-1">
                                {task.items.map((item, iIdx) => {
                                  const data = parseStrichlisteZeichnenData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-2 border rounded font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <StrichlisteZeichnenItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isStrichlisteZaehlen =
                            task.type === 'strichliste_zaehlen' ||
                            /zählen und häufigkeiten|formen im kasten/i.test(`${task.title} ${task.instruction}`)

                          if (isStrichlisteZaehlen && task.items && task.items.length > 0) {
                            const data = parseStrichlisteZaehlenData(task.items[0])
                            if (data) {
                              return (
                                <StrichlisteZaehlenItem
                                  data={data}
                                  isSolution={false}
                                  colorMode={colorMode}
                                />
                              )
                            }
                          }

                          const isGeometrieFormenZaehlen =
                            task.type === 'geometrie_formen_zaehlen' ||
                            /formen (erkennen und )?zählen/i.test(`${task.title} ${task.instruction}`)

                          if (isGeometrieFormenZaehlen && task.items && task.items.length > 0) {
                            const data = parseGeometrieFormenZaehlenData(task.items[0])
                            if (data) {
                              return (
                                <GeometrieFormenZaehlenItem
                                  data={data}
                                  isSolution={false}
                                  colorMode={colorMode}
                                />
                              )
                            }
                          }

                          const isGeometrieMuster =
                            task.type === 'geometrie_muster_fortsetzen' ||
                            /muster (fortsetzen|fortführen)/i.test(`${task.title} ${task.instruction}`)

                          if (isGeometrieMuster && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 gap-y-3.5 my-2 py-1">
                                {task.items.map((item, iIdx) => {
                                  const data = parseGeometrieMusterData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-2 border rounded font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <GeometrieMusterItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isGeometriePunktgitter =
                            task.type === 'geometrie_punktgitter' ||
                            /punktgitter|geobrett/i.test(`${task.title} ${task.instruction}`)

                          if (isGeometriePunktgitter && task.items && task.items.length > 0) {
                            return (
                              <div className={`gap-3 my-2 py-1 ${
                                task.items.length === 1
                                  ? 'flex justify-center max-w-[240px] mx-auto'
                                  : task.items.length === 2
                                  ? 'grid grid-cols-1 sm:grid-cols-2 max-w-xl mx-auto gap-4'
                                  : task.items.length === 3
                                  ? 'grid grid-cols-1 sm:grid-cols-3 max-w-3xl mx-auto gap-3'
                                  : task.items.length === 4
                                  ? 'grid grid-cols-2 sm:grid-cols-4 max-w-full mx-auto gap-2.5'
                                  : 'flex flex-wrap justify-center gap-3 max-w-full mx-auto'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const data = parseGeometriePunktgitterData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-2 border rounded font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <GeometriePunktgitterItem
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isRaumGitterOrientierung =
                            task.type === 'raum_gitter_orientierung' ||
                            /wo befinden sich die formen|3x3-gitter/i.test(`${task.title} ${task.instruction}`)

                          if (isRaumGitterOrientierung && task.items && task.items.length > 0) {
                            const data = parseRaumGitterOrientierungData(task.items[0])
                            if (data) {
                              return (
                                <RaumGitterOrientierungItem
                                  data={data}
                                  isSolution={false}
                                  colorMode={colorMode}
                                />
                              )
                            }
                          }

                          const isRaumPfeileZaehlen =
                            task.type === 'raum_pfeile_zaehlen' ||
                            /links oder rechts|pfeile (zählen|erkennen)|richtungen erkennen/i.test(
                              `${task.title} ${task.instruction}`
                            )

                          if (isRaumPfeileZaehlen && task.items && task.items.length > 0) {
                            const data = parseRaumPfeileZaehlenData(task.items[0])
                            if (data) {
                              return (
                                <RaumPfeileZaehlenItem
                                  data={data}
                                  isSolution={false}
                                  colorMode={colorMode}
                                />
                              )
                            }
                          }

                          const isRaumGitterZeichnen =
                            task.type === 'raum_gitter_zeichnen' ||
                            /zeichne an die richtige stelle|an die richtige stelle/i.test(
                              `${task.title} ${task.instruction}`
                            )

                          if (isRaumGitterZeichnen && task.items && task.items.length > 0) {
                            const data = parseRaumGitterZeichnenData(task.items[0])
                            if (data) {
                              return (
                                <RaumGitterZeichnenItem
                                  data={data}
                                  isSolution={false}
                                  colorMode={colorMode}
                                />
                              )
                            }
                          }

                          const isRechengeschichten =
                            task.type === 'rechengeschichten' ||
                            /rechengeschichte/i.test(`${task.title} ${task.instruction}`)

                          if (isRechengeschichten && task.items && task.items.length > 0) {
                            const hasLargeNumbers = task.items.some((item, iIdx) => {
                              const d = parseRechengeschichteItemData(item, iIdx)
                              return d && (d.num1 >= 100 || d.num2 >= 100 || d.result >= 100)
                            })
                            return (
                              <div className={`gap-4 my-2 ${
                                task.items.length === 1 || hasLargeNumbers
                                  ? 'grid grid-cols-1'
                                  : 'grid grid-cols-1 sm:grid-cols-2'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const data = parseRechengeschichteItemData(item, iIdx)
                                  if (!data) {
                                    const structData = parseSachaufgabeStructuredData(item, task.solutionItems?.[iIdx], iIdx)
                                    if (structData) {
                                      return (
                                        <SachaufgabeStructuredCard
                                          key={iIdx}
                                          data={structData}
                                          isSolution={false}
                                          colorMode={colorMode}
                                        />
                                      )
                                    }
                                    return (
                                      <div key={iIdx} className="p-2 border rounded font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <RechengeschichteCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isSachaufgabe =
                            task.type === 'sachaufgabe' ||
                            task.type === 'sachaufgaben' ||
                            task.type === 'sachaufgaben_k4' ||
                            task.type === 'textaufgabe' ||
                            task.type === 'textaufgaben' ||
                            /sachaufgabe|textaufgabe/i.test(`${task.title} ${task.instruction}`)

                          if (isSachaufgabe && task.items && task.items.length > 0) {
                            return (
                              <div className="space-y-4 my-2">
                                {task.items.map((item, iIdx) => {
                                  const data = parseSachaufgabeStructuredData(item, task.solutionItems?.[iIdx], iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-3 font-sans">
                                        {String(item)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <SachaufgabeStructuredCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isZwanzigerfeld =
                            (task.type === 'zwanzigerfeld' ||
                             task.type === 'zehnerfeld' ||
                             /zwanzigerfeld|zehnerfeld|wendeplättchen/i.test(
                               `${task.title} ${task.instruction}`
                             )) &&
                            task.type !== 'hunderterfeld_punkte' &&
                            task.type !== 'hundertertafel' &&
                            task.type !== 'einmaleins_punktefeld' &&
                            !/hunderterfeld|hundertertafel|10x10|einmaleins/i.test(
                              `${task.title} ${task.instruction}`
                            )

                          if (isZwanzigerfeld && task.items && task.items.length > 0) {
                            return (
                              <div className={`grid gap-2.5 my-1.5 ${
                                task.items.length === 4
                                  ? 'grid-cols-2 sm:grid-cols-4 print:grid-cols-4'
                                  : 'grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const data = parseZwanzigerfeldItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <ZwanzigerfeldCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isSchuettelboxen =
                            task.type === 'schuettelboxen' ||
                            /schüttelbox|schuettelbox/i.test(`${task.title} ${task.instruction}`)

                          if (isSchuettelboxen && task.items && task.items.length > 0) {
                            return (
                              <div className={`grid gap-2.5 my-1.5 justify-items-center break-inside-avoid print:break-inside-avoid ${
                                task.items.length === 5 || task.items.length >= 10
                                  ? 'grid-cols-5 print:grid-cols-5'
                                  : 'grid-cols-4 print:grid-cols-4'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const data = parseSchuettelboxItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <SchuettelboxCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isZehnerstopp =
                            task.type === 'zehnerstopp' ||
                            /zehnerstopp|stopp bei der 10/i.test(
                              `${task.title} ${task.instruction}`
                            )

                          if (isZehnerstopp && task.items && task.items.length > 0) {
                            return (
                              <div className={`grid gap-2.5 my-1.5 break-inside-avoid print:break-inside-avoid ${
                                task.items.length === 4
                                  ? 'grid-cols-2 sm:grid-cols-4 print:grid-cols-4'
                                  : 'grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const data = parseZehnerstoppItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <ZehnerstoppCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isAnalogie =
                            task.type === 'analogieaufgaben' ||
                            /analogie|zwerg.*riese/i.test(`${task.title} ${task.instruction}`)

                          if (isAnalogie && task.items && task.items.length > 0) {
                            return (
                              <div className={`grid gap-2.5 my-1.5 break-inside-avoid print:break-inside-avoid ${
                                task.items.length === 4
                                  ? 'grid-cols-2 sm:grid-cols-4 print:grid-cols-4'
                                  : 'grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const data = parseAnalogieItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <AnalogieCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isAufgabenfamilien =
                            task.type === 'aufgabenfamilien' ||
                            (task.type !== 'einmaleins_umkehr' &&
                              !/1x1|mal|multiplikation|einmaleins/i.test(`${task.title} ${task.instruction}`) &&
                              /aufgabenfamilie|tausch-?\s*und\s*umkehraufgabe|tausch-?\s*&\s*umkehraufgabe/i.test(
                                `${task.title} ${task.instruction}`
                              ))

                          if (isAufgabenfamilien && task.items && task.items.length > 0) {
                            return (
                              <div className={`grid gap-2.5 my-1.5 break-inside-avoid print:break-inside-avoid ${
                                task.items.length === 4
                                  ? 'grid-cols-2 sm:grid-cols-4 print:grid-cols-4'
                                  : 'grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const data = parseAufgabenfamilieItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <AufgabenfamilieCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isWochentage =
                            task.type !== 'kalender_datum' &&
                            task.type !== 'kalender' &&
                            (task.type === 'wochentage' ||
                              /wochentag|gestern.*heute.*morgen/i.test(`${task.title} ${task.instruction}`))

                          if (isWochentage && task.items && task.items.length > 0) {
                            return (
                              <div className="flex flex-col gap-2 my-1.5 w-full max-w-2xl mx-auto min-w-0">
                                {task.items.map((item, iIdx) => {
                                  const data = parseWochentagItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <div key={iIdx} className="w-full min-w-0">
                                      <WochentageCard
                                        data={data}
                                        isSolution={false}
                                        colorMode={colorMode}
                                      />
                                    </div>
                                  )
                                })}
                              </div>
                            )
                          }

                          // ── KLASSE 3: DETERMINISTISCHE CARDS & SVGS ──────────────────
                          // 3.1 Schriftliches Rechnen im Karopapier-Kästchenraster
                          const isWrittenCalc =
                            task.type === 'schriftlich_addition' ||
                            task.type === 'schriftlich_subtraktion' ||
                            task.type === 'schriftlich_fehlende_ziffern' ||
                            task.type === 'ueberschlag_kontrolle' ||
                            task.type === 'geld_schriftlich'

                          if (isWrittenCalc && task.items && task.items.length > 0) {
                            const hasUeberschlagTask =
                              task.type === 'ueberschlag_kontrolle' ||
                              /ueberschlag|überschlag/i.test(`${task.title} ${task.instruction}`) ||
                              task.items.some((item) => {
                                const d = parseWrittenCalcGridItemData(item)
                                return Boolean(d?.ueberschlag)
                              })

                            return (
                              <div
                                className={
                                  hasUeberschlagTask
                                    ? "grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 my-1.5"
                                    : "grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-3 my-1.5"
                                }
                              >
                                {task.items.map((item, iIdx) => {
                                  const data = parseWrittenCalcGridItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <WrittenCalcGridCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.1b Schriftliche Multiplikation / Division / gemischt (im Kästchenraster)
                          const isSchriftlich =
                            task.type === 'schriftlich' ||
                            task.type === 'schriftlich_multiplikation' ||
                            task.type === 'schriftlich_division' ||
                            task.type === 'schriftlich_mult_div' ||
                            (!/halbschriftlich/i.test(`${task.type} ${task.title} ${task.instruction}`) &&
                              /schriftlich/i.test(`${task.title} ${task.instruction}`))

                          if (isSchriftlich && task.items && task.items.length > 0) {
                            const isDivisionTask =
                              task.type === 'schriftlich_division' ||
                              /division/i.test(`${task.title} ${task.instruction}`) ||
                              task.items.some(
                                (it: any) =>
                                  (typeof it === 'object' && it !== null && it.operation === ':') ||
                                  (typeof it === 'string' && it.includes(':'))
                              )
                            return (
                              <div
                                className={
                                  isDivisionTask
                                    ? 'grid grid-cols-1 print:grid-cols-1 gap-3 my-1.5'
                                    : 'grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-3 my-1.5'
                                }
                              >
                                {task.items.map((item, iIdx) => {
                                  const data = parseSchriftlichItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <SchriftlichCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.2 Stellenwerttafel (H | Z | E) & Zahlwörter
                          if (task.type === 'stellenwert_hze' && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseStellenwertHZEItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <StellenwertHZECard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.3 Tausenderbuch & Hunderterplatten (Dienes)
                          if (task.type === 'dienes_tausender' && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseDienesTausenderItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <DienesTausenderCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.4 Nachbarzahlen im ZR 1.000 (NH | NZ | V | Zahl | N | NZ | NH)
                          if (task.type === 'nachbarzahlen_k3' && task.items && task.items.length > 0) {
                            return (
                              <div className="space-y-2 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseNachbarzahlenK3ItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <NachbarzahlenK3Card
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.5 Zahlenstrahl bis 1.000
                          if ((task.type === 'zahlenstrahl_1000' || task.type === 'zahlenstrahl' || task.type === 'zahlenstrahl_k2') && task.items && task.items.length > 0) {
                            const data = parseZahlenstrahl1000ItemData(task.items[0])
                            if (data) {
                              return (
                                <div className="my-1.5">
                                  <Zahlenstrahl1000Card
                                    data={data}
                                    isSolution={false}
                                    colorMode={colorMode}
                                  />
                                </div>
                              )
                            }
                          }

                          // 3.6 Halbschriftliche Addition & Subtraktion (3 Schritte)
                          if (task.type === 'halbschriftlich_k3' && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseHalbschriftlichK3ItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <HalbschriftlichK3Card
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.7 Halbschriftliche Multiplikation (in Schritten)
                          if (task.type === 'halbschriftlich_multiplikation' && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseHalbschriftlichMultItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <HalbschriftlichMultCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.7b Halbschriftliche Division (in Schritten & mit Rest)
                          if (task.type === 'halbschriftlich_division' && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseHalbschriftlichDivisionItemData(item, task.solutionItems?.[iIdx], iIdx)
                                  if (!data) return null
                                  return (
                                    <HalbschriftlichDivisionCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.8 Würfelnetze erkennen
                          if (task.type === 'wuerfelnetze' && task.items && task.items.length > 0) {
                            const netItems = task.items
                              .map((it, idx) => parseWuerfelnetzItemData(it, idx))
                              .filter((it): it is WuerfelnetzItemData => Boolean(it))
                            if (netItems.length > 0) {
                              return (
                                <div className="my-1.5">
                                  <WuerfelnetzeCard
                                    items={netItems}
                                    isSolution={false}
                                    colorMode={colorMode}
                                  />
                                </div>
                              )
                            }
                          }

                          // 3.9 Würfelgebäude & 3D-Baupläne
                          if (task.type === 'wuerfelgebaeude_bauplan' && task.items && task.items.length > 0) {
                            return (
                              <div className="space-y-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseWuerfelgebaeudeItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <WuerfelgebaeudeCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.10 Rechte Winkel & Parallele Linien
                          if (task.type === 'rechte_winkel_parallelen' && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseRechtWinkelItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <RechteWinkelParallelenCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.11 Waagen ablesen & bis 1 kg ergänzen
                          if (task.type === 'waagen_ablesen' && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseWaageItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <WaagenAblesenCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.12 Messbecher ablesen & Hohlmaße
                          if (task.type === 'messbecher_ablesen' && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseMessbecherItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <MessbecherAblesenCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.13 Zeitpunkt & Fahrtdauer (Fahrplantabelle)
                          if (task.type === 'zeitpunkt_zeitdauer' && task.items && task.items.length > 0) {
                            const fahrplanRows = task.items
                              .map((it, idx) => parseFahrplanItemData(it, idx))
                              .filter((it): it is FahrplanItemData => Boolean(it))
                            if (fahrplanRows.length > 0) {
                              return (
                                <div className="my-1.5">
                                  <FahrplanCard
                                    items={fahrplanRows}
                                    isSolution={false}
                                    colorMode={colorMode}
                                  />
                                </div>
                              )
                            }
                          }

                          // 3.14 Wahrscheinlichkeit (Urne mit Kugeln)
                          if (task.type === 'wahrscheinlichkeit_k3' && task.items && task.items.length > 0) {
                            return (
                              <div className="space-y-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseWahrscheinlichkeitItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <WahrscheinlichkeitCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.14b Stellenwerttafel bis 1.000.000 (Klasse 4)
                          if (task.type === 'stellenwert_million' && task.items && task.items.length > 0) {
                            return (
                              <div className="space-y-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseStellenwertMillionItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <StellenwertMillionCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 3.14c Runden (Klasse 4)
                          if ((task.type === 'runden' || (task.type as string) === 'runden_k4') && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-5 gap-y-1.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseRundenItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <RundenCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isHundertertafel =
                            task.type !== 'stellenwert_million' &&
                            task.type !== 'runden' &&
                            (task.type as string) !== 'runden_k4' &&
                            task.type !== 'schriftlich' &&
                            task.type !== 'schriftlich_multiplikation' &&
                            task.type !== 'schriftlich_division' &&
                            task.type !== 'schriftlich_mult_div' &&
                            task.type !== 'schriftlich_addition' &&
                            task.type !== 'schriftlich_subtraktion' &&
                            task.type !== 'schriftlich_fehlende_ziffern' &&
                            !/schriftlich/i.test(`${task.title}`) &&
                            (task.type === 'hundertertafel' ||
                              task.type === 'hunderterfeld_punkte' ||
                              task.type === 'stellenwert_ze' ||
                              (task.type === 'punktefeld' && !/zwanziger/i.test(`${task.title} ${task.instruction}`)) ||
                              /hundertertafel|hunderterfeld|10x10|stellenwert/i.test(
                                `${task.title} ${task.instruction}`
                              ))

                          if (isHundertertafel && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseHundertertafelItemData(item, iIdx)
                                  if (!data) {
                                    if (typeof item === 'object' && item !== null) {
                                      const obj = item as Record<string, unknown>
                                      const count = Number(obj.count ?? obj.highlightCount ?? 20)
                                      return (
                                        <HundertertafelCard
                                          key={iIdx}
                                          data={{
                                            type: 'punktefeld',
                                            prefix: `${iIdx + 1})`,
                                            count,
                                            zehner: Math.floor(count / 10),
                                            einer: count % 10,
                                            ergaenzung100: 100 - count,
                                          }}
                                          isSolution={false}
                                          colorMode={colorMode}
                                        />
                                      )
                                    }
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <HundertertafelCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isHalbschriftlich =
                            task.type === 'halbschriftlich' ||
                            /halbschriftlich|in zwei schritten|in 2 schritten.*zehner/i.test(
                              `${task.title} ${task.instruction}`
                            )

                          if (isHalbschriftlich && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseHalbschriftlichItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <HalbschriftlichCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isEinmaleins =
                            task.type === 'zehner_einmaleins' ||
                            task.type === 'einmaleins' ||
                            task.type === 'einmaleins_kernaufgaben' ||
                            task.type === 'einmaleins_quadratzahlen' ||
                            task.type === 'einmaleins_tauschaufgaben' ||
                            (task.type !== 'einmaleins_umkehr' &&
                              task.type !== 'einmaleins_punktefeld' &&
                              /einmaleins|malreihen/i.test(`${task.title} ${task.instruction}`))

                          if (isEinmaleins && task.items && task.items.length > 0) {
                            const isZehner = task.type === 'zehner_einmaleins'
                            const isTauschTask = task.type === 'einmaleins_tauschaufgaben'
                            return (
                              <div
                                className={
                                  isTauschTask
                                    ? 'grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5'
                                    : 'grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5'
                                }
                              >
                                {task.items.map((item, iIdx) => {
                                  const data = parseEinmaleinsItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className={isZehner ? 'p-1 font-mono' : 'p-1 font-mono'}>
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <EinmaleinsCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                      frameless={!isTauschTask}
                                      productOnly={!isTauschTask}
                                      showTausch={isTauschTask}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isGeldKomma =
                            task.type !== 'laengen_komma_k3' &&
                            task.type !== 'laengen_komma_k4' &&
                            task.type !== 'gewichte_umrechnen_k4' &&
                            task.type !== 'bruchteile_groessen_k4' &&
                            task.type !== 'rechnen_gewichte_k4' &&
                            (task.type === 'geld_komma' ||
                              /geld.*komma|kommaschreibweise|euro und cent mit komma/i.test(
                                `${task.title} ${task.instruction}`
                              ))

                          if (isGeldKomma && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseGeldKlasse2ItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <GeldKlasse2Card
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isLaengenMessen =
                            task.type === 'laengen_messen' ||
                            (task.type !== 'laengen_umrechnen' &&
                              !/umrechnen|wandle/i.test(`${task.title} ${task.instruction}`) &&
                              /längen messen|strecken.*messen/i.test(`${task.title} ${task.instruction}`))

                          if (isLaengenMessen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseLaengenMessenItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <LaengenMessenCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isGeometrieKoerper =
                            task.type === 'geometrie_koerper' ||
                            /körper.*symmetrie|geometrische körper|körper & symmetrie/i.test(
                              `${task.title} ${task.instruction}`
                            )

                          if (isGeometrieKoerper && task.items && task.items.length > 0) {
                            return (
                              <div className="space-y-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseGeometrieKoerperItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <KoerperCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.1 Zehnerstangen & Einerwürfel (Bündeln)
                          const isDienesBlocks = task.type === 'zehnerstangen_einer'
                          if (isDienesBlocks && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseDienesBlockItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <DienesBlocksCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.2 Nachbarzahlen im ZR 100
                          const isNachbarzahlenK2 = task.type === 'nachbarzahlen_k2'
                          if (isNachbarzahlenK2 && task.items && task.items.length > 0) {
                            return (
                              <div className="flex flex-col gap-2 print:gap-1.5 my-1.5 print:my-1 w-full max-w-2xl mx-auto min-w-0">
                                {task.items.map((item, iIdx) => {
                                  const data = parseNachbarzahlenK2ItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <div key={iIdx} className="w-full min-w-0">
                                      <NachbarzahlenK2Card
                                        data={data}
                                        isSolution={false}
                                        colorMode={colorMode}
                                      />
                                    </div>
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.3 1x1 Punktefelder (Plus- & Malaufgabe)
                          const isMultiplicationArray = task.type === 'einmaleins_punktefeld'
                          if (isMultiplicationArray && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseMultiplicationArrayItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <MultiplicationArrayCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.4 Geteilt-Aufgaben (Division)
                          const isDivision = task.type === 'division' || task.type === 'division_rest'
                          if (isDivision && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseDivisionItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <DivisionCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.5 Tausch- & Umkehraufgaben (1x1)
                          const isEinmaleinsUmkehr = task.type === 'einmaleins_umkehr'
                          if (isEinmaleinsUmkehr && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseEinmaleinsUmkehrItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <EinmaleinsUmkehrCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.6 Achsensymmetrie (Spiegelbilder zeichnen)
                          const isAchsensymmetrie = task.type === 'achsensymmetrie' || task.type === 'achsensymmetrie_k3'
                          if (isAchsensymmetrie && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseAchsensymmetrieItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <AchsensymmetrieCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.7 Körpernetze & Ansichten
                          const isKoerpernetze = task.type === 'koerpernetze'
                          if (isKoerpernetze && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseKoerpernetzItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <KoerpernetzeCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.8 Längen umrechnen (m & cm)
                          const isLaengenUmrechnen = task.type === 'laengen_umrechnen'
                          if (isLaengenUmrechnen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseLaengenUmrechnenItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <LaengenUmrechnenCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.9 Längen vergleichen & berechnen
                          const isLaengenVergleich = task.type === 'laengen_vergleich'
                          if (isLaengenVergleich && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseLaengenVergleichItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <LaengenVergleichCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.10 Rechnen mit Geld & Rückgeld
                          const isGeldRueckgeld = task.type === 'geld_rueckgeld'
                          if (isGeldRueckgeld && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseGeldRueckgeldItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <GeldRueckgeldCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.11 Uhrzeiten ablesen (analog & digital)
                          const isAnalogClockK2 = task.type === 'uhrzeit_ablesen_k2'
                          if (isAnalogClockK2 && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseAnalogClockGrade2ItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <AnalogClockGrade2Card
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.12 Zeiger einzeichnen (Stunde & Minute)
                          const isZeigerEinzeichnenK2 = task.type === 'uhrzeit_zeichnen_k2'
                          if (isZeigerEinzeichnenK2 && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseZeigerEinzeichnenGrade2ItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <ZeigerEinzeichnenGrade2Card
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.13 Zeitspannen & Zeitdauer berechnen
                          const isZeitspannenK2 = task.type === 'zeitspannen_k2'
                          if (isZeitspannenK2 && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseZeitspannenGrade2ItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <ZeitspannenGrade2Card
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.14 Säulendiagramm ablesen
                          const isDiagrammK2 = task.type === 'diagramm_k2'
                          if (isDiagrammK2 && task.items && task.items.length > 0) {
                            return (
                              <div className="my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseDiagrammKlasse2ItemData(item)
                                  if (!data) return null
                                  return (
                                    <BarChartKlasse2Card
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.15 Tabelle auswerten & ergänzen
                          const isTabelleK2 = task.type === 'tabelle_k2'
                          if (isTabelleK2 && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                <TabelleKlasse2Source items={task.items} />
                                {task.items.map((item, iIdx) => {
                                  const data = parseTabelleKlasse2ItemData(item, iIdx)
                                  if (!data) return null
                                  return (
                                    <TabelleKlasse2Card
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.16 Kombinatorik & Zufall
                          const isKombinatorikK2 = task.type === 'kombinatorik_k2'
                          if (isKombinatorikK2 && task.items && task.items.length > 0) {
                            return (
                              <div className="my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseKombinatorikKlasse2ItemData(item)
                                  if (!data) return null
                                  return (
                                    <KombinatorikKlasse2Card
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.17 Kalender & Datum
                          const isKalenderDatum = task.type === 'kalender_datum' || task.type === 'kalender'
                          if (isKalenderDatum && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseKalenderDatumItemData(item, task.solutionItems?.[iIdx], iIdx)
                                  if (!data) return null
                                  return (
                                    <KalenderDatumCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          // 2.18 Zahlenfolgen & Muster
                          const isZahlenfolgen = task.type === 'zahlenfolgen'
                          if (isZahlenfolgen && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseZahlenfolgenItemData(item, task.solutionItems?.[iIdx], iIdx)
                                  if (!data) return null
                                  return (
                                    <ZahlenfolgenCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }



                          if (task.type === 'runden_k3' && task.items && task.items.length > 0) {
                            return <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">{task.items.map((item, index) => <RundenK3Card key={index} item={item} isSolution={false} colorMode={colorMode} />)}</div>
                          }

                          const isRunden =
                            task.type === 'runden' ||
                            /runden/i.test(`${task.title} ${task.instruction}`)

                          if (isRunden && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseRundenItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <RundenCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isFlaecheUmfang =
                            task.type === 'flaeche_umfang' ||
                            /flächeninhalt|umfang/i.test(`${task.title} ${task.instruction}`)

                          if (isFlaecheUmfang && task.items && task.items.length > 0) {
                            return (
                              <div className="space-y-3 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseFlaecheUmfangItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <FlaecheUmfangCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isGewichteHohlmasse =
                            task.type !== 'gewichte_umrechnen_k3' &&
                            task.type !== 'gewichte_umrechnen_k4' &&
                            task.type !== 'bruchteile_groessen_k4' &&
                            task.type !== 'rechnen_gewichte_k4' &&
                            (task.type === 'gewichte_hohlmasse' ||
                             /gewicht|hohlmaß|hohlmass/i.test(`${task.title} ${task.instruction}`))

                          if (isGewichteHohlmasse && task.items && task.items.length > 0) {
                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                                {task.items.map((item, iIdx) => {
                                  const data = parseGewichteHohlmasseItemData(item, iIdx)
                                  if (!data) {
                                    return (
                                      <div key={iIdx} className="p-1 font-mono">
                                        {renderWorksheetItem(String(item), task.title, task.instruction)}
                                      </div>
                                    )
                                  }
                                  return (
                                    <GewichteHohlmasseCard
                                      key={iIdx}
                                      data={data}
                                      isSolution={false}
                                      colorMode={colorMode}
                                    />
                                  )
                                })}
                              </div>
                            )
                          }

                          const isDiagramm =
                            task.type === 'balkendiagramm_k3' ||
                            task.type === 'tabellen' ||
                            /diagramm|säulendiagramm/i.test(`${task.title} ${task.instruction}`)

                          if (isDiagramm && task.items && task.items.length > 0) {
                            const data = parseDiagrammItemData(task.items[0])
                            if (data) {
                              return (
                                <div className="my-1.5">
                                  <DiagrammCard
                                    data={data}
                                    isSolution={false}
                                    colorMode={colorMode}
                                  />
                                </div>
                              )
                            }
                          }

                          if (task.type === 'kombinatorik_baumdiagramm' && task.items && task.items.length > 0) {
                            return (
                              <div className="space-y-3 my-1.5">
                                {task.items.map((rawItem, iIdx) => {
                                  const item = typeof rawItem === 'object' && rawItem !== null
                                    ? (rawItem as { prefix?: string; text?: string; sol?: string })
                                    : { prefix: `${String.fromCharCode(97 + iIdx)})`, text: String(rawItem), sol: '' }
                                  return (
                                    <div key={iIdx} className="space-y-1.5">
                                      <div className="text-sm font-sans text-gray-900 flex items-start gap-1.5 leading-snug">
                                        <span className="font-bold flex-shrink-0">{item.prefix || `${String.fromCharCode(97 + iIdx)})`}</span>
                                        <span>{item.text}</span>
                                      </div>
                                      <div className="h-24 min-h-[85px] border-2 border-dashed border-gray-300 rounded bg-white w-full flex items-center justify-center text-xs text-gray-400 select-none print:border-black">
                                        Platz für Skizze / Baumdiagramm
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold text-gray-700 flex-shrink-0">Rechnung / Antwort:</span>
                                        <div className="h-7 min-h-[28px] border-2 border-dashed border-gray-300 rounded bg-white flex-1 print:border-black" />
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            )
                          }

                          if (task.type === 'anlaute' && task.items && task.items.length > 0) {
                            return <AnlauteSection items={task.items} isSolution={false} isBwMode={colorMode === 'bw'} />
                          }

                          if (task.type === 'silbenboegen' && task.items && task.items.length > 0) {
                            return <SilbenboegenSection items={task.items} isSolution={false} isBwMode={colorMode === 'bw'} />
                          }

                          if (task.type === 'lueckenwoerter' && task.items && task.items.length > 0) {
                            return <KoenigsbuchstabenSection items={task.items} isSolution={false} isBwMode={colorMode === 'bw'} />
                          }

                          if (task.items && task.items.length > 0) {
                            const isFullWidthTask = task.type === 'rechnen_gewichte_k4'
                            const isTwoColWideTask =
                              task.type === 'laengen_umrechnen_k3' ||
                              task.type === 'laengen_komma_k3' ||
                              task.type === 'rechnen_laengen' ||
                              task.type === 'laengen_komma_k4' ||
                              task.type === 'laengen_umrechnen_k4' ||
                              task.type === 'rechnen_laengen_k4' ||
                              task.type === 'gewichte_umrechnen_k3' ||
                              task.type === 'gewichte_umrechnen_k4' ||
                              task.type === 'bruchteile_groessen_k4' ||
                              task.type === 'zeiteinheiten_k3' ||
                              /nachbar|vorgänger|nachfolger|zahlenstrahl/i.test(`${task.title} ${task.instruction}`)
                            return (
                              <div className={`gap-y-1.5 gap-x-4 text-base font-medium font-mono my-1.5 ${
                                task.items.length === 1 || isFullWidthTask
                                  ? 'grid grid-cols-1 w-full'
                                  : isTwoColWideTask
                                  ? 'grid grid-cols-2 print:grid-cols-2'
                                  : 'grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                              }`}>
                                {task.items.map((item, iIdx) => {
                                  const isCleanPaper =
                                    task.type === 'anlaute' ||
                                    task.type === 'silbenboegen' ||
                                    task.type === 'lueckenwoerter' ||
                                    task.type === 'sachaufgaben_k4' ||
                                    task.type === 'zehner_einmaleins' ||
                                    task.type === 'laengen_umrechnen_k3' ||
                                    task.type === 'laengen_komma_k3' ||
                                    task.type === 'rechnen_laengen' ||
                                    task.type === 'laengen_komma_k4' ||
                                    task.type === 'laengen_umrechnen_k4' ||
                                    task.type === 'rechnen_laengen_k4' ||
                                    task.type === 'gewichte_umrechnen_k3' ||
                                    task.type === 'gewichte_umrechnen_k4' ||
                                    task.type === 'bruchteile_groessen_k4' ||
                                    task.type === 'rechnen_gewichte_k4' ||
                                    task.type === 'gewichte_hohlmasse' ||
                                    task.type === 'zeiteinheiten_k3' ||
                                    task.type === 'balkendiagramm_k3' ||
                                    task.type === 'diagramm' ||
                                    task.type === 'tabellen' ||
                                    task.type === 'wahrscheinlichkeit_k3' ||
                                    task.type === 'kombinatorik_baumdiagramm' ||
                                    task.type === 'stellenwert_million' ||
                                    task.type === 'runden' ||
                                    task.type === 'groesser_kleiner_gleich' ||
                                    task.type === 'vergleich' ||
                                    task.type === 'flaeche_umfang' ||
                                    task.type === 'geometrie_koerper' ||
                                    /geometrie.*koerper|körper.*symmetrie|geometrische körper|körper & symmetrie/i.test(`${task.title} ${task.instruction}`) ||
                                    /vergleich|groesser|größer|kleiner/i.test(`${task.title} ${task.instruction}`)
                                  const isNeighbor =
                                    /nachbar|vorgänger|nachfolger|zahlenstrahl/i.test(`${task.title} ${task.instruction}`) ||
                                    /_+\s*[,|\s]\s*\d+\s*[,|\s]\s*_+/.test(String(item))

                                  return (
                                    <div
                                      key={iIdx}
                                      contentEditable={true}
                                      suppressContentEditableWarning={true}
                                      className={`flex items-center outline-none hover:bg-blue-50/30 focus:bg-white focus:ring-1 focus:ring-blue-400 rounded transition-all cursor-text ${
                                        isNeighbor || isCleanPaper ? 'py-0.5 px-1' : 'border-b border-gray-200/80 pb-0.5 px-1'
                                      }`}
                                      title="Klicken zum Bearbeiten"
                                    >
                                      {renderWorksheetItem(String(item), task.title, task.instruction, task.type)}
                                    </div>
                                  )
                                })}
                              </div>
                            )
                          }

                          return null
                        }

function renderSolutionTask(task: GeneratedTask, colorMode: 'color' | 'bw') {
                      if (task.type === 'orientierung_entdecken_k4') return <OrientationMillionReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'daten_entdecken_k4') return <Data4ReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'raum_entdecken_k4') return <Space4ReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'zahlenraetsel') return <MathReasoningBlock task={task} isSolution colorMode={colorMode} measureItems />
                      if (task.type === 'geometrie_entdecken_k3') return <Geometry3ReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if ((task.type === 'laengen_entdecken_k4' || task.type === 'gewichte_entdecken_k4' || task.type === 'hohlmasse_entdecken_k4' || task.type === 'sachaufgaben_entdecken_k4' || task.type === 'flaechen_entdecken_k4' || task.type === 'division_entdecken_k4' || task.type === 'multiplikation_entdecken_k4' || task.type === 'schriftlich_entdecken_k4' || task.type === 'orientierung_entdecken_k4' || task.type === 'sachaufgaben_entdecken_k3' || task.type === 'daten_entdecken_k3' || task.type === 'geld_entdecken_k3' || task.type === 'zeit_entdecken_k3' || task.type === 'hohlmasse_entdecken_k3' || task.type === 'gewichte_entdecken_k3' || task.type === 'laengen_entdecken_k3' || task.type === 'mult_div_entdecken_k3' || task.type === 'schriftlich_entdecken_k3' || task.type === 'plusminus_entdecken_k3')) return <MathReasoningBlock task={task} isSolution colorMode={colorMode} measureItems />
                      if (task.type === 'orientierung_entdecken_k3') return <MathReasoningBlock task={task} isSolution colorMode={colorMode} measureItems />
                      if (task.type === 'stellenwerte_entdecken_k2') return <PlaceValueReasoningBlock task={task} colorMode={colorMode} isSolution />
                      if (task.type === 'daten_entdecken_k2' || task.type === 'sachaufgaben_entdecken_k2') return <MathReasoningBlock task={task} colorMode={colorMode} isSolution measureItems />
                      if (task.type === 'sachaufgaben_entdecken' || task.type === 'stellenwerte_entdecken_k2' || task.type === 'zahlenfolgen_entdecken_k2' || task.type === 'plusminus_entdecken_k2' || task.type === 'einmaleins_entdecken_k2' || task.type === 'division_entdecken_k2' || task.type === 'geld_entdecken_k2' || task.type === 'laengen_entdecken_k2') return <MathReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'koerper_symmetrie_entdecken_k2') return <BodySymmetryReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'flaechen_rand_entdecken_k2') return <AreaPerimeterReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'zeit_entdecken_k2') return <TimeCalendarReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'formen_entdecken' || task.type === 'lage_entdecken') return <GeometryReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'zerlegung_entdecken') return <DecompositionInvestigationBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'plusminus_entdecken') return <PlusMinusInvestigationBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'orientierung_entdecken') return <OrientationInvestigationBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'zahlenstrahl_20') return <NumberLine20Block task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'ohne_uebergang_entdecken') return <NoCarryInvestigationBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'verdoppeln_entdecken' || task.type === 'zehneruebergang_entdecken' || task.type === 'geld_entdecken' || task.type === 'zeit_entdecken' || task.type === 'daten_entdecken') return <MathReasoningBlock task={task} isSolution colorMode={colorMode} />
                      if (task.type === 'verdoppeln_halbieren') {
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseVerdoppelnHalbierenItemData(item, iIdx)
                              return data ? <VerdoppelnHalbierenCard key={iIdx} data={data} isSolution colorMode={colorMode} /> : null
                            })}
                          </div>
                        )
                      }
                      const isRechenhaus =
                        task.type === 'rechenhaeuser' ||
                        task.type === 'rechenhaus' ||
                        /rechenhaus|rechenhäuser|zahlenhaus|zahlenhäuser/i.test(`${task.title} ${task.instruction}`)

                      if (isRechenhaus && task.items && task.items.length > 0) {
                        return (
                          <div className={`grid gap-2.5 justify-items-center my-1.5 py-0.5 break-inside-avoid print:break-inside-avoid ${
                            task.items.length >= 4 && task.items.length !== 6
                              ? 'grid-cols-4 print:grid-cols-4'
                              : 'grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const hausData = parseRechenhausData(item, iIdx)
                              if (!hausData) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <RechenhausItem
                                  key={iIdx}
                                  data={hausData}
                                  isSolution={true}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isRechendreieck =
                        task.type !== 'zahlenmauern_k3' && task.type !== 'zahlenmauern' && (
                          task.type === 'rechendreiecke' ||
                          /rechendreieck/i.test(`${task.title} ${task.instruction}`))

                      if (isRechendreieck && task.items && task.items.length > 0) {
                        return (
                          <div className={`grid gap-3 justify-items-center my-1.5 py-0.5 break-inside-avoid print:break-inside-avoid ${
                            task.items.length === 4
                              ? 'grid-cols-4 print:grid-cols-4'
                              : 'grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const dreieckData = parseRechendreieckData(item, iIdx)
                              if (!dreieckData) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <RechendreieckItem
                                  key={iIdx}
                                  data={dreieckData}
                                  isSolution={true}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isZahlenmauer =
                        task.type === 'zahlenmauern' ||
                        task.type === 'zahlenmauern_k3' ||
                        /zahlenmauer|rechenmauer/i.test(`${task.title} ${task.instruction}`)

                      if (isZahlenmauer && task.items && task.items.length > 0) {
                        return (
                          <div className={`grid gap-3 justify-items-center my-1.5 py-0.5 break-inside-avoid print:break-inside-avoid ${
                            task.items.some(item => (parseZahlenmauerData(item)?.rows || 3) >= 4) ? 'grid-cols-2 print:grid-cols-2' : task.type !== 'zahlenmauern_k3' && task.items.length >= 4 && task.items.length !== 6 ? 'grid-cols-4 print:grid-cols-4' : 'grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const mauerData = parseZahlenmauerData(item, iIdx)
                              if (!mauerData) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <ZahlenmauerSVG
                                  key={iIdx}
                                  data={mauerData}
                                  colorMode={colorMode}
                                  isSolution={true}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isGeldZaehlen =
                        task.type === 'geld_zaehlen' ||
                        /wie viel geld|münzen und scheine/i.test(`${task.title} ${task.instruction}`)

                      if (isGeldZaehlen && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseGeldZaehlenData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <GeldZaehlenItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isGeldRechnen =
                        task.type === 'geld_rechnen' ||
                        (task.type !== 'geld_rueckgeld' &&
                          task.type !== 'geld_schriftlich' &&
                          /rechnen mit euro|rechnen mit geld/i.test(`${task.title} ${task.instruction}`))

                      if (isGeldRechnen && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 print:grid-cols-2 gap-y-2 gap-x-4 text-sm font-mono my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseGeldRechnenData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <GeldRechnenItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isGeldVergleich =
                        task.type === 'geld_vergleich' ||
                        task.type === 'geld_vergleich_k2' ||
                        ((/vergleich|größer.*kleiner|< > =/i.test(`${task.title} ${task.instruction}`)) &&
                          /€|cent|ct|euro|geld/i.test(`${task.title} ${task.instruction} ${JSON.stringify(task.items || '')}`))

                      if (isGeldVergleich && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 print:grid-cols-2 gap-y-2 gap-x-4 text-sm font-mono my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const solItem = task.solutionItems?.[iIdx]
                              const data = parseGeldVergleichData(solItem || item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <GeldVergleichItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isUhrzeitAblesen =
                        task.type === 'uhrzeit_ablesen' ||
                        (!task.type?.includes('k2') &&
                          task.type !== 'uhrzeit_ablesen_k2' &&
                          /wie spät ist es|uhrzeiten ablesen/i.test(`${task.title} ${task.instruction}`))

                      if (isUhrzeitAblesen && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-4 print:grid-cols-4 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseUhrzeitAblesenData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <UhrzeitAblesenItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isUhrzeitZeichnen =
                        task.type === 'uhrzeit_zeichnen' ||
                        (!task.type?.includes('k2') &&
                          task.type !== 'uhrzeit_zeichnen_k2' &&
                          /zeiger einzeichnen|stundenzeiger ein/i.test(`${task.title} ${task.instruction}`))

                      if (isUhrzeitZeichnen && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-4 print:grid-cols-4 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseUhrzeitZeichnenData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <UhrzeitZeichnenItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isUhrzeitRechnen =
                        task.type === 'uhrzeit_rechnen' ||
                        (!task.type?.includes('k2') &&
                          task.type !== 'zeitspannen_k2' &&
                          task.type !== 'kalender_datum' &&
                          task.type !== 'kalender' &&
                          /rechnen mit stunden|zeitspannen/i.test(`${task.title} ${task.instruction}`))

                      if (isUhrzeitRechnen && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-y-2 gap-x-6 text-sm font-mono my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseUhrzeitRechnenData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <UhrzeitRechnenItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isStrichlisteAblesen =
                        task.type === 'strichliste_ablesen' ||
                        /strichlisten? ablesen/i.test(`${task.title} ${task.instruction}`)

                      if (isStrichlisteAblesen && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 gap-y-2 gap-x-6 text-sm font-mono my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseStrichlisteAblesenData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <StrichlisteAblesenItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isStrichlisteZeichnen =
                        task.type === 'strichliste_zeichnen' ||
                        /strichlisten? zeichnen/i.test(`${task.title} ${task.instruction}`)

                      if (isStrichlisteZeichnen && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 gap-y-2 gap-x-6 text-sm font-mono my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseStrichlisteZeichnenData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <StrichlisteZeichnenItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isStrichlisteZaehlen =
                        task.type === 'strichliste_zaehlen' ||
                        /zählen und häufigkeiten|formen im kasten/i.test(`${task.title} ${task.instruction}`)

                      if (isStrichlisteZaehlen && task.items && task.items.length > 0) {
                        const data = parseStrichlisteZaehlenData(task.items[0])
                        if (data) {
                          return (
                            <div className="my-1.5 py-0.5">
                              <StrichlisteZaehlenItem
                                data={data}
                                isSolution={true}
                                colorMode={colorMode}
                              />
                            </div>
                          )
                        }
                      }

                      const isGeometrieFormenZaehlen =
                        task.type === 'geometrie_formen_zaehlen' ||
                        /formen (erkennen und )?zählen/i.test(`${task.title} ${task.instruction}`)

                      if (isGeometrieFormenZaehlen && task.items && task.items.length > 0) {
                        const data = parseGeometrieFormenZaehlenData(task.items[0])
                        if (data) {
                          return (
                            <div className="my-1.5 py-0.5">
                              <GeometrieFormenZaehlenItem
                                data={data}
                                isSolution={true}
                                colorMode={colorMode}
                              />
                            </div>
                          )
                        }
                      }

                      const isGeometrieMuster =
                        task.type === 'geometrie_muster_fortsetzen' ||
                        /muster (fortsetzen|fortführen)/i.test(`${task.title} ${task.instruction}`)

                      if (isGeometrieMuster && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 gap-y-2.5 my-1.5 py-0.5 w-full min-w-0">
                            {task.items.map((item, iIdx) => {
                              const data = parseGeometrieMusterData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <GeometrieMusterItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isGeometriePunktgitter =
                        task.type === 'geometrie_punktgitter' ||
                        /punktgitter|geobrett/i.test(`${task.title} ${task.instruction}`)

                      if (isGeometriePunktgitter && task.items && task.items.length > 0) {
                        return (
                          <div className={`grid gap-2.5 my-1.5 py-0.5 ${
                            task.items.length === 4
                              ? 'grid-cols-2 sm:grid-cols-4 print:grid-cols-4'
                              : 'grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const data = parseGeometriePunktgitterData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <GeometriePunktgitterItem
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isRaumGitterOrientierung =
                        task.type === 'raum_gitter_orientierung' ||
                        /wo befinden sich die formen|3x3-gitter/i.test(`${task.title} ${task.instruction}`)

                      if (isRaumGitterOrientierung && task.items && task.items.length > 0) {
                        const data = parseRaumGitterOrientierungData(task.items[0])
                        if (data) {
                          return (
                            <div className="my-1.5 py-0.5">
                              <RaumGitterOrientierungItem
                                data={data}
                                isSolution={true}
                                colorMode={colorMode}
                              />
                            </div>
                          )
                        }
                      }

                      const isRaumPfeileZaehlen =
                        task.type === 'raum_pfeile_zaehlen' ||
                        /links oder rechts|pfeile (zählen|erkennen)|richtungen erkennen/i.test(
                          `${task.title} ${task.instruction}`
                        )

                      if (isRaumPfeileZaehlen && task.items && task.items.length > 0) {
                        const data = parseRaumPfeileZaehlenData(task.items[0])
                        if (data) {
                          return (
                            <div className="my-1.5 py-0.5">
                              <RaumPfeileZaehlenItem
                                data={data}
                                isSolution={true}
                                colorMode={colorMode}
                              />
                            </div>
                          )
                        }
                      }

                      const isRaumGitterZeichnen =
                        task.type === 'raum_gitter_zeichnen' ||
                        /zeichne an die richtige stelle|an die richtige stelle/i.test(
                          `${task.title} ${task.instruction}`
                        )

                      if (isRaumGitterZeichnen && task.items && task.items.length > 0) {
                        const data = parseRaumGitterZeichnenData(task.items[0])
                        if (data) {
                          return (
                            <div className="my-1.5 py-0.5">
                              <RaumGitterZeichnenItem
                                data={data}
                                isSolution={true}
                                colorMode={colorMode}
                              />
                            </div>
                          )
                        }
                      }

                      const isRechengeschichtenSol =
                        task.type === 'rechengeschichten' ||
                        /rechengeschichte/i.test(`${task.title} ${task.instruction}`)

                      if (isRechengeschichtenSol && task.items && task.items.length > 0) {
                        const hasLargeNumbers = task.items.some((item, iIdx) => {
                          const d = parseRechengeschichteItemData(item, iIdx)
                          return d && (d.num1 >= 100 || d.num2 >= 100 || d.result >= 100)
                        })
                        return (
                          <div className={`gap-4 my-2 ${
                            task.items.length === 1 || hasLargeNumbers
                              ? 'grid grid-cols-1'
                              : 'grid grid-cols-1 sm:grid-cols-2'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const data = parseRechengeschichteItemData(item, iIdx)
                              if (!data) {
                                const structData = parseSachaufgabeStructuredData(item, task.solutionItems?.[iIdx], iIdx)
                                if (structData) {
                                  return (
                                    <SachaufgabeStructuredCard
                                      key={iIdx}
                                      data={structData}
                                      isSolution={true}
                                      colorMode={colorMode}
                                    />
                                  )
                                }
                                return (
                                  <div key={iIdx} className="p-2 border rounded text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <RechengeschichteCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isSachaufgabeSol =
                        task.type === 'sachaufgabe' ||
                        task.type === 'sachaufgaben' ||
                        task.type === 'sachaufgaben_k4' ||
                        task.type === 'textaufgabe' ||
                        task.type === 'textaufgaben' ||
                        /sachaufgabe|textaufgabe/i.test(`${task.title} ${task.instruction}`)

                      if (isSachaufgabeSol && task.items && task.items.length > 0) {
                        return (
                          <div className="space-y-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseSachaufgabeStructuredData(item, task.solutionItems?.[iIdx], iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 font-sans text-emerald-800">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <SachaufgabeStructuredCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isZwanzigerfeldSol =
                        (task.type === 'zwanzigerfeld' ||
                         task.type === 'zehnerfeld' ||
                         /zwanzigerfeld|zehnerfeld|wendeplättchen/i.test(
                           `${task.title} ${task.instruction}`
                         )) &&
                        task.type !== 'hunderterfeld_punkte' &&
                        task.type !== 'hundertertafel' &&
                        task.type !== 'einmaleins_punktefeld' &&
                        !/hunderterfeld|hundertertafel|10x10|einmaleins/i.test(
                          `${task.title} ${task.instruction}`
                        )

                      if (isZwanzigerfeldSol && task.items && task.items.length > 0) {
                        return (
                          <div className={`grid gap-2.5 my-1.5 py-0.5 ${
                            task.items.length === 4
                              ? 'grid-cols-2 sm:grid-cols-4 print:grid-cols-4'
                              : 'grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const data = parseZwanzigerfeldItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <ZwanzigerfeldCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isSchuettelboxenSol =
                        task.type === 'schuettelboxen' ||
                        /schüttelbox|schuettelbox/i.test(`${task.title} ${task.instruction}`)

                      if (isSchuettelboxenSol && task.items && task.items.length > 0) {
                        return (
                          <div className={`grid gap-2.5 my-1.5 py-0.5 justify-items-center break-inside-avoid print:break-inside-avoid ${
                            task.items.length === 5 || task.items.length >= 10
                              ? 'grid-cols-5 print:grid-cols-5'
                              : 'grid-cols-4 print:grid-cols-4'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const data = parseSchuettelboxItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <SchuettelboxCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isZehnerstoppSol =
                        task.type === 'zehnerstopp' ||
                        /zehnerstopp|stopp bei der 10/i.test(
                          `${task.title} ${task.instruction}`
                        )

                      if (isZehnerstoppSol && task.items && task.items.length > 0) {
                        return (
                          <div className={`grid gap-2.5 my-1.5 py-0.5 break-inside-avoid print:break-inside-avoid ${
                            task.items.length === 4
                              ? 'grid-cols-2 sm:grid-cols-4 print:grid-cols-4'
                              : 'grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const data = parseZehnerstoppItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <ZehnerstoppCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isAnalogieSol =
                        task.type === 'analogieaufgaben' ||
                        /analogie|zwerg.*riese/i.test(`${task.title} ${task.instruction}`)

                      if (isAnalogieSol && task.items && task.items.length > 0) {
                        return (
                          <div className={`grid gap-2.5 my-1.5 break-inside-avoid print:break-inside-avoid ${
                            task.items.length === 4
                              ? 'grid-cols-2 sm:grid-cols-4 print:grid-cols-4'
                              : 'grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const data = parseAnalogieItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <AnalogieCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isAufgabenfamilienSol =
                        task.type === 'aufgabenfamilien' ||
                        (task.type !== 'einmaleins_umkehr' &&
                          !/1x1|mal|multiplikation|einmaleins/i.test(`${task.title} ${task.instruction}`) &&
                          /aufgabenfamilie|tausch-?\s*und\s*umkehraufgabe|tausch-?\s*&\s*umkehraufgabe/i.test(
                            `${task.title} ${task.instruction}`
                          ))

                      if (isAufgabenfamilienSol && task.items && task.items.length > 0) {
                        return (
                          <div className={`grid gap-2.5 my-1.5 py-0.5 break-inside-avoid print:break-inside-avoid ${
                            task.items.length === 4
                              ? 'grid-cols-2 sm:grid-cols-4 print:grid-cols-4'
                              : 'grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const data = parseAufgabenfamilieItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <AufgabenfamilieCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isWochentageSol =
                        task.type !== 'kalender_datum' &&
                        task.type !== 'kalender' &&
                        (task.type === 'wochentage' ||
                          /wochentag|gestern.*heute.*morgen/i.test(`${task.title} ${task.instruction}`))

                      if (isWochentageSol && task.items && task.items.length > 0) {
                        return (
                          <div className="flex flex-col gap-2 my-1.5 py-0.5 w-full max-w-2xl mx-auto min-w-0">
                            {task.items.map((item, iIdx) => {
                              const data = parseWochentagItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <div key={iIdx} className="w-full min-w-0">
                                  <WochentageCard
                                    data={data}
                                    isSolution={true}
                                    colorMode={colorMode}
                                  />
                                </div>
                              )
                            })}
                          </div>
                        )
                      }

                      // ── KLASSE 3: DETERMINISTISCHE CARDS & SVGS (LÖSUNG) ────────
                      // 3.1 Schriftliches Rechnen im Karopapier-Kästchenraster
                      const isWrittenCalcSol =
                        task.type === 'schriftlich_addition' ||
                        task.type === 'schriftlich_subtraktion' ||
                        task.type === 'schriftlich_fehlende_ziffern' ||
                        task.type === 'ueberschlag_kontrolle' ||
                        task.type === 'geld_schriftlich'

                      if (isWrittenCalcSol && task.items && task.items.length > 0) {
                        const hasUeberschlagTask =
                          task.type === 'ueberschlag_kontrolle' ||
                          /ueberschlag|überschlag/i.test(`${task.title} ${task.instruction}`) ||
                          task.items.some((item) => {
                            const d = parseWrittenCalcGridItemData(item)
                            return Boolean(d?.ueberschlag)
                          })

                        return (
                          <div
                            className={
                              hasUeberschlagTask
                                ? "grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 my-1.5"
                                : "grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-3 my-1.5"
                            }
                          >
                            {task.items.map((item, iIdx) => {
                              const data = parseWrittenCalcGridItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <WrittenCalcGridCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.1b Schriftliche Multiplikation / Division / gemischt (im Kästchenraster, Lösung)
                      const isSchriftlichSol =
                        task.type === 'schriftlich' ||
                        task.type === 'schriftlich_multiplikation' ||
                        task.type === 'schriftlich_division' ||
                        task.type === 'schriftlich_mult_div' ||
                        (!/halbschriftlich/i.test(`${task.type} ${task.title} ${task.instruction}`) &&
                          /schriftlich/i.test(`${task.title} ${task.instruction}`))

                      if (isSchriftlichSol && task.items && task.items.length > 0) {
                        const isDivisionTask =
                          task.type === 'schriftlich_division' ||
                          /division/i.test(`${task.title} ${task.instruction}`) ||
                          task.items.some(
                            (it: any) =>
                              (typeof it === 'object' && it !== null && it.operation === ':') ||
                              (typeof it === 'string' && it.includes(':'))
                          )
                        return (
                          <div
                            className={
                              isDivisionTask
                                ? 'grid grid-cols-1 print:grid-cols-1 gap-3 my-1.5'
                                : 'grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-3 my-1.5'
                            }
                          >
                            {task.items.map((item, iIdx) => {
                              const data = parseSchriftlichItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <SchriftlichCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.2 Stellenwerttafel (H | Z | E) & Zahlwörter
                      if (task.type === 'stellenwert_hze' && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseStellenwertHZEItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <StellenwertHZECard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.3 Tausenderbuch & Hunderterplatten (Dienes)
                      if (task.type === 'dienes_tausender' && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseDienesTausenderItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <DienesTausenderCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.4 Nachbarzahlen im ZR 1.000 (NH | NZ | V | Zahl | N | NZ | NH)
                      if (task.type === 'nachbarzahlen_k3' && task.items && task.items.length > 0) {
                        return (
                          <div className="space-y-2 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseNachbarzahlenK3ItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <NachbarzahlenK3Card
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.5 Zahlenstrahl bis 1.000
                      if ((task.type === 'zahlenstrahl_1000' || task.type === 'zahlenstrahl' || task.type === 'zahlenstrahl_k2') && task.items && task.items.length > 0) {
                        const data = parseZahlenstrahl1000ItemData(task.items[0])
                        if (data) {
                          return (
                            <div className="my-1.5 py-0.5">
                              <Zahlenstrahl1000Card
                                data={data}
                                isSolution={true}
                                colorMode={colorMode}
                              />
                            </div>
                          )
                        }
                      }

                      // 3.6 Halbschriftliche Addition & Subtraktion (3 Schritte)
                      if (task.type === 'halbschriftlich_k3' && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseHalbschriftlichK3ItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <HalbschriftlichK3Card
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.7 Halbschriftliche Multiplikation (in Schritten)
                      if (task.type === 'halbschriftlich_multiplikation' && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseHalbschriftlichMultItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <HalbschriftlichMultCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.7b Halbschriftliche Division (in Schritten & mit Rest)
                      if (task.type === 'halbschriftlich_division' && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseHalbschriftlichDivisionItemData(item, task.solutionItems?.[iIdx], iIdx)
                              if (!data) return null
                              return (
                                <HalbschriftlichDivisionCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.8 Würfelnetze erkennen
                      if (task.type === 'wuerfelnetze' && task.items && task.items.length > 0) {
                        const netItems = task.items
                          .map((it, idx) => parseWuerfelnetzItemData(it, idx))
                          .filter((it): it is WuerfelnetzItemData => Boolean(it))
                        if (netItems.length > 0) {
                          return (
                            <div className="my-1.5">
                              <WuerfelnetzeCard
                                items={netItems}
                                isSolution={true}
                                colorMode={colorMode}
                              />
                            </div>
                          )
                        }
                      }

                      // 3.9 Würfelgebäude & 3D-Baupläne
                      if (task.type === 'wuerfelgebaeude_bauplan' && task.items && task.items.length > 0) {
                        return (
                          <div className="space-y-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseWuerfelgebaeudeItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <WuerfelgebaeudeCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.10 Rechte Winkel & Parallele Linien
                      if (task.type === 'rechte_winkel_parallelen' && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseRechtWinkelItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <RechteWinkelParallelenCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.11 Waagen ablesen & bis 1 kg ergänzen
                      if (task.type === 'waagen_ablesen' && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseWaageItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <WaagenAblesenCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.12 Messbecher ablesen & Hohlmaße
                      if (task.type === 'messbecher_ablesen' && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseMessbecherItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <MessbecherAblesenCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.13 Zeitpunkt & Fahrtdauer (Fahrplantabelle)
                      if (task.type === 'zeitpunkt_zeitdauer' && task.items && task.items.length > 0) {
                        const fahrplanRows = task.items
                          .map((it, idx) => parseFahrplanItemData(it, idx))
                          .filter((it): it is FahrplanItemData => Boolean(it))
                        if (fahrplanRows.length > 0) {
                          return (
                            <div className="my-1.5">
                              <FahrplanCard
                                items={fahrplanRows}
                                isSolution={true}
                                colorMode={colorMode}
                              />
                            </div>
                          )
                        }
                      }

                      // 3.14 Wahrscheinlichkeit (Urne mit Kugeln)
                      if (task.type === 'wahrscheinlichkeit_k3' && task.items && task.items.length > 0) {
                        return (
                          <div className="space-y-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseWahrscheinlichkeitItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <WahrscheinlichkeitCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.14b Stellenwerttafel bis 1.000.000 (Klasse 4 Lösung)
                      if (task.type === 'stellenwert_million' && task.items && task.items.length > 0) {
                        return (
                          <div className="space-y-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseStellenwertMillionItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <StellenwertMillionCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 3.14c Runden (Klasse 4 Lösung)
                      if ((task.type === 'runden' || (task.type as string) === 'runden_k4') && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-5 gap-y-1.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseRundenItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <RundenCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isHundertertafelSol =
                        task.type !== 'stellenwert_million' &&
                        task.type !== 'runden' &&
                        (task.type as string) !== 'runden_k4' &&
                        task.type !== 'schriftlich' &&
                        task.type !== 'schriftlich_multiplikation' &&
                        task.type !== 'schriftlich_division' &&
                        task.type !== 'schriftlich_mult_div' &&
                        task.type !== 'schriftlich_addition' &&
                        task.type !== 'schriftlich_subtraktion' &&
                        task.type !== 'schriftlich_fehlende_ziffern' &&
                        !/schriftlich/i.test(`${task.title}`) &&
                        (task.type === 'hundertertafel' ||
                          task.type === 'hunderterfeld_punkte' ||
                          task.type === 'stellenwert_ze' ||
                          (task.type === 'punktefeld' && !/zwanziger/i.test(`${task.title} ${task.instruction}`)) ||
                          /hundertertafel|hunderterfeld|10x10|stellenwert/i.test(
                            `${task.title} ${task.instruction}`
                          ))

                      if (isHundertertafelSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseHundertertafelItemData(item, iIdx)
                              if (!data) {
                                if (typeof item === 'object' && item !== null) {
                                  const obj = item as Record<string, unknown>
                                  const count = Number(obj.count ?? obj.highlightCount ?? 20)
                                  return (
                                    <HundertertafelCard
                                      key={iIdx}
                                      data={{
                                        type: 'punktefeld',
                                        prefix: `${iIdx + 1})`,
                                        count,
                                        zehner: Math.floor(count / 10),
                                        einer: count % 10,
                                        ergaenzung100: 100 - count,
                                      }}
                                      isSolution={true}
                                      colorMode={colorMode}
                                    />
                                  )
                                }
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <HundertertafelCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isHalbschriftlichSol =
                        task.type === 'halbschriftlich' ||
                        /halbschriftlich|in zwei schritten|in 2 schritten.*zehner/i.test(
                          `${task.title} ${task.instruction}`
                        )

                      if (isHalbschriftlichSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseHalbschriftlichItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <HalbschriftlichCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isEinmaleinsSol =
                        task.type === 'zehner_einmaleins' ||
                        task.type === 'einmaleins' ||
                        task.type === 'einmaleins_kernaufgaben' ||
                        task.type === 'einmaleins_quadratzahlen' ||
                        task.type === 'einmaleins_tauschaufgaben' ||
                        (task.type !== 'einmaleins_umkehr' &&
                          task.type !== 'einmaleins_punktefeld' &&
                          /einmaleins|malreihen/i.test(`${task.title} ${task.instruction}`))

                      if (isEinmaleinsSol && task.items && task.items.length > 0) {
                        const isTauschTask = task.type === 'einmaleins_tauschaufgaben'
                        return (
                          <div
                            className={
                              isTauschTask
                                ? 'grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5'
                                : 'grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5 py-0.5'
                            }
                          >
                            {task.items.map((item, iIdx) => {
                              const data = parseEinmaleinsItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div
                                    key={iIdx}
                                    className="p-1 text-emerald-800 font-mono"
                                  >
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <EinmaleinsCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                  frameless={!isTauschTask}
                                  productOnly={!isTauschTask}
                                  showTausch={isTauschTask}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isGeldKommaSol =
                        task.type !== 'laengen_komma_k3' &&
                        task.type !== 'laengen_komma_k4' &&
                        task.type !== 'gewichte_umrechnen_k4' &&
                        task.type !== 'bruchteile_groessen_k4' &&
                        task.type !== 'rechnen_gewichte_k4' &&
                        (task.type === 'geld_komma' ||
                          /geld.*komma|kommaschreibweise|euro und cent mit komma/i.test(
                            `${task.title} ${task.instruction}`
                          ))

                      if (isGeldKommaSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseGeldKlasse2ItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <GeldKlasse2Card
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isLaengenMessenSol =
                        task.type === 'laengen_messen' ||
                        (task.type !== 'laengen_umrechnen' &&
                          !/umrechnen|wandle/i.test(`${task.title} ${task.instruction}`) &&
                          /längen messen|strecken.*messen/i.test(`${task.title} ${task.instruction}`))

                      if (isLaengenMessenSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseLaengenMessenItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <LaengenMessenCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isGeometrieKoerperSol =
                        task.type === 'geometrie_koerper' ||
                        /körper.*symmetrie|geometrische körper|körper & symmetrie/i.test(
                          `${task.title} ${task.instruction}`
                        )

                      if (isGeometrieKoerperSol && task.items && task.items.length > 0) {
                        return (
                          <div className="space-y-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseGeometrieKoerperItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <KoerperCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.1 Zehnerstangen & Einerwürfel (Bündeln)
                      const isDienesBlocksSol = task.type === 'zehnerstangen_einer'
                      if (isDienesBlocksSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseDienesBlockItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <DienesBlocksCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.2 Nachbarzahlen im ZR 100
                      const isNachbarzahlenK2Sol = task.type === 'nachbarzahlen_k2'
                      if (isNachbarzahlenK2Sol && task.items && task.items.length > 0) {
                        return (
                          <div className="flex flex-col gap-2 print:gap-1.5 my-1.5 print:my-1 py-0.5 print:py-0 w-full max-w-2xl mx-auto min-w-0">
                            {task.items.map((item, iIdx) => {
                              const data = parseNachbarzahlenK2ItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <div key={iIdx} className="w-full min-w-0">
                                  <NachbarzahlenK2Card
                                    data={data}
                                    isSolution={true}
                                    colorMode={colorMode}
                                  />
                                </div>
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.3 1x1 Punktefelder (Plus- & Malaufgabe)
                      const isMultiplicationArraySol = task.type === 'einmaleins_punktefeld'
                      if (isMultiplicationArraySol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseMultiplicationArrayItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <MultiplicationArrayCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.4 Geteilt-Aufgaben (Division)
                      const isDivisionSol = task.type === 'division' || task.type === 'division_rest'
                      if (isDivisionSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseDivisionItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <DivisionCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.5 Tausch- & Umkehraufgaben (1x1)
                      const isEinmaleinsUmkehrSol = task.type === 'einmaleins_umkehr'
                      if (isEinmaleinsUmkehrSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseEinmaleinsUmkehrItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <EinmaleinsUmkehrCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.6 Achsensymmetrie (Spiegelbilder zeichnen)
                      const isAchsensymmetrieSol = task.type === 'achsensymmetrie' || task.type === 'achsensymmetrie_k3'
                      if (isAchsensymmetrieSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseAchsensymmetrieItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <AchsensymmetrieCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.7 Körpernetze & Ansichten
                      const isKoerpernetzeSol = task.type === 'koerpernetze'
                      if (isKoerpernetzeSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseKoerpernetzItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <KoerpernetzeCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.8 Längen umrechnen (m & cm)
                      const isLaengenUmrechnenSol = task.type === 'laengen_umrechnen'
                      if (isLaengenUmrechnenSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseLaengenUmrechnenItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <LaengenUmrechnenCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.9 Längen vergleichen & berechnen
                      const isLaengenVergleichSol = task.type === 'laengen_vergleich'
                      if (isLaengenVergleichSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseLaengenVergleichItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <LaengenVergleichCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.10 Rechnen mit Geld & Rückgeld
                      const isGeldRueckgeldSol = task.type === 'geld_rueckgeld'
                      if (isGeldRueckgeldSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseGeldRueckgeldItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <GeldRueckgeldCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.11 Uhrzeiten ablesen (analog & digital)
                      const isAnalogClockK2Sol = task.type === 'uhrzeit_ablesen_k2'
                      if (isAnalogClockK2Sol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseAnalogClockGrade2ItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <AnalogClockGrade2Card
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.12 Zeiger einzeichnen (Stunde & Minute)
                      const isZeigerEinzeichnenK2Sol = task.type === 'uhrzeit_zeichnen_k2'
                      if (isZeigerEinzeichnenK2Sol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseZeigerEinzeichnenGrade2ItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <ZeigerEinzeichnenGrade2Card
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.13 Zeitspannen & Zeitdauer berechnen
                      const isZeitspannenK2Sol = task.type === 'zeitspannen_k2'
                      if (isZeitspannenK2Sol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseZeitspannenGrade2ItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <ZeitspannenGrade2Card
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.14 Säulendiagramm ablesen
                      const isDiagrammK2Sol = task.type === 'diagramm_k2'
                      if (isDiagrammK2Sol && task.items && task.items.length > 0) {
                        return (
                          <div className="my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseDiagrammKlasse2ItemData(item)
                              if (!data) return null
                              return (
                                <BarChartKlasse2Card
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.15 Tabelle auswerten & ergänzen
                      const isTabelleK2Sol = task.type === 'tabelle_k2'
                      if (isTabelleK2Sol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            <TabelleKlasse2Source items={task.items} />
                            {task.items.map((item, iIdx) => {
                              const data = parseTabelleKlasse2ItemData(item, iIdx)
                              if (!data) return null
                              return (
                                <TabelleKlasse2Card
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.16 Kombinatorik & Zufall
                      const isKombinatorikK2Sol = task.type === 'kombinatorik_k2'
                      if (isKombinatorikK2Sol && task.items && task.items.length > 0) {
                        return (
                          <div className="my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseKombinatorikKlasse2ItemData(item)
                              if (!data) return null
                              return (
                                <KombinatorikKlasse2Card
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.17 Kalender & Datum
                      const isKalenderDatumSol = task.type === 'kalender_datum' || task.type === 'kalender'
                      if (isKalenderDatumSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseKalenderDatumItemData(item, task.solutionItems?.[iIdx], iIdx)
                              if (!data) return null
                              return (
                                <KalenderDatumCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      // 2.18 Zahlenfolgen & Muster
                      const isZahlenfolgenSol = task.type === 'zahlenfolgen'
                      if (isZahlenfolgenSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5 py-0.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseZahlenfolgenItemData(item, task.solutionItems?.[iIdx], iIdx)
                              if (!data) return null
                              return (
                                <ZahlenfolgenCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }



                      if (task.type === 'runden_k3' && task.items && task.items.length > 0) {
                        return <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">{task.items.map((item, index) => <RundenK3Card key={index} item={item} isSolution={true} colorMode={colorMode} />)}</div>
                      }

                      const isRundenSol =
                        task.type === 'runden' ||
                        /runden/i.test(`${task.title} ${task.instruction}`)

                      if (isRundenSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-5 gap-y-1.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseRundenItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <RundenCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isFlaecheUmfangSol =
                        task.type === 'flaeche_umfang' ||
                        /flächeninhalt|umfang/i.test(`${task.title} ${task.instruction}`)

                      if (isFlaecheUmfangSol && task.items && task.items.length > 0) {
                        return (
                          <div className="space-y-3 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseFlaecheUmfangItemData(item, iIdx)
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <FlaecheUmfangCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isGewichteHohlmasseSol =
                        task.type !== 'gewichte_umrechnen_k3' &&
                        task.type !== 'gewichte_umrechnen_k4' &&
                        task.type !== 'bruchteile_groessen_k4' &&
                        task.type !== 'rechnen_gewichte_k4' &&
                        (task.type === 'gewichte_hohlmasse' ||
                         /gewicht|hohlmaß|hohlmass/i.test(`${task.title} ${task.instruction}`))

                      if (isGewichteHohlmasseSol && task.items && task.items.length > 0) {
                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 my-1.5">
                            {task.items.map((item, iIdx) => {
                              const data = parseGewichteHohlmasseItemData(item, iIdx, task.solutionItems?.[iIdx])
                              if (!data) {
                                return (
                                  <div key={iIdx} className="p-1 text-emerald-800 font-mono">
                                    {task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]) : String(item)}
                                  </div>
                                )
                              }
                              return (
                                <GewichteHohlmasseCard
                                  key={iIdx}
                                  data={data}
                                  isSolution={true}
                                  colorMode={colorMode}
                                />
                              )
                            })}
                          </div>
                        )
                      }

                      const isDiagrammSol =
                        task.type === 'balkendiagramm_k3' ||
                        task.type === 'tabellen' ||
                        /diagramm|säulendiagramm/i.test(`${task.title} ${task.instruction}`)

                      if (isDiagrammSol && task.items && task.items.length > 0) {
                        const data = parseDiagrammItemData(task.items[0])
                        if (data) {
                          return (
                            <div className="my-1.5">
                              <DiagrammCard
                                data={data}
                                isSolution={true}
                                colorMode={colorMode}
                              />
                            </div>
                          )
                        }
                      }

                      if (task.type === 'kombinatorik_baumdiagramm' && task.items && task.items.length > 0) {
                        return (
                          <div className="space-y-3 my-1.5">
                            {task.items.map((rawItem, iIdx) => {
                              const item = typeof rawItem === 'object' && rawItem !== null
                                ? (rawItem as { prefix?: string; text?: string; sol?: string })
                                : { prefix: `${String.fromCharCode(97 + iIdx)})`, text: String(rawItem), sol: '' }
                              const solText = item.sol || (task.solutionItems?.[iIdx] ? String(task.solutionItems[iIdx]).replace(/^[a-z0-9]+[).]\s*/i, '') : '')
                              return (
                                <div key={iIdx} className="space-y-1">
                                  <div className="text-sm font-sans text-gray-900 flex items-start gap-1.5 leading-snug">
                                    <span className="font-bold flex-shrink-0">{item.prefix || `${String.fromCharCode(97 + iIdx)})`}</span>
                                    <span>{item.text}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-gray-700 flex-shrink-0">Lösung:</span>
                                    <div className="min-h-[24px] px-2 py-0.5 text-sm font-bold text-emerald-800 font-mono flex items-center bg-emerald-50 rounded border border-emerald-300">
                                      {solText}
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )
                      }

                      if (task.type === 'anlaute' && task.items && task.items.length > 0) {
                        return <AnlauteSection items={task.items} isSolution={true} isBwMode={colorMode === 'bw'} />
                      }

                      if (task.type === 'silbenboegen' && task.items && task.items.length > 0) {
                        return <SilbenboegenSection items={task.items} isSolution={true} isBwMode={colorMode === 'bw'} />
                      }

                      if (task.type === 'lueckenwoerter' && task.items && task.items.length > 0) {
                        return <KoenigsbuchstabenSection items={task.items} isSolution={true} isBwMode={colorMode === 'bw'} />
                      }

                      if (task.solutionItems && task.solutionItems.length > 0) {
                        const isFullWidthTask = task.type === 'rechnen_gewichte_k4'
                        const isTwoColWideTask =
                          task.type === 'laengen_umrechnen_k3' ||
                          task.type === 'laengen_komma_k3' ||
                          task.type === 'rechnen_laengen' ||
                          task.type === 'laengen_komma_k4' ||
                          task.type === 'laengen_umrechnen_k4' ||
                          task.type === 'rechnen_laengen_k4' ||
                          task.type === 'gewichte_umrechnen_k3' ||
                          task.type === 'gewichte_umrechnen_k4' ||
                          task.type === 'bruchteile_groessen_k4' ||
                          task.type === 'zeiteinheiten_k3' ||
                          /nachbar|vorgänger|nachfolger|zahlenstrahl/i.test(`${task.title} ${task.instruction}`)
                        return (
                          <div className={`gap-y-1.5 gap-x-4 text-sm font-semibold font-mono my-1 ${
                            task.solutionItems.length === 1 || isFullWidthTask
                              ? 'grid grid-cols-1 w-full'
                              : isTwoColWideTask
                              ? 'grid grid-cols-2 print:grid-cols-2'
                              : 'grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.solutionItems.map((sol, sIdx) => {
                              const originalItem = task.items?.[sIdx] ? String(task.items[sIdx]) : ''
                              const isCleanPaper =
                                task.type === 'anlaute' ||
                                task.type === 'silbenboegen' ||
                                task.type === 'lueckenwoerter' ||
                                task.type === 'sachaufgaben_k4' ||
                                task.type === 'zehner_einmaleins' ||
                                task.type === 'laengen_umrechnen_k3' ||
                                task.type === 'laengen_komma_k3' ||
                                task.type === 'rechnen_laengen' ||
                                task.type === 'laengen_komma_k4' ||
                                task.type === 'laengen_umrechnen_k4' ||
                                task.type === 'rechnen_laengen_k4' ||
                                task.type === 'gewichte_umrechnen_k3' ||
                                task.type === 'gewichte_umrechnen_k4' ||
                                task.type === 'bruchteile_groessen_k4' ||
                                task.type === 'rechnen_gewichte_k4' ||
                                task.type === 'gewichte_hohlmasse' ||
                                task.type === 'zeiteinheiten_k3' ||
                                task.type === 'stellenwert_million' ||
                                task.type === 'runden' ||
                                task.type === 'groesser_kleiner_gleich' ||
                                task.type === 'vergleich' ||
                                task.type === 'tabellen' ||
                                /vergleich|groesser|größer|kleiner/i.test(`${task.title} ${task.instruction}`) ||
                                task.type === 'balkendiagramm_k3' ||
                                task.type === 'diagramm' ||
                                task.type === 'tabellen' ||
                                task.type === 'wahrscheinlichkeit_k3' ||
                                task.type === 'kombinatorik_baumdiagramm' ||
                                task.type === 'rechengeschichten'
                              const isNeighbor =
                                /nachbar|vorgänger|nachfolger|zahlenstrahl/i.test(`${task.title} ${task.instruction}`) ||
                                /_+\s*[,|\s]\s*\d+\s*[,|\s]\s*_+/.test(originalItem) ||
                                /_+\s*[,|\s]\s*\d+\s*[,|\s]\s*_+/.test(String(sol))

                              return (
                                <div
                                  key={sIdx}
                                  className={`flex items-center ${colorMode === 'bw' ? 'text-black' : 'text-emerald-800'} ${
                                    isNeighbor || isCleanPaper ? 'py-0.5 px-1' : 'border-b border-emerald-200/80 pb-0.5 px-1'
                                  }`}
                                >
                                  {renderSolutionItem(String(sol), originalItem, task.title, task.instruction, task.type, colorMode)}
                                </div>
                              )
                            })}
                          </div>
                        )
                      }

                      if (task.items && task.items.length > 0) {
                        const isFullWidthTask = task.type === 'rechnen_gewichte_k4'
                        const isTwoColWideTask =
                          task.type === 'laengen_umrechnen_k3' ||
                          task.type === 'laengen_komma_k3' ||
                          task.type === 'rechnen_laengen' ||
                          task.type === 'laengen_komma_k4' ||
                          task.type === 'laengen_umrechnen_k4' ||
                          task.type === 'rechnen_laengen_k4' ||
                          task.type === 'gewichte_umrechnen_k3' ||
                          task.type === 'gewichte_umrechnen_k4' ||
                          task.type === 'bruchteile_groessen_k4' ||
                          task.type === 'zeiteinheiten_k3' ||
                          /nachbar|vorgänger|nachfolger|zahlenstrahl/i.test(`${task.title} ${task.instruction}`)
                        return (
                          <div className={`gap-y-1.5 gap-x-4 text-sm font-medium font-mono my-1 ${
                            task.items.length === 1 || isFullWidthTask
                              ? 'grid grid-cols-1 w-full'
                              : isTwoColWideTask
                              ? 'grid grid-cols-2 print:grid-cols-2'
                              : 'grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3'
                          }`}>
                            {task.items.map((item, iIdx) => {
                              const isCleanPaper =
                                task.type === 'anlaute' ||
                                task.type === 'silbenboegen' ||
                                task.type === 'lueckenwoerter' ||
                                task.type === 'sachaufgaben_k4' ||
                                task.type === 'zehner_einmaleins' ||
                                task.type === 'laengen_umrechnen_k3' ||
                                task.type === 'laengen_komma_k3' ||
                                task.type === 'rechnen_laengen' ||
                                task.type === 'laengen_komma_k4' ||
                                task.type === 'laengen_umrechnen_k4' ||
                                task.type === 'rechnen_laengen_k4' ||
                                task.type === 'gewichte_umrechnen_k3' ||
                                task.type === 'gewichte_umrechnen_k4' ||
                                task.type === 'bruchteile_groessen_k4' ||
                                task.type === 'rechnen_gewichte_k4' ||
                                task.type === 'gewichte_hohlmasse' ||
                                task.type === 'zeiteinheiten_k3' ||
                                task.type === 'stellenwert_million' ||
                                task.type === 'runden' ||
                                task.type === 'groesser_kleiner_gleich' ||
                                task.type === 'vergleich' ||
                                task.type === 'tabellen' ||
                                /vergleich|groesser|größer|kleiner/i.test(`${task.title} ${task.instruction}`)
                              const isNeighbor =
                                /nachbar|vorgänger|nachfolger|zahlenstrahl/i.test(`${task.title} ${task.instruction}`) ||
                                /_+\s*[,|\s]\s*\d+\s*[,|\s]\s*_+/.test(String(item))

                              return (
                                <div
                                  key={iIdx}
                                  className={`flex items-center text-gray-700 ${
                                    isNeighbor || isCleanPaper ? 'py-0.5 px-1' : 'border-b border-gray-200/80 pb-0.5 px-1'
                                  }`}
                                >
                                  {renderWorksheetItem(String(item), task.title, task.instruction, task.type)}
                                </div>
                              )
                            })}
                          </div>
                        )
                      }

                      return null
                    }

const deutschSections: Record<string, ComponentType<{
  items: unknown[]; isSolution?: boolean; isBwMode?: boolean; useLineatur?: boolean; silbenschriftAktiv?: boolean
}>> = {
  anlaute: AnlauteSection, silbenboegen: SilbenboegenSection, lueckenwoerter: KoenigsbuchstabenSection,
  purzelwoerter: PurzelwoerterSection, lesespur_einfach: ErstleseSection, reimwoerter: ReimwoerterSection,
  artikel_zuordnen: ArtikelSection, einzahl_mehrzahl: EinzahlMehrzahlSection,
  schlangensaetze: SchlangensaetzeSection, satzzeichen: SatzzeichenSection, wortarten_einfach: WortartenSection,
  buchstaben_training: BuchstabenTrainingSection, lautverbindungen: LautverbindungenSection,
  lese_mal_auftrag: LeseMalAuftragSection, abschreib_uebung: AbschreibUebungSection, gross_kleinschreibung: GrossKleinschreibungSection,
  silben_k2: Silben2Section, lautbuchstabe_k2: Lautbuchstabe2Section, wortbausteine_k2: Wortbausteine2Section,
  nomen_verb_adjektiv_k2: NomenVerbAdjektiv2Section, gross_kleinschreibung_k2: GrossKleinschreibung2Section,
  artikel_k2: Artikel2Section, satzarten_k2: Satzarten2Section, satzzeichen_k2: Satzzeichen2Section,
  subjekt_praedikat_k2: SubjektPraedikat2Section, komposita_k2: Komposita2Section,
  silbentrennung_k2: Silbentrennung2Section, zeitformen_k2: Zeitformen2Section,
  wortstamm_bausteine: WortstammBausteineSection, zeitformen_3: Zeitformen3Section, vier_faelle_3: VierFaelle3Section,
  umstellprobe_3: Umstellprobe3Section, subjekt_praedikat: SubjektPraedikatSection,
  dehnung_schaerfung_3: DehnungSchaerfung3Section, lesetext_3klasse: Lesetext3KlasseSection,
  satzglieder_4_komplett: Satzglieder4Section, woertliche_rede_4: WoertlicheRede4Section,
  das_oder_dass: DasOderDassSection, s_laute_4: SLaute4Section, futur_zeitstufen_4: FuturZeitstufen4Section,
  adjektive_steigern_4: AdjektiveSteigern4Section, pronomen_praepositionen_4: PronomenPraepositionen4Section,
  lesetext_4klasse: Lesetext4KlasseSection,
  woerterbuch_abc_k2: DeutschAusbauSection,
  rechtschreib_strategien_3: DeutschAusbauSection,
  aufsatz_vorgang_3: DeutschAusbauSection,
  aufsatz_brief_4: DeutschAusbauSection,
  woerterbuch_profi_4: DeutschAusbauSection,
  literatur_gedicht_3: DeutschAusbauSection,
  text_ueberarbeiten_3: DeutschAusbauSection,
  literatur_maerchen_4: DeutschAusbauSection,
}

export function renderMathTask(task: GeneratedTask, colorMode: 'color' | 'bw', isSolution = false, deutschOptions: DeutschRenderOptions = {}) {
  const rendered = renderMathTaskContent(task, colorMode, isSolution, deutschOptions)
  const key = rowDensityTypeKey(task.type || '')
  const isNonMathSection =
    key in deutschSections ||
    key.startsWith('hsu_') ||
    key.startsWith('english_') ||
    key.startsWith('raetsel_')
  if (isGrade1IllustratedTaskType(key) && !isNonMathSection) {
    const firstItem = task.items?.[0] as { prompt?: string; text?: string; storySentence1?: string } | string | undefined
    const sampleText =
      typeof firstItem === 'string'
        ? firstItem
        : typeof firstItem?.storySentence1 === 'string'
        ? firstItem.storySentence1
        : typeof firstItem?.prompt === 'string'
        ? firstItem.prompt
        : typeof firstItem?.text === 'string'
        ? firstItem.text
        : ''
    const styleKey = task.graphicStyleKeys?.[0] || `${task.documentPageId || ''}:${task.sourceTopicId || ''}:${task.id}:${key}`
    return (
      <IllustratedTaskSection type={key} styleKey={styleKey} colorMode={colorMode} sampleText={sampleText}>
        {rendered}
      </IllustratedTaskSection>
    )
  }
  return rendered
}

function renderMathTaskContent(task: GeneratedTask, colorMode: 'color' | 'bw', isSolution = false, deutschOptions: DeutschRenderOptions = {}) {
  if ((task.items[0] as { k4BatchBPlan?: boolean })?.k4BatchBPlan && task.items.some(mathTaskDemandLevel)) {
    return <K4BatchBPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { k4BatchAPlan?: boolean })?.k4BatchAPlan && task.items.some(mathTaskDemandLevel)) {
    return <K4BatchAPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { k3BatchDPlan?: boolean })?.k3BatchDPlan && task.items.some(mathTaskDemandLevel)) {
    return <K3BatchDPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { k3BatchCPlan?: boolean })?.k3BatchCPlan && task.items.some(mathTaskDemandLevel)) {
    return <K3BatchCPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { k3BatchBPlan?: boolean })?.k3BatchBPlan && task.items.some(mathTaskDemandLevel)) {
    return <K3BatchBPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { k3BatchAPlan?: boolean })?.k3BatchAPlan && task.items.some(mathTaskDemandLevel)) {
    return <K3BatchAPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { k2GeoDataStoryPlan?: boolean })?.k2GeoDataStoryPlan && task.items.some(mathTaskDemandLevel)) {
    return <K2GeometryDataStoryPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { k2MeasurePlan?: boolean })?.k2MeasurePlan && task.items.some(mathTaskDemandLevel)) {
    return <K2MeasurePlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { k2ArithmeticPlan?: boolean })?.k2ArithmeticPlan && task.items.some(mathTaskDemandLevel)) {
    return <K2ArithmeticPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { zr100SeqComparePlan?: boolean })?.zr100SeqComparePlan && task.items.some(mathTaskDemandLevel)) {
    return <Zr100SequencesComparePlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { zr100OrientationPlan?: boolean })?.zr100OrientationPlan && task.items.some(mathTaskDemandLevel)) {
    return <Zr100OrientationPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { timePlan?: boolean })?.timePlan && task.items.some(mathTaskDemandLevel)) {
    return <TimePlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { tallyPlan?: boolean })?.tallyPlan && task.items.some(mathTaskDemandLevel)) {
    return <TallyPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { moneyPlan?: boolean })?.moneyPlan && task.items.some(mathTaskDemandLevel)) {
    return <MoneyPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { geometrySpacePlan?: boolean })?.geometrySpacePlan && task.items.some(mathTaskDemandLevel)) {
    return <GeometrySpacePlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.items[0] as { geometryFormsPlan?: boolean })?.geometryFormsPlan && task.items.some(mathTaskDemandLevel)) {
    return <GeometryFormsPlanBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if ((task.type === 'sachaufgaben' || task.type === 'zahlenraetsel' || (task.items[0] as {puzzlePlan?:boolean})?.puzzlePlan) && task.items.some(mathTaskDemandLevel)) {
    return <MathReasoningBlock task={task} isSolution={isSolution} colorMode={colorMode} measureItems />
  }
  if ((task.items[0] as { doubleHalfPlan?: boolean })?.doubleHalfPlan || (task.items[0] as {carryPlan?:boolean})?.carryPlan) {
    return <MathReasoningBlock task={task} isSolution={isSolution} colorMode={colorMode} measureItems />
  }
  if (task.type && isRelationDemandType(task.type) && task.items.some(mathTaskDemandLevel)) {
    return <RelationPlanBlock task={task} solution={isSolution}
      renderRoutine={routine => routine.type === 'zahlenstrahl_20'
        ? <NumberLine20Block task={routine} isSolution={isSolution} colorMode={colorMode} compact />
        : renderMathTask(routine, colorMode, isSolution, deutschOptions)} />
  }
  if (task.type && isDecompositionDemandType(task.type) && task.items.some(mathTaskDemandLevel)) {
    return <DecompositionPlanBlock task={task} type={task.type} solution={isSolution} colorMode={colorMode}
      renderRoutine={routine => {
        if (routine.type === 'rechendreiecke') {
          const data = parseRechendreieckData(routine.items[0], 0)
          if (data) return decorateTaskGraphics(<RechendreieckItem data={data} isSolution={isSolution} colorMode={colorMode} />, routine, colorMode)
        }
        if (routine.type === 'zwanzigerfeld') {
          const data = parseZwanzigerfeldItemData(routine.items[0], 0)
          if (data) return decorateTaskGraphics(<ZwanzigerfeldCard data={data} isSolution={isSolution} colorMode={colorMode} />, routine, colorMode)
        }
        return renderMathTask(routine, colorMode, isSolution, deutschOptions)
      }} />
  }
  if (task.type === 'schuettelboxen' && task.items.some(mathTaskDemandLevel)) return <SchuettelboxDemandBlock task={task} solution={isSolution} colorMode={colorMode} />
  if ((task.type === 'kopfrechnen' || task.type === 'analogieaufgaben') && (task.items[0] as { noCarryPlan?: boolean })?.noCarryPlan) {
    return <NoCarryInvestigationBlock task={task} isSolution={isSolution} colorMode={colorMode} />
  }
  if (task.type === 'kopfrechnen' && task.items.some(mathTaskDemandLevel)) return <PlusMinusInvestigationBlock task={task} isSolution={isSolution} colorMode={colorMode} planned />
  if (supportsTaskGraphicSize(task.type || '')) return <SizedArithmeticGraphics task={task} colorMode={colorMode} solution={isSolution} />
  if (task.type?.startsWith('basic_')) return <BasicTablesBlock task={task} solution={isSolution} />
  if (task.rowDensity && rowDensityChoices(task.type || '').includes(task.rowDensity)) {
    return <div className="grid gap-3 my-1.5" data-row-density={task.rowDensity} data-density-graphic="true" style={{ gridTemplateColumns: `repeat(${task.rowDensity}, minmax(0, 1fr))` }}>
      {task.items.map((_, index) => {
        const single = { ...workGridSingleTask(task, index), graphicStyleKeys: task.graphicStyleKeys?.slice(index, index + 1), rowDensity: undefined, paginationGridCols: 1 }
        return <div key={index} data-density-item data-math-measure-item={workGridPrefix(task, index)} className="min-w-0 break-inside-avoid">
          {renderMathTask(single, colorMode, isSolution, deutschOptions)}
          {workGridRows(task, index) > 0 && <MathWorkGrid rows={workGridRows(task, index)} />}
        </div>
      })}
    </div>
  }
  const separated = SEPARATED_MATH_TASKS[task.type || '']
  if (separated) return separated.renderer
    ? <div data-separated-type={task.type}>{renderMathTask({ ...task, type: separated.renderer }, colorMode, isSolution, deutschOptions)}</div>
    : <SeparatedMathBlock task={task} colorMode={colorMode} solution={isSolution} />
  if (isLocalLanguageType(task.type)) return renderLocalLanguageTask(task,colorMode,isSolution)
  const hsu = renderHsuTask(task, colorMode, isSolution)
  if (hsu) return hsu
  const DeutschSection = deutschSections[task.type || '']
  if (DeutschSection) return <DeutschSection items={task.items} isSolution={isSolution} isBwMode={colorMode === 'bw'} {...deutschOptions} />
  if (!isSolution && hasWorkGrid(task)) return <div className="space-y-4">{task.items.map((_, index) => <div key={workGridPrefix(task, index)} data-math-measure-item={workGridPrefix(task, index)} data-work-grid-item={workGridPrefix(task, index)} className="break-inside-avoid">
    {renderStudentTask(workGridSingleTask(task, index), colorMode)}
    <MathWorkGrid rows={workGridRows(task, index)} />
  </div>)}</div>
  const content = isSolution ? renderSolutionTask(task, colorMode) : renderStudentTask(task, colorMode)
  return isCoreArithmeticGraphicStyleType(task.type || '') ? decorateTaskGraphics(content, task, colorMode) : content
}

'use client'
import React from 'react'
import type { EnglishSentenceTask, EnglishReadingTask, EnglishListeningTask } from '../../lib/curriculum/englisch/englisch'
import type { DialogueViewTask } from '../../lib/generators/englisch/localTaskContract'
import { ClassroomSpeechPlayer } from '../audio/ClassroomSpeechPlayer'

export function EnglishSentencesSection({
  task,
  showSolutions,
}: {
  task: Pick<EnglishSentenceTask, 'id' | 'type' | 'title' | 'instruction' | 'items' | 'solutionItems'> & { deutschNiveau?: string }
  colorMode: 'color' | 'bw'
  showSolutions: boolean
}) {
  const solMap = new Map((task.solutionItems || []).map(s => [s.id, s.answer]))
  const wordBank = task.items.find(i => i.wordBank?.length)?.wordBank || []
  const hideGermanHints = task.deutschNiveau === 'AB III'

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-gray-900" lang="en-GB">
      {wordBank.length > 0 && (
        <div className="rounded-lg border border-gray-400 bg-gray-50 px-3.5 py-2 text-[14px]">
          <span className="font-bold text-gray-800 mr-2">Word Bank:</span>
          <span className="inline-flex flex-wrap gap-2">
            {wordBank.map((w, idx) => (
              <span key={`${w}-${idx}`} className="rounded border border-gray-300 bg-white px-2 py-0.5 font-semibold text-gray-900">
                {w}
              </span>
            ))}
          </span>
        </div>
      )}

      <ol className="space-y-2 pl-0 list-none">
        {task.items.map((item, idx) => {
          const answer = showSolutions ? solMap.get(item.id) : undefined
          return (
            <li
              key={item.id}
              data-local-exercise={item.id}
              className="flex items-baseline gap-2.5 rounded border border-gray-200 bg-white px-3 py-2"
            >
              <span className="font-bold text-gray-700 flex-shrink-0">{idx + 1}.</span>
              <p className="m-0 leading-[34px]">
                <span>{item.before}</span>
                {showSolutions && answer ? (
                  <span
                    data-english-answer={answer}
                    className="inline-block min-w-[95px] border-b-2 border-gray-900 px-2 text-center font-bold text-gray-950 mx-1"
                  >
                    {answer}
                  </span>
                ) : (
                  <span
                    aria-label={`Answer ${idx + 1}`}
                    className="inline-block min-w-[110px] border-b-2 border-gray-700 align-baseline mx-1"
                    style={{ height: '1.1em' }}
                  />
                )}
                <span>{item.after}</span>
                {!hideGermanHints && <span className="ml-2 text-xs text-gray-500" lang="de">({item.hintDe})</span>}
              </p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function EnglishReadingSection({
  task,
  showSolutions,
}: {
  task: Pick<EnglishReadingTask, 'id' | 'type' | 'title' | 'instruction' | 'items' | 'solutionItems'>
  colorMode: 'color' | 'bw'
  showSolutions: boolean
}) {
  const solMap = new Map((task.solutionItems || []).map(s => [s.id, s.isTrue]))
  const firstWithPassage = task.items.find(i => i.passage)

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-gray-900" lang="en-GB">
      {firstWithPassage?.passage && (
        <div className="rounded-lg border border-gray-400 bg-gray-50 px-4 py-3">
          {firstWithPassage.passageTitle && (
            <div className="font-bold text-[15px] text-gray-950 mb-1">{firstWithPassage.passageTitle}</div>
          )}
          <p className="m-0 text-[15px] leading-relaxed text-gray-900">{firstWithPassage.passage}</p>
        </div>
      )}

      <table className="w-full border-collapse text-[14px]">
        <thead>
          <tr className="border-b-2 border-gray-700 text-left">
            <th className="py-1.5 pr-2 font-bold">Statement</th>
            <th className="py-1.5 px-2 text-center font-bold w-20">True</th>
            <th className="py-1.5 px-2 text-center font-bold w-20">False</th>
          </tr>
        </thead>
        <tbody>
          {task.items.map((item, idx) => {
            const truth = showSolutions ? solMap.get(item.id) : undefined
            return (
              <tr key={item.id} data-local-exercise={item.id} className="border-b border-gray-200">
                <td className="py-2 pr-3">
                  <span className="font-bold mr-1.5">{idx + 1}.</span>
                  {item.statement}
                </td>
                <td className="py-2 px-2 text-center">
                  <span
                    data-english-answer={showSolutions && truth === true ? 'true' : undefined}
                    className="inline-flex h-6 w-6 items-center justify-center border-2 border-gray-800 rounded-sm font-bold text-sm"
                  >
                    {showSolutions && truth === true ? '✕' : ''}
                  </span>
                </td>
                <td className="py-2 px-2 text-center">
                  <span
                    data-english-answer={showSolutions && truth === false ? 'false' : undefined}
                    className="inline-flex h-6 w-6 items-center justify-center border-2 border-gray-800 rounded-sm font-bold text-sm"
                  >
                    {showSolutions && truth === false ? '✕' : ''}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}


export function EnglishDialogueSection({
  task,
  showSolutions,
}: {
  task: DialogueViewTask
  colorMode: 'color' | 'bw'
  showSolutions: boolean
}) {
  const solMap = new Map((task.solutionItems || []).map(s => [s.id, s.answer]))
  const wordBank = task.dialogueWordBank ?? task.items.find(i => i.wordBank?.length)?.wordBank ?? []

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-gray-900" lang="en-GB">
      {wordBank.length > 0 && (
        <div data-dialogue-word-bank className="rounded-lg border border-gray-400 bg-gray-50 px-3.5 py-2 text-[14px]">
          <span className="font-bold text-gray-800 mr-2">Word Bank:</span>
          <span className="inline-flex flex-wrap gap-2">
            {wordBank.map((w, idx) => (
              <span key={`${w}-${idx}`} className="rounded border border-gray-300 bg-white px-2 py-0.5 font-semibold text-gray-900">
                {w}
              </span>
            ))}
          </span>
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {task.items.map((item, idx) => {
          const answer = showSolutions ? solMap.get(item.id) : undefined
          return (
            <div key={item.id} data-local-exercise={item.id} className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 break-inside-avoid">
              <div className="mb-1.5 text-[13px] font-bold text-gray-700">
                {idx + 1}. {item.situation}
              </div>
              <div className="space-y-1.5">
                {item.lines.map((line, li) => {
                  const right = li % 2 === 1
                  const parts = line.text.split('___')
                  return (
                    <div key={li} className={`flex ${right ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[92%] rounded-2xl border-2 border-gray-700 px-3 py-1.5 ${right ? 'rounded-br-sm bg-gray-50' : 'rounded-bl-sm bg-white'}`}
                      >
                        <span className="mr-1.5 text-[12px] font-bold text-gray-600">{line.speaker}:</span>
                        {parts.length > 1 ? (
                          <>
                            <span>{parts[0]}</span>
                            {showSolutions && answer ? (
                              <span
                                data-english-answer={answer}
                                className="inline-block min-w-[70px] border-b-2 border-gray-900 px-1.5 text-center font-bold text-gray-950 mx-0.5"
                              >
                                {answer}
                              </span>
                            ) : (
                              <span
                                aria-label={`Answer ${idx + 1}`}
                                className="inline-block min-w-[80px] border-b-2 border-gray-700 align-baseline mx-0.5"
                                style={{ height: '1.1em' }}
                              />
                            )}
                            <span>{parts.slice(1).join('___')}</span>
                          </>
                        ) : (
                          <span>{line.text}</span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const LETTERS = ['A', 'B', 'C']

export function EnglishListeningSection({
  task,
  showSolutions,
}: {
  task: Pick<EnglishListeningTask, 'id' | 'type' | 'title' | 'instruction' | 'items' | 'solutionItems'>
  colorMode: 'color' | 'bw'
  showSolutions: boolean
}) {
  const solMap = new Map((task.solutionItems || []).map(s => [s.id, s]))

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-gray-900" lang="en-GB">
      <table className="w-full border-collapse text-[14px]">
        <thead>
          <tr className="border-b-2 border-gray-700 text-left">
            <th className="py-1.5 pr-2 font-bold">Question</th>
            {LETTERS.map(l => (
              <th key={l} className="py-1.5 px-2 text-center font-bold w-28">{l}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {task.items.map((item, idx) => {
            const sol = showSolutions ? solMap.get(item.id) : undefined
            return (
              <tr key={item.id} data-local-exercise={item.id} className="border-b border-gray-200 align-top">
                <td className="py-2 pr-3">
                  <span className="font-bold mr-1.5">{idx + 1}.</span>
                  {item.question}
                </td>
                {item.options.map((opt, oi) => (
                  <td key={oi} className="py-2 px-2 text-center">
                    <span
                      data-english-answer={sol && sol.correctIndex === oi ? LETTERS[oi] : undefined}
                      className="inline-flex h-6 w-6 items-center justify-center border-2 border-gray-800 rounded-sm font-bold text-sm"
                    >
                      {sol && sol.correctIndex === oi ? '✕' : ''}
                    </span>
                    <div className="mt-0.5 text-[13px]">{opt}</div>
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      {showSolutions && (
        <div data-teacher-script className="rounded-lg border-2 border-gray-700 bg-gray-50 px-4 py-3">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-gray-950">Teacher Read-Aloud Script (bitte zweimal langsam vorlesen)</span>
          </div>
          <ClassroomSpeechPlayer
            lang="en-GB"
            title="Hörtext (en-GB)"
            sentences={task.items.map((item, idx) => `${idx + 1}. ${solMap.get(item.id)?.script || ''}`).filter(s => s.trim().length > 3)}
            compact
          />
          <ol className="m-0 list-none space-y-1 pl-0 text-[14px]">
            {task.items.map((item, idx) => (
              <li key={item.id}>
                <span className="font-bold mr-1.5">{idx + 1}.</span>
                {solMap.get(item.id)?.script}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

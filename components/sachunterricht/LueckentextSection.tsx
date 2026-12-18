'use client'
import React from 'react'
import type { LueckentextTask } from '../../lib/curriculum/sachunterricht/hsu'

export function LueckentextSection({
  task,
  showSolutions,
}: {
  task: LueckentextTask
  colorMode: 'color' | 'bw'
  showSolutions: boolean
}) {
  const solutionById = new Map((task.solutionItems || []).map(s => [s.id, s.answer]))
  const wordBank = task.items.find(item => item.wordBank?.length)?.wordBank || []

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-gray-900">
      {wordBank.length > 0 && (
        <div className="rounded-lg border border-gray-400 bg-gray-50 px-3.5 py-2.5 text-[14px]">
          <span className="font-bold text-gray-800 mr-2">Wortspeicher:</span>
          <span className="inline-flex flex-wrap gap-x-2.5 gap-y-1">
            {wordBank.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="inline-block rounded border border-gray-300 bg-white px-2 py-0.5 font-medium text-gray-900"
              >
                {word}
              </span>
            ))}
          </span>
        </div>
      )}

      <ol className="space-y-2.5 pl-0 list-none">
        {task.items.map((item, idx) => {
          const answer = showSolutions ? solutionById.get(item.id) : undefined
          return (
            <li
              key={item.id}
              data-hsu-exercise={item.id}
              className="flex items-baseline gap-2.5 rounded border border-gray-200 bg-white px-3 py-2"
            >
              <span className="font-bold text-gray-700 flex-shrink-0">{idx + 1}.</span>
              <p className="m-0 leading-[34px]">
                <span>{item.before}</span>
                {showSolutions && answer ? (
                  <span
                    data-hsu-answer={answer}
                    className="inline-block min-w-[110px] border-b-2 border-gray-900 px-2 text-center font-bold text-gray-950 mx-1"
                  >
                    {answer}
                  </span>
                ) : (
                  <span
                    aria-label={`Antwortfeld ${idx + 1}`}
                    className="inline-block min-w-[130px] border-b-2 border-gray-700 align-baseline mx-1"
                    style={{ height: '1.1em' }}
                  />
                )}
                <span>{item.after}</span>
              </p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

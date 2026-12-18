import React from 'react'
import type {GeneratedTask} from '../../types/tools'
import type {ZuordnungTask,BeschriftungTask,QuizTask,ZeitstrahlTask,LueckentextTask} from '../../lib/curriculum/sachunterricht/hsu'
import {ZuordnungSection} from './ZuordnungSection'
import {BeschriftungSection} from './BeschriftungSection'
import {QuizZeitstrahlSection} from './QuizZeitstrahlSection'
import {LueckentextSection} from './LueckentextSection'
/** Explicit discriminants from the local typed HSU adapter; no string/object fallback. */
export function renderHsuTask(task:GeneratedTask,colorMode:'color'|'bw',showSolutions:boolean){
 const data={...task,id:String(task.id)},props={colorMode,showSolutions}
 switch(task.type){
  case 'hsu_zuordnung': return <ZuordnungSection task={data as ZuordnungTask} {...props}/>
  case 'hsu_beschriftung': return <BeschriftungSection task={data as BeschriftungTask} {...props}/>
  case 'hsu_quiz': return <QuizZeitstrahlSection task={data as QuizTask} {...props}/>
  case 'hsu_zeitstrahl': return <QuizZeitstrahlSection task={data as ZeitstrahlTask} {...props}/>
  case 'hsu_lueckentext': return <LueckentextSection task={data as LueckentextTask} {...props}/>
  default:return null
 }
}

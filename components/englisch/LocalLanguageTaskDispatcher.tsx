import React from 'react'
import type {GeneratedTask} from '../../types/tools'
import {toLocalRenderableTask} from '../../lib/generators/englisch/localTaskContract'
import {VocabularyMatchingSection} from './VocabularyMatchingSection'
import {EnglishSentencesSection,EnglishReadingSection,EnglishDialogueSection,EnglishListeningSection} from './EnglishSentencesReadingSection'
import {RaetselSection} from '../raetsel/RaetselSection'
export function renderLocalLanguageTask(task:GeneratedTask,colorMode:'color'|'bw',showSolutions:boolean){
 const data=toLocalRenderableTask(task);if(!data)return null
 switch(data.type){case 'english_matching':return <VocabularyMatchingSection task={data} colorMode={colorMode} showSolutions={showSolutions}/>
 case 'english_sentences':return <EnglishSentencesSection task={data} colorMode={colorMode} showSolutions={showSolutions}/>
 case 'english_reading':return <EnglishReadingSection task={data} colorMode={colorMode} showSolutions={showSolutions}/>
 case 'english_dialogue':return <EnglishDialogueSection task={data} colorMode={colorMode} showSolutions={showSolutions}/>
 case 'english_listening':return <EnglishListeningSection task={data} colorMode={colorMode} showSolutions={showSolutions}/>
 case 'raetsel_suchsel':case 'raetsel_kreuzwort':return <RaetselSection task={data} colorMode={colorMode} showSolutions={showSolutions}/>}
}

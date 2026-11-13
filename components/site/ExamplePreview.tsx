'use client'
import {useId,useRef} from 'react'
export function ExamplePreview({src,alt,width=893,height=1263,affordance='Vergrößern ↗'}:{src:string;alt:string;width?:number;height?:number;affordance?:string}) {
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),previous=useRef(''),id=useId()
 function close(){dialog.current?.close()}
 function restore(){document.body.style.overflow=previous.current;trigger.current?.focus({preventScroll:true})}
 return <><button ref={trigger} className="worksheet-capture preview-trigger" type="button" aria-haspopup="dialog" aria-label={'Beispiel vergrößern: '+alt} onClick={()=>{previous.current=document.body.style.overflow;document.body.style.overflow='hidden';dialog.current?.showModal()}}>
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src={src} width={width} height={height} alt={alt}/><span className="preview-affordance">{affordance}</span></button>
 <dialog ref={dialog} className="example-dialog" aria-labelledby={id} onClose={restore} onCancel={close} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}}>
 <div className="dialog-bar"><p id={id}>Originalausgabe · Vorschau</p><button type="button" className="visibility" onClick={close} autoFocus>Schließen ×</button></div>
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src={src} width={width} height={height} alt={alt}/></dialog></>
}

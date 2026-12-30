import {useRef,useState} from 'react'
import './emotes.css'
import clips from './clips.json'

export default function Emotes(){
 const [active,set]=useState(null)
 const [error,fail]=useState(null)
 const current=useRef(null)
 function stop(v){
   if(current.current!==v)return
   current.current=null
   v.pause()
   v.currentTime=0
   set(null)
 }
 function play(v){
   if(current.current)stop(current.current)
   current.current=v
   fail(null)
   set(v)
   v.play().catch(e=>{if(current.current===v && e.name!=='AbortError'){stop(v);fail(v)}})
 }
 return <section id="emotes" className="section" aria-labelledby="em-title">
 <div className="container">
 <span className="eyebrow">FLX Studio / 10 emotes</span>
 <h2 id="em-title" className="section-title">Emotes <em>in motion.</em></h2>
 <p>Open the emote wheel in FLX to wave to friends, celebrate a win or start a dance. Hover or tap a card to preview it.</p>
 <div className="em-grid">{clips.map(([name,url,poster])=>{
 const playing=active?.getAttribute('src')===url
 return <button type="button" key={url} aria-label={name} aria-pressed={playing}
 onPointerEnter={e=>{if(e.pointerType==='mouse')play(e.currentTarget.firstChild)}}
 onPointerLeave={e=>{if(e.pointerType==='mouse')stop(e.currentTarget.firstChild)}}
 onBlur={e=>stop(e.currentTarget.firstChild)}
 onClick={e=>{const v=e.currentTarget.firstChild;playing?stop(v):play(v)}}>
 <video muted playsInline loop preload="none" src={url} poster={poster} aria-hidden="true"/>
 <span>{error?.getAttribute('src')===url?'Retry preview':name}<b aria-hidden="true">{playing?'Ⅱ':'▶'}</b></span>
 </button>
 })}</div></div></section>
}
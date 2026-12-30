import React from 'react';
import './bd.css';
const BD_ROOT='/bd/';
async function getFlerixStatus(){const r=await fetch('/api/flerix');if(!r.ok)throw Error();return r.json()}
const bdItems=[
 ['Bangladesh Flag Cape','Back',4],['Shaheed Minar Cape','Back',4],['Victory Wings','Wings',2],['Shapla Crown','Hats',0],['Bengal Tiger','Pets',5],['Bangladesh Pennant','Props',6]
];
function BangladeshCollection({category='all',query=''}){
 const h=React.createElement,[selected,select]=React.useState(null),ref=React.useRef(null);
 const cards=bdItems.map(([name,slot,k],i)=>{
 if(!['all','owned',k].includes(category)||!(name+' '+slot+' Bangladesh Collection').toLowerCase().includes(query.trim().toLowerCase()))return null;
 return h('button',{type:'button',className:'bd-product',key:name,onClick:()=>{select(i);ref.current.showModal()}},
 h('img',{src:BD_ROOT+(i+1)+'.webp',loading:'lazy',alt:name+' on a player skin',width:1550,height:960}),
 h('span',null,h('strong',null,name),h('small',null,slot),h('b',null,'Free')))
 }).filter(Boolean);
 if(!cards.length)return null;
 return h('section',{id:'cosmetics',className:'bd-store','aria-label':'Bangladesh Collection'},
 h('div',{className:'bd-heading'},h('i',{'aria-hidden':true}),h('h2',null,'Bangladesh Collection')),
 h('p',null,'Included with FLX 1.7.5 and later. Press Right Shift in game and open Cosmetics. Both capes are under Back.'),
 h('div',{className:'bd-products'},...cards),
 h('dialog',{ref,className:'bd-lightbox','aria-label':'Cosmetic preview',onClick:e=>{if(e.target===ref.current)ref.current.close()},onClose:()=>select(null)},
 selected!==null&&h('div',null,h('img',{src:BD_ROOT+(selected+1)+'.webp',alt:bdItems[selected][0]}),h('p',null,bdItems[selected][0]+' · Free · Cosmetics → '+bdItems[selected][1]),h('button',{type:'button','aria-label':'Close preview',onClick:()=>ref.current.close()},'×'))))
}
function FlerixServer({join,disabled}){
 const h=React.createElement,[status,set]=React.useState({state:'Checking'}),[copied,copy]=React.useState(false);
 React.useEffect(()=>{
 let dead=false,busy=false;
 async function refresh(){if(dead||busy||document.hidden)return;busy=true;
 try{const data=await getFlerixStatus();if(!dead)set(data)}catch{if(!dead)set({state:'Unavailable'})}finally{busy=false}}
 refresh();let t=setInterval(refresh,45000);document.addEventListener('visibilitychange',refresh);
 return ()=>{dead=true;clearInterval(t);document.removeEventListener('visibilitychange',refresh)}
 },[]);
 const action=async()=>{if(join)return join();try{await navigator.clipboard.writeText('as.flerix.cc');copy(true);setTimeout(()=>copy(false),2000)}catch{window.prompt('Copy server address','as.flerix.cc')}};
 return h('section',{className:'bd-live','aria-label':'Flerix PvP server'},h('img',{src:status.logo||BD_ROOT+'icon.png',alt:'Flerix PvP',onError:e=>{e.currentTarget.src=BD_ROOT+'icon.png'}}),
 h('div',null,h('strong',null,'Flerix PvP'),h('span',{'data-state':status.state},status.state+(status.online!=null?' · '+status.online+(status.max!=null?' / '+status.max:'')+' players':'')),
 h('code',null,'as.flerix.cc'),status.motd&&h('p',{title:status.motd},status.motd)),
 h('button',{type:'button',disabled,onClick:action},join?'Join server':copied?'Copied':'Copy IP'))
}

export {BangladeshCollection,FlerixServer};
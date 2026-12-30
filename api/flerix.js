import net from 'node:net';
import dns from 'node:dns';
const FLX_HOST='as.flerix.cc';
function flatMotd(v,depth=0){
 if(depth>10||v==null)return '';
 if(Array.isArray(v))return v.map(x=>flatMotd(x,depth+1)).join('').slice(0,512);
 if(typeof v==='object')return flatMotd(v.text??v.translate,depth+1)+flatMotd(v.extra,depth+1);
 return String(v).replace(/[§&][a-z0-9]/gi,'').slice(0,512)
}
function readStatus(b){
 let p=0;
 function vi(){let n=0;for(let i=0;i<5;i++){if(p>=b.length)return null;let x=b[p++];n+=(x&127)*2**(7*i);if(x<128)return n}throw Error('frame')}
 const len=vi();if(len==null)return;if(len>170000)throw Error('size');if(p+len>b.length)return;
 const end=p+len;if(vi()!==0)throw Error('type');const bytes=vi();if(bytes==null||p+bytes!==end)throw Error('length');
 const a=JSON.parse(b.toString('utf8',p,end));
 const count=x=>Number.isSafeInteger(x)&&x>=0?x:null;
 const logo=typeof a.favicon==='string'&&a.favicon.length<92000&&/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(a.favicon)?a.favicon:null;
 return {state:'Online',online:count(a.players?.online),max:count(a.players?.max),motd:flatMotd(a.description).trim().slice(0,240),logo}
}
let flxCache,flxExpiry=0;
function flxStatus(){
 if(Date.now()<flxExpiry)return flxCache;
 flxExpiry=Date.now()+20000;
 flxCache=new Promise(resolve=>{
 let socket,done=false;
 function finish(result){if(done)return;done=true;clearTimeout(timer);socket?.destroy();resolve(result)}
 const timer=setTimeout(()=>finish({state:'Unavailable'}),4800);
 const connect=record=>{
 if(done)return;
 let data=Buffer.alloc(0);
 socket=net.connect({host:record?.name||FLX_HOST,port:record?.port||25565});
 socket.on('error',e=>finish({state:e.code==='ECONNREFUSED'?'Offline':'Unavailable'}));
 socket.on('close',()=>finish({state:'Unavailable'}));
 socket.on('connect',()=>{
 const h=Buffer.from(FLX_HOST);
 socket.write(Buffer.concat([Buffer.from([h.length+7,0,0x86,0x06,h.length]),h,Buffer.from([99,221,1,1,0])]))
 });
 socket.on('data',b=>{try{if(data.length+b.length>180000)throw Error();data=Buffer.concat([data,b]);let x=readStatus(data);if(x)finish(x)}catch{finish({state:'Unavailable'})}})
 };
 dns.resolveSrv('_minecraft._tcp.'+FLX_HOST,(err,records)=>{try{connect(records?.sort((a,b)=>a.priority-b.priority)[0])}catch{finish({state:'Unavailable'})}})
 });return flxCache
}

export default async function handler(req,res){res.setHeader('Cache-Control','public,s-maxage=25,stale-while-revalidate=10');res.status(200).json(await flxStatus())}

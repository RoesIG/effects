'use strict';
const LAB=(()=>{
 const names={palabra:'Palabra oculta',estructura:'Estructura',trama:'Trama',lenguaje:'Lenguaje perdido',orientacion:'Orientación',santuario:'Santuario','caja-negra':'Caja negra','camara-oculta':'Cámara oculta','senal-perdida':'Señal perdida',cartografia:'Cartografía',ecos:'Ecos del pasado',arquitecto:'El arquitecto'};
 const fixed=Object.keys(names).slice(0,3),complex=Object.keys(names).slice(3),supported=['palabra','estructura','trama','lenguaje','santuario','caja-negra','senal-perdida'];
 const start='2026-12-01',end='2027-02-28',close='2027-03-01',ms=86400000,iso=t=>new Date(t).toISOString().slice(0,10),now=()=>iso(Date.now()),date=i=>iso(Date.parse(start)+ms*i),index=d=>Math.round((Date.parse(d)-Date.parse(start))/ms),inSeason=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d>=start&&d<=end&&Number.isFinite(Date.parse(d))&&date(index(d))===d;
 const isPlus=d=>new Date(d+'T00:00:00Z').getUTCDay()===4;
 // Reproducible balanced rotation: every three days each complex appears once.
 function schedule(seed){let x=seed,rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};let a=[];for(let b=0;b<30;b++){let pool=complex.slice();for(let j=8;j>0;j--){let k=Math.floor(rand()*(j+1));[pool[j],pool[k]]=[pool[k],pool[j]]}for(let j=0;j<3;j++)a.push(fixed.concat(pool.slice(j*3,j*3+3)))}return a}
 let rotation;for(let s=1;s<100000;s++){let a=schedule(s),c=Object.fromEntries(complex.map(g=>[g,0]));a.forEach((games,i)=>{if(isPlus(date(i)))games.slice(3).forEach(g=>c[g]++)});if(Object.values(c).every(n=>n===4||n===5)){rotation=a;break}}if(!rotation)throw Error('Rotación no disponible');
 // First-day pilot: only adapters with real content. Change just the first three days,
 // retaining 30 appearances per complex and 4–5 Thursdays per complex.
 const pilotCounts=Object.fromEntries(complex.map(g=>[g,rotation.filter((a,i)=>isPlus(date(i))&&a.includes(g)).length]));
 const pilotBad=rotation[0].slice(3).filter(g=>!supported.includes(g));
 if(pilotBad.length){
   const next=rotation[1].slice(3).find(g=>supported.includes(g));
   const third=rotation[2].slice(3).find(g=>supported.includes(g)&&pilotCounts[g]===5);
   const toThird=pilotBad.find(g=>pilotCounts[g]===4);
   const toNext=pilotBad.find(g=>g!==toThird);
   if(pilotBad.length!==2||!next||!third||!toThird||!toNext)throw Error('No se pudo equilibrar la jornada piloto.');
   const swap=(i,a,j,b)=>{let x=rotation[i].indexOf(a),y=rotation[j].indexOf(b);[rotation[i][x],rotation[j][y]]=[rotation[j][y],rotation[i][x]]};
   swap(0,toNext,1,next);swap(0,toThird,2,third);
 }
 const days=Array.from({length:90},(_,i)=>({date:date(i),games:rotation[i],plus:isPlus(date(i))}));
 const day=d=>inSeason(d)?days[index(d)]:null,closed=()=>now()>=close,available=d=>inSeason(d)&&d<=now()&&!closed(),key=(d,g,p=false)=>`${d}/${g}/${p?'plus':'normal'}`;
 const storageKey='fx.lab.season01.v1',read=()=>{try{return JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{return{}}},terminal=s=>['win','loss','partial'].includes(s),get=(d,g,p=false)=>read()[key(d,g,p)]||null;
 function save(d,g,p,value){if(!available(d)||!day(d)?.games.includes(g)||p&&(!isPlus(d)||!terminal(get(d,g)?.result)))return false;let all=read(),k=key(d,g,p);if(terminal(all[k]?.result))return false;all[k]={...all[k],...value,updated:Date.now()};localStorage.setItem(storageKey,JSON.stringify(all));return true}
 function validKey(k){let [d,g,p]=k.split('/');return day(d)?.games.includes(g)&&['normal','plus'].includes(p)&&(p==='normal'||isPlus(d))}
 function restore(data){if(closed()||!data||typeof data!=='object'||Array.isArray(data))throw Error('Archivo incompatible o temporada cerrada.');let all=read();for(let [k,v] of Object.entries(data)){if(!validKey(k)||!v||typeof v!=='object'||!['playing','win','loss','partial'].includes(v.result)||k.split('/')[0]>now()||typeof v.puzzleId!=='string')throw Error('Registro incompatible.');}for(let [k,v] of Object.entries(data)){if(terminal(all[k]?.result))continue;all[k]=v}localStorage.setItem(storageKey,JSON.stringify(all))}
 let bankPromise;function bank(){return bankPromise??=fetch('temporadas/01/manifest.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('No se pudo leer el manifiesto');return r.json()}).then(m=>{if(m.version!==1||m.season!=='01'||typeof m.assignments!=='object')throw Error('Manifiesto incompatible');return m}).catch(e=>({version:1,season:'01',assignments:{},error:e.message}))}
 function entry(m,d,g,p=false){let a=m.assignments[key(d,g,p)];return a&&typeof a.id==='string'&&/^[a-z0-9-]+$/.test(a.id)&&typeof a.file==='string'&&/^[a-z0-9-]+\.json$/.test(a.file)?a:null}
 async function puzzle(m,d,g,p=false){let a=entry(m,d,g,p);if(!a)throw Error('El acertijo oficial todavía no está disponible.');let res=await fetch('temporadas/01/'+a.file,{cache:'no-cache'});if(!res.ok)throw Error('Archivo de acertijos no disponible.');let list=await res.json();let matches=Array.isArray(list)?list.filter(x=>x.id===a.id):[];if(matches.length!==1)throw Error('ID oficial ausente o duplicado.');let x=matches[0];if(x.juego!==g||(x.variante==='plus')!==p)throw Error('El acertijo no corresponde a la jornada.');return x}
 function dayOutcome(d){let x=day(d);if(!x)return null;let results=x.games.flatMap(g=>x.plus?[get(d,g)?.result,get(d,g,true)?.result]:[get(d,g)?.result]);return results.every(terminal)?(results.every(v=>v==='win')?'win':'loss'):null}
 function ready(a,g){return !!a&&(supported.includes(g)||['orientacion','arquitecto','ecos','cartografia','camara-oculta'].includes(g));}
 return {ready,dayOutcome,names,fixed,complex,supported,start,end,close,now,date,index,day,days,isPlus,closed,available,key,read,get,save,terminal,restore,bank,entry,puzzle,storageKey};
})();
if(typeof module!=='undefined')module.exports=LAB;

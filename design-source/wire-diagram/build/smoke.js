// Smoke test: run the viewer script against data.json with a permissive fake DOM and report any exception.
const fs=require('fs');const dir=process.argv[2];
const html=fs.readFileSync(dir+'/index.html','utf8');const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const data=JSON.parse(fs.readFileSync(dir+'/data.json','utf8'));
let made=0;const texts=[];
function node(tag){const kids=[];const t=function(){};const base={tagName:tag,children:kids,style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},
  append(...a){kids.push(...a)},appendChild(a){kids.push(a);return a},prepend(...a){kids.unshift(...a)},setAttribute(){},getAttribute(){return null},addEventListener(){},removeEventListener(){},
  querySelector(){return node('q')},querySelectorAll(){return []},getBoundingClientRect(){return {left:0,top:0,width:100,height:20,right:100,bottom:20}},scrollIntoView(){},focus(){},remove(){},replaceChildren(){kids.length=0},
  offsetLeft:0,offsetTop:0,offsetWidth:100,offsetHeight:20,scrollWidth:100,scrollHeight:100,clientWidth:100,clientHeight:100,value:'',_html:'',_text:''};
  return new Proxy(base,{get(o,k){if(k==='innerHTML')return o._html;if(k==='textContent')return o._text;if(k in o)return o[k];return undefined},
    set(o,k,v){if(k==='innerHTML'){o._html=v;kids.length=0}else if(k==='textContent'){o._text=v;texts.push(String(v))}else o[k]=v;return true}})}
const byId={};
global.document={createElement(t){made++;return node(t)},createElementNS(n,t){made++;return node(t)},querySelector(s){return byId[s]||(byId[s]=node(s))},querySelectorAll(){return []},addEventListener(){},body:node('body'),documentElement:node('html'),getElementById(s){return byId['#'+s]||(byId['#'+s]=node(s))}};
global.window=global;global.addEventListener=()=>{};global.location={hash:'',search:''};global.history={replaceState(){}};global.requestAnimationFrame=f=>f();global.innerWidth=1400;global.innerHeight=900;
global.matchMedia=()=>({matches:false,addEventListener(){}});global.localStorage={getItem(){return null},setItem(){}};global.ResizeObserver=class{observe(){}};
global.fetch=()=>Promise.resolve({json:()=>Promise.resolve(data)});
process.on('unhandledRejection',e=>{console.log('FAIL',e&&e.stack||e);process.exit(1)});
try{(0,eval)(js)}catch(e){console.log('FAIL',e.stack);process.exit(1)}
setTimeout(()=>{const c=byId['#counts'];console.log('elements made',made);console.log('counts:',c?c.innerHTML.replace(/<[^>]+>/g,' ').replace(/\s+/g,' '):'none');console.log('stamp:',byId['#stamp']&&byId['#stamp'].textContent);console.log('lanes failed:',/did not load/.test((byId['#lanes']||{}).innerHTML||''));},200);

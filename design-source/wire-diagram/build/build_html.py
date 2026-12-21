"""Builds ../index.html for the wire diagram from base-index.html (the page as it was on 2026-12-06).
Run build_data.py first, then: python3 design-source/wire-diagram/build/build_html.py
Do not edit index.html by hand: change this script and run it again.
"""
import json, os, collections
HERE=os.path.dirname(os.path.abspath(__file__))
h=open(os.path.join(HERE,'base-index.html'),encoding='utf-8').read()
DATA=json.load(open(os.path.join(HERE,'..','data.json'),encoding='utf-8'))
META=DATA[0]; DAY=META['new_day']; RW=META.get('rework'); UP=META.get('update'); AR=META.get('archive')
TICKETS=[x for x in DATA if x['type']=='ticket']
NT=len(TICKETS); CNT=collections.Counter(t['status'] for t in TICKETS)
NUMS=sorted(int(t['id'][4:]) for t in TICKETS)
def rep(a,b,count=1):
    global h
    assert h.count(a)==count,(a[:80],h.count(a)); h=h.replace(a,b)
css='''
.t.g.ts-built,.t.g.ts-process_done{background:var(--addbg);color:var(--add);border-color:var(--add)}
.t.g.ts-partly{background:var(--tickbg);color:var(--tick);border-color:var(--tick)}
.t.g.ts-branch{background:var(--newbg);color:var(--new);border-color:var(--new)}
.t.g.ts-not_started,.t.g.ts-process_open,.t.g.ts-merged_into_other{background:var(--sheet);color:var(--soft);border-color:var(--soft);border-style:dashed}
.t.cs{font-family:inherit;font-size:10.5px;font-weight:600}
.t.cs-built{color:var(--add);border-color:var(--add);background:var(--addbg)}
.t.cs-partly{color:var(--tick);border-color:var(--tick);background:var(--tickbg)}
.t.cs-branch{color:var(--new);border-color:var(--new);background:var(--newbg)}
.t.cs-not_started{color:var(--soft);border-color:var(--soft);border-style:dashed}
.t.nd{font-family:inherit;font-size:10.5px;color:var(--ink);border-color:var(--line);background:var(--paper)}
.t.nw{font-family:inherit;font-size:10.5px;font-weight:700;color:#fff;background:var(--new);border-color:var(--new)}
/* Hidden by the slim switch (GYM-314). It must not read like Removed: no line through the name, the
   wording and the arrow stay, and the board and its features are faded with a solid grey tag. */
.ctl.st-hidden{border-style:dashed;border-color:var(--soft);opacity:.68}
.ctl.st-hidden .nm{color:var(--soft)}
.ctl.st-hidden.open{opacity:1}
.t.hid{font-family:inherit;font-size:10.5px;font-weight:700;color:var(--sheet);background:var(--soft);border-color:var(--soft)}
.scr.hid{border-style:dashed;opacity:.74}
.scr.hid:hover,.scr.hid.sel{opacity:1}
.scr.hid > header .num{border-style:dashed}
.scr.hid > header h3{color:var(--soft)}
.hidwhy{font-size:11.5px;color:var(--soft);padding:0 12px 6px}
.arch{background:var(--sheet);border-bottom:1px solid var(--line);padding:6px 16px;font-size:13px}
.arch a{color:var(--new)}
.scr.be{border-style:dashed;width:340px}
.scr.be .num{border-style:dashed}
.key{display:flex;gap:10px;flex-wrap:wrap;margin-top:4px}
.key span{display:inline-flex;gap:4px;align-items:center}
.side .bd li.cb.on::before{background:var(--add);border-color:var(--add)}
.side .bd li.cb.on::after{content:"";position:absolute;left:5px;top:5px;width:4px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.stbox{border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin:8px 0 12px;background:var(--paper)}
.stbox p{margin:3px 0!important}
.stbox .big{font-weight:700}
.tl b{font-family:inherit;font-size:10.5px;flex:none;margin-left:auto}
.note summary{cursor:pointer}
.note[open] summary{margin-bottom:4px}
/* Narrow or short screens (a phone): the page itself scrolls, the top is kept short, and the diagram gets a full screen of height. */
@media (max-width:700px),(max-height:560px){
html,body{height:auto}
body{display:block}
.top{padding:8px 10px;gap:6px 12px}
.top h1{font-size:15px}
.top h1 small{display:block;margin:2px 0 0;font-size:11.5px}
.counts{gap:4px 10px;font-size:12px}
.tools{margin-left:0;width:100%;flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}
#filters{display:flex;gap:6px;flex:none}
.f{white-space:nowrap;flex:none}
#q{flex:none;width:170px}
.note{padding:6px 10px}
.work{display:block}
.board{height:100vh;height:100dvh}
}
</style>
<div class="work">'''
rep('</style>\n<div class="work">',css)
rep('<div class="note">Every feature carries its ticket. <b>Orange</b> tags are tickets in the repo; GYM-101 to GYM-198 are the tickets made from your answers on 2026-12-05. Click any tag to read the ticket. Click a feature to see what it does. Click a screen name to see where it leads.</div>',
 '<details class="note" id="note" open><summary><b>Updated '+DAY+' for your review.</b> About this diagram and its colours</summary><div>'+('<b>Up to date for '+UP['ticket']+':</b> the app flow you set out on '+RW['day']+' ('+RW['new_tickets']+') is built and merged, and so are '+UP['new_tickets']+'. The app is called Lift On Record (GYM-324); it was MusclePicker for one day (GYM-313), so older cards and tickets still say that name. '+UP['ticket']+' also marks what <b>GYM-314</b> took off the live app: '+str(UP['hidden_areas'])+' areas are faded and tagged <span class="t hid">Hidden</span>. Hidden is not Removed. Nothing was deleted, every hidden screen is still in the code behind one switch, its tickets stay open, and the <b>Hidden by GYM-314</b> filter shows them all. What the 2026-12-14 flow genuinely took off a screen is still struck through and tagged Removed, under the <b>Removed</b> filter. '+RW['not_on_diagram']+' are not on the diagram yet. ' if (RW and UP) else '')+'Every one of the '+str(NT)+' tickets here (GYM-'+('%02d'%NUMS[0])+' to GYM-'+str(NUMS[-1])+') is on the diagram: on a screen, in the <b>Back end</b> lane, in <b>Future and decisions</b>, or in the <b>Process and tools</b> lane at the bottom. Ideas and decisions that have no GYM ticket show their GitHub issue number in the name. Ticket tags are coloured by what a check of the code on main found: <span class="t g ts-built">green</span> built on main (still needs your own check), <span class="t g ts-partly">orange</span> partly built, <span class="t g ts-branch">blue</span> only on an unmerged branch, <span class="t g ts-not_started">grey dashed</span> not started. Today: '+str(CNT['built']+CNT['process_done'])+' built, '+str(CNT['partly'])+' partly, '+str(CNT['branch'])+' on a branch, '+str(CNT['not_started'])+' not started. <span class="t nw">New</span> marks what was added or changed on the diagram on '+DAY+'; the <b>Changed today</b> filter shows only those. Nothing is marked done: you verify each one. Click a tag to read the ticket and what was found.</div></details>')
rep("const LANES=[['Getting in',['Main','AdVideo','Paywall']],['Training',['Home','Group','Picker','Player','Stats']]",
    "const LANES=[['Getting in',['Main','AdVideo','Paywall']],['Training',['Home','History','MuscleGroup','Group','Picker','SavedDetail','SavedEdit','Player','Stats']]")
rep("['Menu','Profile']];","['Menu','Profile'],['Group','SavedDetail'],['SavedDetail','SavedEdit'],['Home','History'],['History','Player'],['MuscleGroup','Group']];")
rep("text:'text',sheet:'sheet'};","text:'text',sheet:'sheet',part:'part',message:'msg',notice:'note'};")
rep("const FILTERS=[['all','All'],['missing','No ticket'],['partly','Ticket needs more'],['draft','Changed by your answers'],['to_add','To add'],['to_remove','Removed'],['later','Later'],['pro','Pro only']];",
"""const FILTERS=[['all','All'],['built','Built, check it'],['partly','Partly built'],['branch','On a branch'],['not_started','Not started'],['today','Changed today'],['hidden','Hidden by GYM-314'],['to_remove','Removed'],['new','New since Dec 6'],['noissue','No GitHub issue'],['cost','Adds running cost'],['core','Core: ideas and tracking'],['to_add','Not on the mockup yet'],['pro','Pro only'],['missing','No ticket']];
let NEWDAY=null;
const TS={built:'Built on main, needs your check',partly:'Partly built',branch:'Built only on an unmerged branch',not_started:'Not started',process_done:'Done (process, not a feature)',process_open:'Open (process, not a feature)',merged_into_other:'Folded into another ticket'};
const CS={built:'Built, check it',partly:'Partly built',branch:'On a branch',not_started:'Not started'};
const NEEDS={'needs payments':4,'needs the service and sign-in':3,'needs the service':2,'needs sign-in':1,'works on the phone alone':0};
const COST={none:'No running cost',small:'Small running cost','adds cost':'Adds running cost'};
function agg(c){const st=(c.tickets||[]).map(t=>T[t]&&T[t].status).filter(Boolean).map(s=>s==='process_done'?'built':s==='process_open'||s==='merged_into_other'?'not_started':s);if(!st.length)return null;
  if(st.every(s=>s==='built'))return 'built';if(st.every(s=>s==='not_started'))return 'not_started';if(st.some(s=>s==='built'||s==='partly'))return 'partly';if(st.some(s=>s==='branch'))return 'branch';return 'not_started'}
function tk(c){return (c.tickets||[]).map(t=>T[t]).filter(Boolean)}
function needOf(c){let best=null,v=-1;for(const t of tk(c)){const n=NEEDS[t.needs];if(n!=null&&n>v){v=n;best=t.needs}}return best}""")
rep("function match(c){if(filter==='all')return true;if(filter==='missing')return c.status==='missing';if(filter==='partly')return c.status==='partly';if(filter==='draft')return (c.answers||[]).length>0;if(filter==='pro')return c.plan==='pro';return c.state===filter}",
"""function match(c){const a=agg(c),t=tk(c);switch(filter){case 'all':return true;case 'missing':return !(c.tickets||[]).length;case 'built':case 'partly':case 'branch':case 'not_started':return a===filter;
  case 'today':return c.added===NEWDAY;case 'new':return !!c.added||t.some(x=>x.new);case 'noissue':return t.some(x=>!x.issue);case 'cost':return t.some(x=>x.running_cost==='adds cost');case 'core':return t.some(x=>x.core);case 'pro':return c.plan==='pro';default:return c.state===filter}}""")
rep("let n=0,counts={missing:0,partly:0,draft:0,to_add:0,to_remove:0,later:0,pro:0};","let n=0,counts={};for(const [k] of FILTERS)counts[k]=0;")
rep("const card=el('article','scr');","const card=el('article','scr'+(/^(BE|PR)-/.test(b)?' be':'')+(d.hidden?' hid':''));")
rep("hd.append(el('span','num',d.number),el('h3',null,d.title),el('span','cnt',total+' features'));",
    "hd.append(el('span','num',d.number),el('h3',null,d.title),el('span','cnt',total+' features'));if(d.hidden)hd.append(el('span','t hid','Hidden by '+d.hidden.tickets.join(', ')));")
rep("card.append(hd,el('div','purpose',d.purpose));",
    "card.append(hd,el('div','purpose',d.purpose));if(d.hidden)card.append(el('div','hidwhy','Hidden on '+d.hidden.day+': '+d.hidden.title+'. '+d.hidden.why+' Nothing was deleted: the screen is still in the code, behind one switch, and its tickets stay open.'));")
rep("if(c.status==='missing')counts.missing++;if(c.status==='partly')counts.partly++;if((c.answers||[]).length)counts.draft++;if(STATE[c.state])counts[c.state]++;if(c.plan==='pro')counts.pro++;",
    "{const keep=filter;for(const [k] of FILTERS){if(k==='all')continue;filter=k;if(match(c))counts[k]++}filter=keep}")
rep("for(const t of c.tickets||[]){const x=el('button','t g',t);x.onclick=()=>ticket(t);tags.append(x);(USES[t]=USES[t]||[]).push(c)}",
"""for(const t of c.tickets||[]){const x=el('button','t g ts-'+(T[t]?T[t].status:'none'),t);x.title=T[t]?TS[T[t].status]:'Missing ticket';x.onclick=()=>ticket(t);tags.append(x);(USES[t]=USES[t]||[]).push(c)}
          if(c.added&&c.added===NEWDAY)tags.append(el('span','t nw','New'));
          if(c.state==='hidden')tags.append(el('span','t hid','Hidden by GYM-314, still in the code'));
          {const a=agg(c);if(a&&c.kind!=='part')tags.append(el('span','t cs cs-'+a,CS[a]))}
          {const nd=needOf(c);if(nd&&nd!=='works on the phone alone')tags.append(el('span','t nd',nd[0].toUpperCase()+nd.slice(1)))}
          for(const u of c.uses||[]){if(!S[u])continue;const g=el('button','t go','used by '+S[u].number+' '+S[u].title);g.onclick=()=>jump(u);tags.append(g)}""")
rep("if(c.status==='missing')tags.append(el('span','t none','No ticket'));","if(!(c.tickets||[]).length)tags.append(el('span','t none','No ticket'));")
rep("""$('#counts').innerHTML='<span><b>'+Object.keys(S).length+'</b> screens</span><span><b>'+n+'</b> features</span><span><b>'+(n-counts.missing)+'</b> with a ticket</span><span><b>'+counts.missing+'</b> with no ticket</span><span><b>'+Object.keys(T).length+'</b> tickets in the repo</span>';""",
"""{const tv=Object.values(T),cnt=s=>tv.filter(t=>t.status===s).length;$('#counts').innerHTML='<span><b>'+Object.keys(S).filter(b=>!/^(BE|PR)-/.test(b)).length+'</b> screens</span><span><b>'+n+'</b> features</span><span><b>'+counts.missing+'</b> with no ticket</span><span><b>'+tv.length+'</b> tickets</span><span><b>'+(cnt('built')+cnt('process_done'))+'</b> built</span><span><b>'+cnt('partly')+'</b> partly</span><span><b>'+cnt('branch')+'</b> on a branch</span><span><b>'+(cnt('not_started')+cnt('process_open'))+'</b> not started or open</span><span><b>'+tv.filter(t=>!t.issue).length+'</b> with no GitHub issue</span>'}""")
rep("const hay=(c.label+' '+c.does+' '+(c.tickets||[]).join(' ')+' '+(c.answers||[]).join(' ')).toLowerCase();",
    "const hay=(c.label+' '+c.does+' '+(c.tickets||[]).join(' ')+' '+(c.answers||[]).join(' ')+' '+tk(c).map(t=>t.title).join(' ')).toLowerCase();")
rep("if((m=line.match(/^\\s*- \\[( |x)\\] (.*)/))){if(!ul){out+='<ul>';ul=true}out+='<li class=\"cb\">'+inl(m[2])+'</li>';continue}",
    "if((m=line.match(/^\\s*- \\[( |x)\\] (.*)/))){if(!ul){out+='<ul>';ul=true}out+='<li class=\"cb'+(m[1]==='x'?' on':'')+'\">'+inl(m[2])+'</li>';continue}")
rep("""  show(id,t.title,false,'<p><a href="'+REPO+'/issues?q=is%3Aissue+%22'+id+'%22" target="_blank" rel="noopener">Open '+id+' on GitHub</a></p><h5 id="uh"></h5><div id="ub"></div>'+md(t.body));""",
"""  const gh=t.issue?'<a href="'+REPO+'/issues/'+t.issue+'" target="_blank" rel="noopener">GitHub issue #'+t.issue+'</a> ('+t.issue_state+(t.sub_issues?', plus '+t.sub_issues+' sub-task issues':'')+')':'<b>No GitHub issue yet.</b>'+(t.text_only_on_branch?' The ticket text is only on the branch '+esc(t.text_only_on_branch)+'.':' The ticket text is on main.');
  const sbox='<div class="stbox"><p class="big"><span class="t g ts-'+t.status+'">'+esc(TS[t.status]||t.status)+'</span></p>'+(t.parts?'<p>'+esc(t.parts)+'</p>':'')+'<p>'+esc(t.evidence||'')+'</p>'+(t.rework_note?'<p><b>Changed by the new app flow of '+esc(NEWDAY||'')+':</b> '+esc(t.rework_note)+'</p>':'')+(t.branch?'<p>Branch: <code>'+esc(t.branch)+'</code></p>':'')+(t.switched_on===false?'<p>Not switched on yet: it only works with the server switch on, or behind a build flag that is off.</p>':'')+(t.needs&&t.needs!=='none'?'<p>Back end: '+esc(t.needs)+'</p>':'')+'<p>'+esc(COST[t.running_cost]||'')+(t.cost_note?': '+esc(t.cost_note):'')+'</p>'+(t.core?'<p>Core: serves browsing exercises for ideas or tracking workouts.</p>':'')+'<p>'+gh+'</p></div>';
  show(id,t.title,false,sbox+'<h5 id="uh"></h5><div id="ub"></div>'+md(t.body));""")
rep("""function allTickets(){show('All tickets','Every ticket, and whether it is on the diagram',false,'<p>Tickets with no screen are foundation, data, testing or back end work, so they have no button to sit on.</p><h5>On the diagram</h5><div id="ta"></div><h5>Not tied to a screen</h5><div id="tb"></div><h5>Drafted from your answers</h5><div id="tc"></div>');
  const ids=Object.keys(T).sort((a,b)=>+a.slice(4)-+b.slice(4));for(const id of ids){const n=(USES[id]||[]).length;const b=el('button','tl');b.append(el('i',null,id),el('span',null,T[id].title));if(n){const e=el('em',null,n+'x');b.append(e)}b.onclick=()=>ticket(id);$(n?'#ta':'#tb').append(b)}""",
"""function allTickets(){const groups=[['built','Built on main, needs your check'],['process_done','Process tickets done'],['partly','Partly built'],['branch','Built only on an unmerged branch'],['not_started','Not started'],['process_open','Process tickets still open'],['merged_into_other','Folded into another ticket']];
  show('All tickets','Every ticket, grouped by what the check found',false,'<p>Green means the work is on main. It is not marked done: each one still needs your own check. A mark after the title means it has no GitHub issue yet.</p>'+groups.map(([k,l])=>'<h5>'+l+' (<span id="n-'+k+'"></span>)</h5><div id="g-'+k+'"></div>').join('')+'<h5>Drafted from your answers</h5><div id="tc"></div>');
  const ids=Object.keys(T).sort((a,b)=>+a.slice(4)-+b.slice(4));const nn={};for(const id of ids){const t=T[id];const n=(USES[id]||[]).length;const b=el('button','tl');const i=el('i',null,id);b.append(i,el('span',null,t.title));if(!t.issue)b.append(el('b',null,'no issue'));if(n){const e=el('em',null,n+'x');b.append(e)}b.onclick=()=>ticket(id);const g=$('#g-'+t.status);if(g){g.append(b);nn[t.status]=(nn[t.status]||0)+1}}
  for(const [k] of groups)$('#n-'+k).textContent=nn[k]||0;""")
rep("fetch('data.json').then(r=>r.json()).then(rows=>{for(const r of rows){if(r.type==='screen')S[r.board]=r;else if(r.type==='ticket')T[r.id]=r;else if(r.type==='draft')for(const q of r.keys)D[q]=r;else if(r.type==='meta')$('#stamp').textContent=r.stamp}build()})",
    "fetch('data.json').then(r=>r.json()).then(rows=>{for(const r of rows){if(r.type==='screen')S[r.board]=r;else if(r.type==='ticket')T[r.id]=r;else if(r.type==='draft')for(const q of r.keys)D[q]=r;else if(r.type==='meta'){$('#stamp').textContent=r.stamp;NEWDAY=r.new_day||null}}{const be=Object.keys(S).filter(b=>b.startsWith('BE-'));LANES.push(['Back end: what the screens need (1 of 2)',be.slice(0,7)],['Back end (2 of 2)',be.slice(7)])}LANES.push(['Future and decisions',Object.keys(S).filter(b=>b.startsWith('FU-'))],['Process and tools: tickets that are not a feature',Object.keys(S).filter(b=>b.startsWith('PR-'))]);if(matchMedia('(max-width:700px),(max-height:950px)').matches){const nt=$('#note');if(nt)nt.open=false}build()})")
rep("const STATE={to_add:'To add to the mockup',to_remove:'Removed',later:'Later, not first build'};","const STATE={to_add:'To add to the mockup',to_remove:'Removed',later:'Later, don\\'t build yet',now:'Now',needs_ok:'Planned, needs your approval',decided:'Decided',approved:'Approved, planned',built:'Built on main, needs your check',talk:'Waiting for your answer',old:'Old issue'};")
rep(".ctl.st-to_add{border-style:dashed;border-color:var(--add)}",".ctl.st-to_add{border-style:dashed;border-color:var(--add)}.ctl.st-now .t.st{color:#0A0A0A;background:#FF7A1A;border-color:#FF7A1A;font-weight:700}.ctl.st-built .t.st{color:var(--add);border-color:var(--add);background:var(--addbg)}")
rep('<title>gymbro wire diagram</title>','<title>Lift On Record wire diagram</title><meta name="claude:search" content="A wire diagram of every screen in Lift On Record, a gym app, laid out in lanes, with each button tagged by the tickets that build it. Tags are coloured by build status, and filters show what is built, partly built, on a branch, not started or new. A back end lane lists the server parts each screen needs. Also called a screen map, flow map or feature tracker.">')
# The app was renamed on 2026-12-20 (GYM-313): the heading and the repo link follow the title.
rep('<h1>gymbro wire diagram <small id="stamp"></small></h1>', '<h1>Lift On Record wire diagram <small id="stamp"></small></h1>')
rep("const REPO='https://github.com/TheBigOso/gym';", "const REPO='https://github.com/TheBigOso/MusclePicker';")
# A strip under the note, always on screen, pointing at the archived full flow (GYM-323).
if AR:
    rep('</details>', '</details>\n<div class="arch"><b>The full flow before the slim down is kept.</b> Archived on '
        + AR['day'] + ': ' + AR['what'] + '. Open <a href="' + AR['path'] + '">' + AR['path'] + '</a>, which needs no build step. Nothing hidden was deleted.</div>')
for ch in '\u2014\u2013\u00a7': assert ch not in h, ch
open(os.path.join(HERE,'..','index.html'),'w',encoding='utf-8').write(h); print('ok',len(h))

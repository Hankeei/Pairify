
const icons={Matchmaking:'M3 6h3c6 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3q3 0 5-4m3-5q2-3 4-3h3m-4-4 4 4-4 4',Home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',Ongoing:'M21 12a9 9 0 1 1-9-9m0 4v6l4 2M16 4h5m-2.5-2.5v5',Create:'M12 3v18M3 12h18',Calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15h2m4 0h2',Profile:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',Friends:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20a7 6 0 0 1 14 0M17 5q6 3 0 6m1 4q4 1 4 5',Leaderboard:'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v6m-5 1h10',Notifications:'M5 11a7 7 0 0 1 14 0l2 6H3ZM10 20q2 3 4 0',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0Q20 14 12 22ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',next:'M4 12h16m-7-7 7 7-7 7'}
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'
const brand='<div class="brand"><img alt="" src="./pairify.png">Pairify</div>'

function art(i){
let pic=[
`<g transform="rotate(36 80 80)"><path stroke="#152451" stroke-width="8" d="M80 91v90"/><path stroke="white" stroke-width="15" d="M80 131v50"/><ellipse cx="80" cy="61" rx="40" ry="51" fill="#1838b0" stroke="#fff" stroke-width="6"/><clipPath id="net"><ellipse cx="80" cy="61" rx="38" ry="48"/></clipPath><g clip-path="url(#net)" stroke="#9fbfff" stroke-width="1.4">${Array.from({length:12},(_,j)=>'<path d="M'+(34+j*8)+' 0v120M30 '+(14+j*8)+'h100"/>').join('')}</g></g><g transform="translate(90 120) rotate(56)"><path d="M-11 0 -22 -42Q-19 -50 -10 -45Q0 -53 10 -45Q19 -50 22 -42L11 0Z" fill="white"/><path d="M-9 -44 -4 0M9 -44 4 0M-19 -32h38" stroke="#5988f8" stroke-width="2"/><path d="M-12 -3h24v7a12 12 0 0 1-24 0Z" fill="#83ffbd"/><path stroke="#152451" stroke-width="5" d="M-12 0H12"/></g>`,
`<g transform="rotate(-10 80 80)"><rect x="20" y="54" width="122" height="73" rx="10" fill="#fffbeb"/><path d="M20 72h122v41H20zM55 54l7-14h37l7 14M32 54v-7h15v7" fill="#211c55"/><circle cx="85" cy="91" r="35" fill="#242054" stroke="white" stroke-width="5"/><circle cx="85" cy="91" r="24" fill="#5642df"/><circle cx="85" cy="91" r="16" fill="#191b48"/><circle cx="78" cy="83" r="7" fill="#8effd0"/><circle cx="35" cy="64" r="4" fill="#7048ff"/></g><path d="M121 9q0 20 18 20-18 0-18 18 0-18-18-18 18 0 18-20" fill="white"/>`,
`<circle cx="110" cy="42" r="22" fill="#fffba4"/><path d="M-10 112 77 22l90 94v50H0" fill="#3546d8"/><path d="M0 80q90 8 160 72v10H0" fill="#133950"/><path d="M160 75Q76 96 38 160h122" fill="#108368"/><path d="M127 86Q72 115 108 115T72 161" fill="none" stroke="#fff" stroke-width="9"/>`,
`<g transform="rotate(9 80 80)"><ellipse cx="81" cy="122" rx="67" ry="16" fill="#1b2569"/><path d="M103 66q54-12 26 24l-27 9" fill="none" stroke="white" stroke-width="10"/><path d="M29 61h91q0 65-46 65T29 61" fill="white"/><ellipse cx="74" cy="61" rx="45" ry="14" fill="#442746" stroke="white" stroke-width="5"/><path d="M56 57q41 19 42 0T69 54" fill="none" stroke="#ffcfa2" stroke-width="4"/></g>`
][i%4]
return '<svg class="art" viewBox="0 0 160 160" aria-hidden="true" style="background:'+['#2860ed','#9063ea','#67ebbc','#5085fa'][i%4]+'"><path d="M-10 44 40 2M-20 68 30 26M119 168l61-55" stroke="white" opacity=".35" stroke-width="3"/>'+pic+'</svg>'}

let page='Welcome',filter='All',kind='All types',day=22,month=11,year=2026,edit=-1
let myName='Alex Ho', today='2026-12-22', tomorrow='2026-12-23'
const pad=n=>String(n).padStart(2,'0'),dateKey=d=>[year,pad(month+1),pad(d)].join('-'),dateObj=s=>new Date(s+'T12:00'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let events=[
['Badminton doubles','Jamie Lau',22,'18:30','Kowloon Park Sports Centre',3,4,0,'Court 3. Bring a racket, I’ll bring the shuttles.'],
['Blue hour photo walk','Chloe Ng',23,'17:00','Tsim Sha Tsui Pier',2,6,1,'Meet by the clock tower. Phone cameras welcome.'],
['Dragon’s Back hike','Leo Chan',26,'09:00','Shau Kei Wan Station, Exit A3',4,8,2,'We’ll catch the bus together and finish at Big Wave Bay.'],
['Coffee & sketching','Sam Ko',27,'14:00','Sheung Wan',2,5,3,'Bring a sketchbook and a favourite pen.'],
['Café study session','You',22,'15:00','Central Library',2,4,3,'Meet by the entrance.'],
['Sunrise hike','Kay Wong',24,'06:30','Lugard Road',3,6,2,'Meet at the sign.']
].map(([title,host,d,time,place,n,max,type,desc],id)=>({id,title,host,date:dateKey(d),time,place,n,max,type,desc,mine:id>=4,approval:id===1||id===4,audience:id===2?'Friends only':'Everyone',requests:id===4?['Mia Lee']:[]}))
const levels=['All levels','Beginner','Intermediate','Advanced','Pro']
events.forEach((e,i)=>{
 e.level=levels[[2,1,3,0,0,1][i]]
 e.members=[e.host,...[['Kay Wong','Sam Ko'],['Jamie Lau'],['Chloe Ng','Sam Ko','Kay Wong'],['Leo Chan'],['Jamie Lau'],['Leo Chan','You']][i]]
})
const types=['Sport','Photography','Outdoors','Café'], people=['Jamie Lau','Chloe Ng','Leo Chan'],avatar=(s,i=0)=>`<span class="avatar" style="background:${['#e4dbff','#d9eeff','#bcf6db'][i%3]}">${s.split(' ').map(v=>v[0]).join('')}</span>`
const when=e=>(e.date===today?'Today':e.date===tomorrow?'Tomorrow':dateObj(e.date).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}))+' · '+e.time
const btn=(label,action,cls='')=>`<button type="button" class="${cls}" onclick="${action}">${label}</button>`,goBtn=(n,label=n,c='')=>btn(label,"go('"+n+"')",c+(page===n?' active':''))
const dlg=document.querySelector('dialog'),app=document.querySelector('#app')
function go(n){if(n==='Calendar'&&page!=='Calendar'&&(day<1||day>new Date(year,month+1,0).getDate())){const d=dateObj(keyFor(day));day=d.getDate();month=d.getMonth();year=d.getFullYear()}dlg.close();edit=-1;page=n;draw();scrollTo(0,0)}
function header(){return `<header><div>${brand}<nav>${['Home','Ongoing','Create','Calendar','Matchmaking','Profile'].map(n=>goBtn(n,icon(n)+n,n==='Matchmaking'?'desktop':n==='Profile'?'mobile':n==='Create'?'mobile create':'')).join('')}</nav><div class="tools">${goBtn('Matchmaking',icon('Matchmaking')+'Match','mobile text')}${['Leaderboard','Friends','Notifications'].map(n=>`<button class="${page===n||(n==='Friends'&&page==='Friend')?'active':''}" title="${n}" aria-label="${n}" onclick="panel('${n}')">${icon(n)}${n==='Notifications'?'':'<span>'+n+'</span>'}</button>`).join('')}${goBtn('Profile',avatar(myName),'profile').replace('<button','<button aria-label="Profile" title="Profile and settings"')}</div></div></header>`}
const sorted=()=>events.filter(e=>!e.deleted).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
const eligible=e=>e.audience==='Everyone'||people.includes(e.host)
function joinBtn(e){return e.pending?btn('Requested','cancelRequest('+e.id+')','soft'):btn(e.approval?'Request to join':'Join '+icon('next'),'join('+e.id+')','join')}
function cancelRequest(i){modal('Awaiting approval','<p>The host will review your request.</p>'+btn('Withdraw request','undo('+i+')','danger'))}
function review(i){let e=events[i];modal('Join requests',e.requests.map((s,j)=>'<p>'+s+'</p>'+btn('Accept','decide('+i+','+j+',true)','join')+btn('Decline','decide('+i+','+j+',false)','soft')).join(''))}
function decide(i,j,yes){let e=events[i];if(yes&&e.n>=e.max)return modal('Activity full','<p>Increase the limit first.</p>');if(yes){e.members.push(e.requests[j]);e.n=e.members.length}e.requests.splice(j,1);dlg.close();if(page==='Create'){document.querySelector('#roster').innerHTML=roster(e);let m=document.querySelector('[name=max]');m.min=Math.max(2,e.n);m.value=Math.max(+m.value,e.n)}else draw()}
function card(e,detail=false){
let own=e.host==='You',id=e.id
return `<article>${art(e.type)}<div class="copy"><div class="person">${avatar(e.host,id)}${e.host} <small>· ${e.date===today&&e.time<=new Date().toTimeString().slice(0,5)?'Live now':e.audience==='Everyone'?'Host':e.audience}</small></div><h2>${btn(esc(e.title),'details('+id+')')}</h2><div class="meta"><span class="date">${icon('Calendar')}${when(e)}</span><span>${icon('pin')}${esc(e.place)}</span><span class="skill">${e.level}</span></div>${e.mine||detail?'<p>'+esc(e.desc)+'</p>':''}<div class="actions"><div class="capacity"><span class="marks">${e.max<=10?Array.from({length:e.max},(_,i)=>'<i class="'+(i<e.n?'on':'')+'"></i>').join(''):''}</span>${e.n}/${e.max} going</div>${own?btn('Edit','startEdit('+id+')','soft'):e.mine?btn('Leave','leave('+id+')','text'):joinBtn(e)}</div>${own&&window.finishPlan?btn('Mark complete','finishPlan('+id+')','text'):''}${own&&e.requests.length?btn('Review requests ('+e.requests.length+')','review('+id+')','soft'):''}</div></article>`}
function modal(title,body){dlg.innerHTML='<div class="row"><h2>'+title+'</h2>'+btn('Close','dlg.close()','text')+'</div>'+body;dlg.showModal()}
function details(i){let e=events[i];modal(esc(e.title),'<p class="skill">'+e.level+'</p><p>'+esc(e.desc)+'</p><p>'+when(e)+'<br>'+esc(e.place)+'</p>'+(e.mine?roster(e):'')+(e.mine?goBtn('Ongoing','View ongoing','soft'):joinBtn(e)))}
function join(i){let e=events[i];if(!eligible(e)||e.mine||e.pending||e.n>=e.max)return;if(e.approval){e.pending=true;draw();return cancelRequest(i)}e.members.push('You');e.n=e.members.length;day=+e.date.slice(-2);e.mine=true;draw();modal('You’re in','<p>'+esc(e.title)+' is on your calendar.</p>'+goBtn('Calendar','View calendar','primary')+btn('Undo','undo('+i+')','soft'))}
function undo(i){events[i].mine=false;events[i].members=events[i].members.filter(s=>s!=='You');events[i].n=events[i].members.length;dlg.close();draw()}
function leave(i){modal('Leave this activity?','<p>'+esc(events[i].title)+'</p>'+btn('Leave activity','undo('+i+')','danger'))}
function startEdit(i){go('Create');edit=i;draw()}
function weekStart(){const d=dateObj(today);return d.getDate()-(d.getDay()+6)%7}
function keyFor(d){const t=new Date(year,month,d);return [t.getFullYear(),pad(t.getMonth()+1),pad(t.getDate())].join('-')}
function calendar(full){
let start=full?1:weekStart(),end=full?new Date(year,month+1,0).getDate():start+6
let mine=sorted().filter(e=>e.mine),items=d=>mine.filter(e=>e.date===keyFor(d))
return `<div class="${full?'full':'week'}"><div class="row">${full?btn('❮','shift(-1)','soft')+'<h1>'+new Date(year,month,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'})+'</h1>'+btn('❯','shift(1)','soft'):'<h2>Your week</h2>'+btn(icon('next'),'openDate(&quot;'+keyFor(day)+'&quot;)')}</div><div class="grid">${'MTWTFSS'.split('').map(d=>'<b>'+d+'</b>').join('')}${'<i></i>'.repeat((new Date(year,month,start).getDay()+6)%7)}${Array.from({length:end-start+1},(_,i)=>{let d=start+i,a=items(d);return btn(new Date(year,month,d).getDate()+(full&&a.length?'<small>'+esc(a[0].title)+'</small>':''),'day='+d+';draw()',(d===day?'sel ':'')+(a.length?'dot':''))}).join('')}</div><div class="agenda"><b>${keyFor(day)===today?'Today, ':''}${dateObj(keyFor(day)).toLocaleDateString('en-GB',{day:'numeric',month:'long'})}</b>${items(day).map(e=>btn(e.time+'<span>'+esc(e.title)+'<small>'+esc(e.place)+'</small></span>','details('+e.id+')')).join('')||'<p>No plans yet.</p>'}</div></div>`}
function openDate(key){const d=dateObj(key);day=d.getDate();month=d.getMonth();year=d.getFullYear();go('Calendar')}
function shift(n){let d=new Date(year,month+n,1);month=d.getMonth();year=d.getFullYear();day=1;draw()}
function friends(){return people.map((s,i)=>'<div class="list">'+avatar(s,i)+''+btn(s,'friendId='+i+';go(&quot;Friend&quot;)')+btn('View plan','details('+i+')','text')+'</div>').join('')}
const ranks=[...people,'Kay Wong','Sam Ko','Alex Ho','Mia Lee','Ryan Ma','Grace Yip','Ian Li'],scores=[24,19,15,14,12,11,9,8,6,5]
let friendId=0,settingsTab='Profile',viewer='Friend',onlyShared=new Set(),strict=false,alerts=true,otherDevice=true
const privacy={history:'Friends only',plans:'Only me',requests:'Everyone'}
function face(i){
 let hair=['M9 34Q5 4 32 5T55 34L46 23Q36 32 17 24Z','M7 54V32Q7 6 32 6T57 32V54L47 50V29Q31 27 23 17L16 32V54Z','M10 35Q3 27 10 20Q8 11 18 11Q24 0 33 8Q45 3 48 14Q62 16 54 33L45 24Q32 30 16 25Z'][i%3]
 return `<svg class="face" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${['#e7dcff','#cee9ff','#a6f4d3'][i%3]}"/><path d="M7 69Q9 49 32 49T57 69" fill="${['#6943dd','#2164cf','#007c61'][i%3]}"/><ellipse cx="32" cy="34" rx="18" ry="20" fill="${['#ffcba1','#ffe0ba','#d9996e'][i%3]}"/><path d="${hair}" fill="#24203f"/><path d="M25 34v2m14-2v2m-11 7q4 4 8 0" stroke="#28203b" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`
}
function leaderboard(){
 let top=[1,0,2].map(i=>`<div class="winner place${i}"><div class="portrait">${face(i)}<span aria-label="${['Gold','Silver','Bronze'][i]} medal">★</span></div><b>${ranks[i]}${ranks[i]===myName?' (you)':''}</b><strong>${scores[i]}</strong><div class="step">${i+1}</div></div>`).join('')
 return `<section class="full social board"><h1>Leaderboard</h1><p>Activities completed · All time</p><div class="podium">${top}</div><div class="ranking"><div class="rank labels"><span>Rank</span><span>Member</span><span>Completed</span></div>${ranks.slice(3).map((s,j)=>`<div class="rank ${s===myName?'self':''}"><strong>${j+4}</strong><b>${face(j+3)}${s}${s===myName?' (you)':''}</b><strong>${scores[j+3]}</strong></div>`).join('')}</div></section>`
}
function directory(){
 return `<section class="full social"><h1>Friends</h1><p>${people.length} friends</p><label>Find a friend<input type=search placeholder="Search by name" oninput="filterFriends(this.value)"></label><div id="friendList">${friendRows('')}</div></section>`
}
function friendRows(q){return people.map((s,i)=>s.toLowerCase().includes(q.trim().toLowerCase())?btn(face(i)+'<span>'+s+'<small>'+scores[i]+' activities completed</small></span>'+icon('next'),'friendId='+i+';go(&quot;Friend&quot;)','friendRow'):'').join('')||'<p>No friends found.</p>'}
function filterFriends(q){document.querySelector('#friendList').innerHTML=friendRows(q)}
const historyItems=['Harbour run','Street photography','Lion Rock hike','Weekend sketching','Mixed doubles','Sunset photo walk']
function recent(i){
 return '<h2>Recent activity</h2>'+[0,1,2].map(j=>{let k=(i+j*2)%6;return '<div class="past">'+art(k%4)+'<b>'+historyItems[k]+'</b><small>Completed · '+(19-i-j*4)+' Dec</small></div>'}).join('')
}
function identity(i){return '<div class="identity">'+face(i)+'<div><h1>'+ranks[i]+'</h1><p>'+scores[i]+' activities completed</p></div></div>'}
function sharedPlans(list){return list.length?'<h2>Shared plans</h2>'+list.map(e=>'<div class="past">'+art(e.type)+'<b>'+esc(e.title)+'</b><small>'+when(e)+'</small></div>').join(''):''}
function friendPage(){return '<section class="full social">'+goBtn('Friends','← All friends','text')+identity(friendId)+recent(friendId)+sharedPlans(friendId===1?[events[2]]:[])+'</section>'}
function logOut(){go('Welcome')}
function profile(){
 let tabs=['Profile','Privacy','Security']
 return '<section class="full social">'+identity(5)+'<div class="tabs">'+tabs.map(t=>btn(t,"settingsTab='"+t+"';draw()",'tab '+(settingsTab===t?'active':''))).join('')+'</div><div class="settings">'+(settingsTab==='Profile'?recent(5)+btn('Log out','logOut()','danger'):settingsTab==='Privacy'?privacyPage():securityPage())+'</div></section>'
}
function savePrivacy(){draw()}
function privacyPage(){
 let fields=[['history','Completed activities'],['plans','Ongoing and upcoming activities'],['requests','Who can send friend requests']]
 let show=k=>privacy[k]==='Everyone'||(viewer==='Friend'&&privacy[k]==='Friends only')
 let plans=sorted().filter(e=>e.mine)
 return `<h2>Privacy settings</h2><p>Choose what appears on your profile.</p>${fields.map(([k,t])=>choose(t,k,k==='requests'?['Everyone','Friends of friends','Nobody']:['Only me','Friends only','Everyone'],privacy[k]).replace('<select','<select onchange="privacy[this.name]=this.value;savePrivacy()"')).join('')}
 ${privacy.plans==='Only me'?'<p>Your current plans are hidden from your profile.</p>':'<h3>Choose plans to share</h3><p>New activities stay hidden until selected. Friends-only plans stay limited to friends.</p>'+plans.map(e=>check(esc(e.title),onlyShared.has(e.id),'this.checked?onlyShared.add('+e.id+'):onlyShared.delete('+e.id+');savePrivacy()')).join('')}
 <div class="preview"><h2>Profile preview</h2>${choose('View as','viewer',['Friend','Public visitor'],viewer).replace('<select','<select onchange="viewer=this.value;draw()"')}${show('history')?recent(5):''}${show('plans')?sharedPlans(plans.filter(e=>onlyShared.has(e.id)&&(viewer==='Friend'||e.audience==='Everyone'))):''}${!show('history')&&(!show('plans')||!plans.some(e=>onlyShared.has(e.id)&&(viewer==='Friend'||e.audience==='Everyone')))?'<p>No activities visible.</p>':''}</div>`
}
function check(label,on,action){return '<label class="switch"><input type=checkbox '+(on?'checked':'')+' onchange="'+action+'">'+label+'</label>'}
function securityPage(){return `<h2>Security settings</h2><p>Demo controls only. No real account, password or device will change.</p><h3>Sign-in</h3>${btn('Change password',"modal('Change password','<p>A real account would verify your identity before accepting a new password. This preview does not collect passwords.</p>')",'text')}${check('Two-step verification',strict,'strict=this.checked')}${check('Alert me about new sign-ins',alerts,'alerts=this.checked')}<h3>Signed-in devices</h3><div class="list">This browser <span>Current session</span></div>${otherDevice?'<div class="list">Mobile browser · Demo '+btn('Sign out','otherDevice=false;draw()','danger')+'</div>':'<p>No other sessions.</p>'}`}
function panel(n){if(n!=='Notifications')return go(n);modal(n,'<p>Kay added a meeting point for Sunrise hike.</p>'+btn('View activity','details(5)','text'))}
function feed(){
let home=page==='Home',list=sorted().filter(e=>home?eligible(e)&&!e.mine&&e.n<e.max&&(kind==='All types'||types[e.type]===kind)&&(filter==='All'||(filter==='Today'?e.date===today:filter==='Weekend'?[0,6].includes(dateObj(e.date).getDay()):people.includes(e.host))):e.mine)
return `<section><div class="row"><h1>${home?'Find an activity':'Ongoing'}</h1>${goBtn('Create',icon('Create')+'Create activity','primary desktop')}</div>${home?`<div class="tabs">${['All','Today','Weekend','Friends'].map(t=>btn(t,"filter='"+t+"';draw()",'tab '+(filter===t?'active':''))).join('')}<select aria-label="Activity type" onchange="kind=this.value;draw()">${['All types',...types].map(t=>'<option '+(kind===t?'selected':'')+'>'+t+'</option>').join('')}</select></div>`:'<p>Live and upcoming plans you host or have joined</p>'}${list.map(e=>card(e)).join('')||'<p class="notice">No activities here yet.</p>'}</section><aside>${calendar(false)}<div class="friends"><div class="row"><h2>Friends hosting</h2></div>${friends()}</div></aside>`}

function field(title,key,value='',type='text',attrs=''){return `<label>${title}<input required type="${type}" name="${key}" value="${esc(value)}" ${attrs}></label>`}
function choose(label,name,items,value){return '<label>'+label+'<select name="'+name+'">'+items.map(s=>'<option '+(s===value?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'}
function roster(e){
 let members=e.members||['You']
 return '<h2>Participants ('+members.length+')</h2><p>Confirmed attendees</p>'+members.map((s,i)=>'<div class="list">'+avatar(s==='You'?myName:s,i)+'<b>'+(s==='You'?myName+' (you)':s)+'</b><span class="skill">'+(i?'':'Host')+'</span></div>').join('')+(e.host==='You'&&e.requests.length?btn('Review requests ('+e.requests.length+')','review('+e.id+')','soft'):'')
}
let lastFilters={},queue=null
let index=0,matches=[],preferences=''
function optionsDialog(){modal('Match preferences','<form onsubmit="startQueue(event)">'+preferences+'<button class="primary">'+(queue?'Update queue':'Join queue')+'</button></form>')}
function startQueue(ev){ev.preventDefault();queue=Object.fromEntries(new FormData(ev.target));lastFilters=queue;index=0;dlg.close();draw();scrollTo(0,0)}
function slide(i){
 let e=matches[i],colors=['#2860ed','#9063ea','#67ebbc','#5085fa']
 return `<div class="poster" style="background:${colors[e.type]};color:${e.type===2?'#102958':'white'}"><div><b>PAIRIFY / ${types[e.type].toUpperCase()}</b><h2>${esc(e.title)}</h2></div>${art(e.type)}</div>
 <div class="info"><div class="row"><div class="person">${avatar(e.host,e.id)}Hosted by ${e.host}</div><strong>${e.n}/${e.max} going</strong></div>
 <div class="facts"><span>${icon('Calendar')}${when(e)}</span><span>${icon('pin')}${esc(e.place)}</span></div>
 <p>${esc(e.desc)}</p><div class="row"><div class="level">${e.level} ${e.audience==='Everyone'?'':' · Friends only'}</div>${joinBtn(e)}</div></div>`
}
function carousel(){
 let n=matches.length
 if(!n)return '<div class="empty"><h2>No matches right now</h2><p>Try a different day or a broader search.</p>'+btn('Edit preferences','optionsDialog()','soft')+'</div>'
 index=(index+n)%n
 let side=d=>{let i=(index+d+n)%n,dir=d<0?'Previous':'Next';return `<div class="peek ${dir}" inert aria-hidden="true">${slide(i)}</div><button class="turn ${dir}" aria-label="${dir} activity" title="${dir} · ${esc(matches[i].title)}" onclick="moveSlide(${d})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M9 5l7 7-7 7"/></svg></button>`}
 return `<div class="stage">${n>1?side(-1)+side(1):''}<div class="center" aria-live="polite">${slide(index)}</div></div><div class="steps">${n>1?matches.map((e,i)=>`<button aria-label="Show ${esc(e.title)}" aria-current="${i===index}" onclick="moveSlide(${i-index})"></button>`).join(''):''}<span>${index+1} / ${n}</span></div>`
}
function moveSlide(d){let el=document.querySelector('.deck');if(!el||matches.length<2)return
 let label=document.activeElement.getAttribute('aria-label')
 index+=d;el.innerHTML=carousel()
 if(label)Array.from(el.querySelectorAll('button')).find(b=>b.getAttribute('aria-label')===label)?.focus({preventScroll:true})
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.querySelector('.center').animate([{transform:'translateX('+(d>0?32:-32)+'px)',opacity:.75},{transform:'none',opacity:1}],{duration:190})
}
document.addEventListener('keydown',ev=>{if(page==='Matchmaking'&&queue&&!dlg.open&&['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();moveSlide(ev.key==='ArrowLeft'?-1:1)}})
let finger
app.addEventListener('touchstart',ev=>{finger=ev.target.closest('.stage')&&ev.touches.length===1?ev.touches[0]:null},{passive:true})
app.addEventListener('touchend',ev=>{if(!finger)return;let t=ev.changedTouches[0],x=t.clientX-finger.clientX,y=t.clientY-finger.clientY;finger=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4)moveSlide(x<0?1:-1)},{passive:true})
function matchPage(){
 let q=queue||lastFilters
 function pick(label,key,values,hint){
  return choose(label,key,values,q[key]).replace('<select ','<select required ').replace('><option','><option disabled value="" '+(q[key]?'':'selected')+'>'+hint+'</option><option')
 }
 preferences=pick('Activity type','type',['Any type',...types],'Choose an activity type')+
 '<label>Activity or place (optional)<input name="keyword" placeholder="e.g. badminton or Kowloon" value="'+esc(q.keyword||'')+'"></label>'+
 pick('Your level','level',levels,'Choose a skill level')+pick('Availability','day',['Any day','Today','Tomorrow','Weekend'],'Choose when you’re free')
 if(!queue){
  matches=[]
  return '<section id="match-setup" class="full setup"></section>'
 }
 let results=sorted().filter(e=>eligible(e)&&!e.mine&&!e.pending&&e.n<e.max&&
 (!q.type||q.type==='Any type'||types[e.type]===q.type)&&(!q.day||q.day==='Any day'||(q.day==='Weekend'?[0,6].includes(dateObj(e.date).getDay()):e.date===(q.day==='Today'?today:tomorrow)))&&(!q.keyword||[e.title,e.desc,e.place].join(' ').toLowerCase().includes(q.keyword.trim().toLowerCase())))
 let rank=e=>!q.level||q.level==='All levels'?0:e.level===q.level?0:e.level==='All levels'?1:1+Math.abs(levels.indexOf(q.level)-levels.indexOf(e.level))
 results.sort((a,b)=>rank(a)-rank(b))
 matches=results
 return `<section class="full discover"><div class="row"><h1>Matchmaking</h1><div class="actions">${btn('Leave queue','queue=null;index=0;draw()','text')}${btn('Preferences','optionsDialog()','primary')}</div></div><div class="theater"><div class="caption"><b>In queue</b><span>${esc([q.type,q.level,q.day].join(' · '))}</span></div><div class="deck" role="region" aria-label="Activity carousel">${carousel()}</div></div></section>`
}
function editor(){let e=events[edit]||{date:today,max:4,type:0};return `<form onsubmit="save(event)"><h1>${edit<0?'Create':'Edit'} activity</h1>${field('Activity name','title',e.title,'text','maxlength=60')}<div class="row"><label>Activity type<select name="type">${types.map((t,i)=>'<option value="'+i+'" '+(i===e.type?'selected':'')+'>'+t+'</option>').join('')}</select></label>${choose('Skill level','level',levels,e.level)}</div><label>Description<textarea rows=3 name=desc>${esc(e.desc||'')}</textarea></label><div class="row">${field('Date','date',e.date,'date','min="'+today+'"')+field('Time','time',e.time,'time')}</div>${field('Location','place',e.place)+field('People including you','max',e.max,'number','min="'+Math.max(2,e.n||1)+'" max=100')}<label>Who can join<select name="audience">${['Everyone','Friends only'].map(t=>'<option '+(e.audience===t?'selected':'')+'>'+t+'</option>').join('')}</select></label><label style="display:flex"><input style="width:auto" type=checkbox name=approval ${e.approval?'checked':''}>Require my approval to join</label><div class="row"><button class="primary">${edit<0?'Create activity':'Save changes'}</button>${edit<0?goBtn('Home','Cancel'):btn('Delete activity','removePlan()','danger')}</div></form><section id="roster">${roster(e)}</section>`}
function removePlan(){modal('Delete activity?','<p>This removes the plan from your preview.</p>'+btn('Delete','events[edit].deleted=true;go(\'Ongoing\')','danger'))}
function save(ev){ev.preventDefault();let data=Object.fromEntries(new FormData(ev.target));data.approval=!!data.approval;data.max=+data.max;data.type=+data.type;if(edit<0)events.push({...data,members:['You'],requests:[],host:'You',id:events.length,n:1,mine:true});else Object.assign(events[edit],data);go('Ongoing')}
let example=0
function intro(){
 const examples=[
 ['Badminton','One player short?','Post a doubles game at Kowloon Park for 6:30 pm. Set the level and open one spot. When someone joins, all four players see the game in their calendars.'],
 ['Photo walk','New to photography?','Choose Photography, Beginner and Tomorrow in Matchmaking. Browse nearby plans and request a spot on a sunset walk at Tsim Sha Tsui Pier.'],
 ['Hiking','Planning a hike with friends?','Create a Saturday hike at Dragon’s Back. Set it to friends only, approve requests and check who’s coming before you head out.']
 ]
 const [label,title,body]=examples[example]
 return `<div class="welcome"><div class="row">${brand}${goBtn('Log in','Log in','text')}</div>
 <div class="opening"><div><h1>Find people to <em>join you.</em></h1>
 <p>Pairify helps you find activities that fit your schedule and skill level, or host your own and invite others.</p>
 <div class="welcomeActions">${goBtn('Sign up','Get started '+icon('next'),'primary')}${window.tryDemo?btn('Try demo','tryDemo()','soft'):''}</div></div>
 <section class="sample"><div class="sampleHead" style="background:${['#2860ed','#9063ea','#67ebbc'][example]};color:${example===2?'#16274c':'white'}">${art(example)}<div><b>EXAMPLE 0${example+1} / 03</b><h2>${label}</h2></div></div>
 <div class="story" aria-live="polite"><h3>${title}</h3><p>${body}</p></div>
 <div class="row">${examples.map(([s],i)=>`<button aria-pressed="${example===i}" onclick="example=${i};draw()">${s}</button>`).join('')}</div></section></div></div>`
}
function auth(){let signup=page==='Sign up';return `<div class="auth">${goBtn("Welcome","← About Pairify","text")}${brand}<h1>${page}</h1><p>Pair up for your next activity.</p><form onsubmit="event.preventDefault();go('Home')"><p><small>Preview only · No credentials needed.</small></p>${['Username',...(signup?['Phone number','Email']:[]),'Password',...(signup?['Confirm password']:[])].map(t=>'<label>'+t+'<input readonly placeholder="Preview only"></label>').join('')}<button class="primary">${page}</button><div class="row">${signup?'':btn('Forgot password?',"...",'text')}${goBtn(signup?'Log in':'Sign up',signup?'Back to login':'Sign up','text')}</div></form></div>`.replace('onclick="..."','onclick="modal(\'Reset password\',\'<p>Preview only. No reset will be sent.</p>\')"')}
function draw(){
  unmountForm()
if(page!=='Calendar'){const d=dateObj(today);year=d.getFullYear();month=d.getMonth();if(day<weekStart()||day>=weekStart()+7)day=d.getDate()}
app.innerHTML=page==='Welcome'?intro():['Log in','Sign up'].includes(page)?auth():header()+'<main>'+(page==='Matchmaking'?matchPage():page==='Calendar'?calendar(true):page==='Create'?editor():page==='Leaderboard'?leaderboard():page==='Friends'?directory():page==='Friend'?friendPage():page==='Profile'?profile():feed())+'</main>'
  const setup = document.getElementById('match-setup')
  if (setup) unmountForm = mountForm(setup, types, levels, lastFilters, startQueue)
}

let mountForm
let unmountForm = () => {}
window.pairify = {
  start(renderPreferences) {
    mountForm = renderPreferences
    draw()
  },
  back() {
    if (dlg.open) dlg.close()
    else if (page === 'Friend') go('Friends')
    else if (page === 'Matchmaking' && queue) {
      queue = null
      index = 0
      draw()
    } else if (page === 'Create' && edit >= 0) go('Ongoing')
    else if (page === 'Sign up') go('Log in')
    else if (page === 'Log in') go('Welcome')
    else if (page === 'Home' || page === 'Welcome') return false
    else go('Home')
    return true
  }
}

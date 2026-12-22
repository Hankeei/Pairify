// Loaded by the local web server after the shared, offline-capable interface.
let session = null
let busy = false
let fingerprint = ''
function tryDemo(){submit('demo',{},()=>go('Home'))}
function updateState(next) {
  const date = new Date()
  const localKey = d => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
  today = localKey(date)
  date.setDate(date.getDate()+1)
  tomorrow = localKey(date)
  if (session?.user?.name !== next.user?.name) {
    day = +today.slice(-2)
    settingsTab = 'Profile'
    filter = 'All'
    kind = 'All types'
    queue = null
    lastFilters = {}
    index = 0
    matches = []
    friendId = 0
  }
  const previousFriend = people[friendId]
  session = next
  fingerprint = JSON.stringify(next)
  events = []
  people.length = ranks.length = scores.length = 0
  if (!next.user) return
  myName = next.user.name
  next.events.forEach(e => {events[e.id] = e})
  people.push(...next.friends)
  friendId = Math.max(0,people.indexOf(previousFriend))
  next.leaders.forEach(x => {ranks.push(x.name);scores.push(x.score)})
  Object.assign(privacy,next.privacy)
  onlyShared = new Set(next.privacy.shared)
}

async function request(action, body) {
  const res = await fetch('/api/'+action, body === undefined ? {cache:'no-store'} : {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
  })
  const data = await res.json()
  if (!res.ok) throw Object.assign(new Error(data.error),{status:res.status})
  delete data.result
  return data
}

async function submit(action,body={},done=draw) {
  if (busy) return
  busy = true
  try {
    const data = await request(action,body)
    updateState(data)
    dlg.close()
    done()
  } catch (error) {
    if (error.status===401 && session?.user) {
      updateState({user:null})
      go('Log in')
    }
    if (action==='privacy') {updateState(session);draw()}
    modal('Couldn’t save changes','<p>'+esc(error.message)+'</p>')
  } finally { busy=false }
}

const startClient = window.pairify.start
window.pairify.start = async render => {
  try {
    updateState(await request('state'))
    if (session.user) page='Home'
    startClient(render)
    setInterval(refresh,4000)
    window.addEventListener('focus',refresh)
  } catch {
    app.innerHTML='<main>Pairify could not connect. Check the local server and refresh.</main>'
  }
}
async function refresh() {
  if (!session?.user || busy || document.hidden || dlg.open || page==='Create' ||
      document.activeElement.matches('input,textarea,select') || (page==='Matchmaking'&&!queue)) return
  const version=session
  try {
    const data=await request('state')
    if (version!==session || busy || dlg.open || page==='Create' || document.activeElement.matches('input,textarea,select')) return
    if (JSON.stringify(data)===fingerprint) return
    const changed=session.user.name!==data.user?.name
    updateState(data)
    if (changed) go(data.user?'Home':'Welcome')
    else draw()
  } catch { /* An interrupted refresh must leave the current page intact. */ }
}

function auth(){
  const signup=page==='Sign up'
  return `<div class="auth">${goBtn('Welcome','← About Pairify','text')}${brand}<h1>${page}</h1>
    <form onsubmit="accountForm(event,'${signup?'register':'login'}')">
    ${field(signup?'Username':'Username or email','name','','text','autocomplete="username"')}
    ${signup?field('Email','email','','email','autocomplete="email"')+'<label>Phone (optional)<input name="phone" type="tel" autocomplete="tel"></label>':''}
    ${field('Password','password','','password',signup?'autocomplete="new-password" minlength="8" maxlength="128" placeholder="At least 8 characters"':'autocomplete="current-password"')}
    ${signup?field('Confirm password','confirm','','password','autocomplete="new-password"'):''}
    <button class="primary">${page}</button></form>
    <div class="row">${goBtn(signup?'Log in':'Sign up',signup?'Back to login':'Create account','text')}${btn('Try demo',"submit('demo',{},()=>go('Home'))",'soft')}</div>
    <small>Try demo opens Alex Ho’s shared presentation account. Changes are saved.</small></div>`
}

function accountForm(ev,action) {
  ev.preventDefault()
  const data=Object.fromEntries(new FormData(ev.target))
  if ('confirm' in data && data.password!==data.confirm) return modal('Passwords differ','<p>Please enter matching passwords.</p>')
  delete data.confirm
  submit(action,data,()=>{
    if(action==='password'){draw();modal('Password changed','<p>Other sessions have been signed out.</p>')}
    else go('Home')
  })
}
function logOut(){submit('logout',{},()=>go('Welcome'))}
function securityPage(){
  return '<h2>Security</h2>'+(session.user.demo?'<p>The presentation account has no password. Create a personal account to manage a password.</p>':
    `<form onsubmit="accountForm(event,'password')">
     ${field('Current password','currentPassword','','password','autocomplete="current-password"')}
     ${field('New password','password','','password','minlength=8 maxlength=128 autocomplete="new-password"')}
     ${field('Confirm new password','confirm','','password','autocomplete="new-password"')}
     <button class="primary">Change password</button></form>`)+btn('Log out','logOut()','danger')
}

function save(ev) {
  ev.preventDefault()
  const data=Object.fromEntries(new FormData(ev.target))
  data.max=Number(data.max)
  data.type=Number(data.type)
  data.approval=!!data.approval
  if(edit>=0)data.id=edit
  submit(edit<0?'create':'edit',data,()=>go('Ongoing'))
}
function removePlan(){
  modal('Delete this activity?','<p>It will be removed for everyone.</p>'+btn('Delete',"submit('delete',{id:edit},()=>go('Ongoing'))",'danger'))
}
function finishPlan(id){
  modal('Mark activity complete?','<p>All confirmed participants will receive credit. This cannot be undone.</p>'+
    btn('Complete activity',"submit('complete',{id:"+id+"},()=>go('Ongoing'))",'primary'))
}
function join(id){
  submit('join',{id},()=>{
    draw()
    const e=events[id]
    if(e.pending)return cancelRequest(id)
    modal('You’re in','<p>'+esc(e.title)+' is on your calendar.</p>'+
      btn('View calendar',"openDate('"+e.date+"')",'primary')+btn('Undo','undo('+id+')','soft'))
  })
}
function undo(id){submit('leave',{id})}
function decide(id,j,accept){
  submit('decide',{id,name:events[id].requests[j],accept},()=>{
    if(page!=='Create'||edit!==id)return draw()
    const e=events[id]
    document.querySelector('#roster').innerHTML=roster(e)
    const m=document.querySelector('[name=max]')
    m.min=Math.max(2,e.n)
    m.value=Math.max(+m.value,e.n)
  })
}

function friends(){
  return sorted().filter(e=>people.includes(e.host)).slice(0,4).map(e=>
    '<div class="list">'+avatar(e.host,people.indexOf(e.host))+btn(e.host,'friendId='+people.indexOf(e.host)+';go(&quot;Friend&quot;)')+
      btn('View plan','details('+e.id+')','text')+'</div>').join('')||goBtn('Friends','Find friends','text')
}
function directory(){
  return `<section class="full social"><h1>Friends</h1>
    <form onsubmit="event.preventDefault();window.submit('friendRequest',{name:this.elements.friend.value})">
      <label>Add a friend<input name="friend" placeholder="Exact username" required maxlength="30"></label>
      <button class="primary">Send request</button>
    </form>
    ${session.outgoing.length?'<p>Waiting for '+session.outgoing.join(', ')+'</p>':''}
    ${session.incoming.map((s,i)=>'<div class="list">'+s+btn('Accept','friendReply('+i+',true)','join')+btn('Decline','friendReply('+i+',false)','danger')+'</div>').join('')}
    <label>My friends (${people.length})<input type=search placeholder="Search your friends" oninput="filterFriends(this.value)"></label>
    <div id="friendList">${friendRows('')}</div></section>`
}
function friendReply(i,accept){submit('friendReply',{name:session.incoming[i],accept})}
function friendRows(q){
  return session.profiles.map((f,i)=>f.name.toLowerCase().includes(q.toLowerCase().trim())?
    btn(face(i)+'<span>'+f.name+'<small>'+f.score+' activities completed</small></span>'+icon('next'),
    'friendId='+i+';go(&quot;Friend&quot;)','friendRow'):'').join('')||'<p>No friends found.</p>'
}
function identity(i){
  const person=page==='Friend'?session.profiles[i]:session.user
  return '<div class="identity">'+face(i)+'<div><h1>'+person.name+'</h1><p>'+person.score+' activities completed</p></div></div>'
}
function recent(i){
  const list=page==='Friend'?session.profiles[i].history:session.history
  if(!list)return ''
  return '<h2>Recent activity</h2>'+(list.map(e=>'<div class="past">'+art(e.type)+'<b>'+esc(e.title)+'</b><small>Completed · '+e.date+'</small></div>').join('')||'<p>No completed activities yet.</p>')
}
function friendPage(){
  const f=session.profiles[friendId]
  if(!f)return directory()
  return '<section class="full social">'+goBtn('Friends','← All friends','text')+identity(friendId)+recent(friendId)+sharedPlans(f.shared.map(id=>events[id]).filter(Boolean))+'</section>'
}
function savePrivacy(){submit('privacy',{...privacy,shared:[...onlyShared]})}
function panel(n){
  if(n!=='Notifications')return go(n)
  modal(n,session.notifications.length?session.notifications.map(s=>'<p>'+esc(s)+'</p>').join('')+
    btn('Clear notifications',"submit('clearNotifications',{},()=>{})",'text'):'<p>No notifications yet.</p>')
}

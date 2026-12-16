// v0.2.2: hosted invitations and a WebSocket transport compatible with the expedition lobby.
const HOSTED_VERSION='LO022';
const hostedCode=s=>typeof s==='string'&&/^[A-HJ-NP-Z2-9]{12}$/.test(s);
const hostedPage=()=>/^https?:$/.test(location.protocol);
const inviteURL=code=>{const u=new URL(location.href);u.search='';u.hash='join='+code;return u.href};
class HostedConnection extends PartyRelayEvents{
 constructor(owner,link=''){super();this.owner=owner;this.key=link;this.metadata={version:PARTY_VERSION};this.open=false;this.closed=false}
 send(data){if(this.open&&!this.closed)this.owner.send({type:'data',link:this.key,data})}
 finish(){if(this.closed)return;this.closed=true;this.open=false;this.owner.connections.delete(this.key);this.emit('close')}
 close(){if(this.closed)return;if(this.owner.hosting)this.owner.send({type:'close',link:this.key});else this.owner.destroy();this.finish()}
}
class HostedPartyPeer extends PartyRelayEvents{
 constructor(id){super();this.hosting=!!id;this.connections=new Map();this.destroyed=false;if(id)this.dial(id,'host');else queueMicrotask(()=>{if(!this.destroyed)this.emit('open','guest')})}
 dial(id,role){const code=id.split('-').pop().toUpperCase();if(!hostedCode(code))throw Error('Invalid room code');const url=new URL('/lo-room/'+code,location.href);url.protocol=url.protocol==='https:'?'wss:':'ws:';url.searchParams.set('role',role);url.searchParams.set('v',HOSTED_VERSION);const ws=this.ws=new WebSocket(url);this.connected=false;
 ws.onmessage=e=>{if(this.destroyed)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m.type==='error'){this.emit('error',{message:m.reason});this.destroy();return}if(m.type==='ready'){this.connected=true;if(this.hosting)this.emit('open',id);return}if(m.type==='connection'&&this.hosting){const c=new HostedConnection(this,m.link);this.connections.set(m.link,c);this.emit('connection',c);c.open=true;c.emit('open');return}if(m.type==='open'&&!this.hosting&&this.pending){const c=this.pending;c.key=m.link;this.connections.set(c.key,c);c.open=true;c.emit('open');return}const c=this.connections.get(m.link);if(!c)return;if(m.type==='data')c.emit('data',m.data);if(m.type==='close')c.finish()};
 ws.onerror=()=>{if(!this.destroyed)this.emit('error',{message:'Could not reach the game server. Try again.'})};ws.onclose=()=>{if(this.destroyed)return;for(const c of [...this.connections.values()])c.finish();this.pending?.finish();if(this.connected)this.emit('disconnected');else this.emit('error',{message:'Could not join room. Check the invite or ask for a new one.'})};
 }
 connect(id){const c=this.pending=new HostedConnection(this);this.dial(id,'guest');return c}
 send(value){if(this.ws?.readyState===1){if(this.ws.bufferedAmount>262144&&(value.data?.type==='snapshot'||value.data?.type==='input'))return;this.ws.send(JSON.stringify(value))}}
 destroy(){if(this.destroyed)return;this.destroyed=true;for(const c of [...this.connections.values()])c.finish();try{this.ws?.close()}catch{}}
}
const directPeerLibrary=partyPeerLibrary;
partyPeerLibrary=async function(){if(hostedPage()){try{const r=await fetch('/lo-room/health',{cache:'no-store',signal:AbortSignal.timeout(3500)});if(r.ok&&(await r.json()).version===HOSTED_VERSION)return HostedPartyPeer}catch{}if(location.hostname==='ryanhughes.me'||location.hostname.endsWith('.ryanhughes.me'))throw Error('Online rooms are not deployed yet. Try again after the website update.')}return directPeerLibrary()};
const before22Lobby=partyLobbyUpdate;
partyLobbyUpdate=function(){before22Lobby();const p=party;if(!p)return;const body=$('partyLobbyBody');body?.querySelectorAll('.partyQuickSteps').forEach(x=>x.remove());const privacy=screenEl.querySelector('.partyPrivacy');if(privacy)privacy.textContent=hostedPage()?'Invite only · Share links only with friends you know. No accounts or chat.':'Invite only · Direct internet play may expose network addresses to peers or fail on some networks.';const head=screenEl.querySelector('.partyLobbyHead h1');if(head)head.textContent=p.role==='host'?'Your room':p.role==='guest'?'Join friends':p.role==='joinForm'?'Join with code':'Play with friends';const copy=body?.querySelector('[data-do="partyInviteText"]');if(copy){copy.textContent=hostedPage()?'Copy invite link':'Copy invite text';if(hostedPage())copy.disabled=!p.ready||!(p.peer instanceof HostedPartyPeer)}const code=body?.querySelector('[data-do="partyCopy"]');if(code)code.disabled=!p.ready;if(p.role==='guest'&&p.id<0)body?.querySelector('.partyHeroGrid')?.setAttribute('hidden','');const label=screenEl.querySelector('.partyTop span');if(label)label.textContent='LIGHTS OUT / 0.2.3'};
const before22Command=partyCommand;
partyCommand=function(cmd,b){if(cmd==='partyInviteText'&&party?.ready&&party.peer instanceof HostedPartyPeer){const link=inviteURL(party.code),fallback=()=>{const field=document.createElement('input');field.className='inviteFallback';field.readOnly=true;field.value=link;const old=screenEl.querySelector('.inviteFallback');if(old)old.remove();screenEl.querySelector('.partyInvite')?.after(field);field.select();partySetStatus('Copy this link and send it to your friends.')};if(navigator.clipboard)navigator.clipboard.writeText(link).then(()=>partySetStatus('Invite link copied! Send it to your friends.')).catch(fallback);else fallback();return}return before22Command(cmd,b)};
const before22Home=home,before22Actions=actions;
home=function(){before22Home();const nav=screenEl.querySelector('.mainmenu');if(!nav)return;screenEl.querySelector('.emmaMenuHint')?.remove();nav.className='mainmenu emma22Main';nav.innerHTML=btn('campaign',save.run?'Continue story':'Play story','play','paint')+btn('partyMenu','Play with friends','star')+btn('emmaSelect','Choose hero','swap')+btn('emmaExtras','More modes & settings','gear');const v=screenEl.querySelector('.emmaVersion');if(v)v.textContent='EMMA PLAYTEST 0.2.3';};
actions=function(cmd,b){if(cmd==='emmaExtras'){setMode('story');maskBack(0);screenEl.innerHTML=headButton('More modes & settings')+'<div class="emma22Extras">'+btn('emmaPractice','Boss practice','flash')+btn('endless','Endless mode','infinity')+(save.run?btn('restart','Restart story','replay'):'')+btn('archives','Archives','folder')+btn('settings','Settings','gear')+'</div>';return}return before22Actions(cmd,b)};
home();
// A shared URL opens the room automatically, but never creates one or bypasses the host.
const initialInvite=new URLSearchParams(location.hash.slice(1)).get('join');
if(hostedPage()&&hostedCode(initialInvite)){try{history.replaceState(null,'',location.pathname+location.search)}catch{}partyJoin(initialInvite)}

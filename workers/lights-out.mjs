// Same-origin, ephemeral invite-only relay. The host remains the game authority.
const VERSION='LO022', ROOM=/^[A-HJ-NP-Z2-9]{12}$/;
const reply=(message,status=400)=>new Response(message,{status,headers:{'Cache-Control':'no-store'}});
const send=(ws,value)=>{try{ws.send(JSON.stringify(value))}catch{}};
const close=(ws,code=1000,reason='Room closed')=>{try{ws.close(code,reason)}catch{}};
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/lo-room/health')return Response.json({version:VERSION,relay:true},{headers:{'Cache-Control':'no-store'}});
 if(!url.pathname.startsWith('/lo-room/'))return env.ASSETS.fetch(request);
 const code=url.pathname.slice('/lo-room/'.length);
 if(!ROOM.test(code)||url.searchParams.get('v')!==VERSION)return reply('Invalid room or game version',400);
 if(request.method!=='GET'||request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return reply('WebSocket required',426);
 if(request.headers.get('Origin')!==url.origin)return reply('Same-origin connections only',403);
 return env.LIGHTS_OUT_ROOMS.get(env.LIGHTS_OUT_ROOMS.idFromName(code)).fetch(request);
}};
export class LightsOutRoom {
 constructor(ctx){this.ctx=ctx;this.rates=new WeakMap()}
 sockets(){return this.ctx.getWebSockets().filter(ws=>ws.readyState===1&&ws.deserializeAttachment()?.role)}
 host(){return this.sockets().find(ws=>ws.deserializeAttachment().role==='host')}
 guests(){return this.sockets().filter(ws=>ws.deserializeAttachment().role==='guest')}
 async fetch(request){
  const role=new URL(request.url).searchParams.get('role');
  if(role!=='host'&&role!=='guest')return reply('Invalid role');
  const host=this.host(), guests=this.guests();
  const error=role==='host'?(host||guests.length?'Room already exists. Create another room.':''):(!host?'Room not found. Ask your friend to create a room.':guests.length>=2?'Room is full (3 players).':'');
  const [client,server]=Object.values(new WebSocketPair());
  if(error){server.accept();send(server,{type:'error',reason:error});close(server,1008,'Room unavailable');return new Response(null,{status:101,webSocket:client})}
  const link=role==='guest'?crypto.randomUUID():'';
  this.ctx.acceptWebSocket(server);server.serializeAttachment({role,link});
  send(server,{type:'ready'});
  if(role==='guest'){send(host,{type:'connection',link});send(server,{type:'open',link});}
  return new Response(null,{status:101,webSocket:client});
 }
 webSocketMessage(ws,message){
  const a=ws.deserializeAttachment();if(!a)return;
  if(typeof message!=='string'||message.length>65536){close(ws,1009,'Message too large');return}
  const now=Date.now();let rate=this.rates.get(ws);if(!rate||now-rate.start>=1000){rate={start:now,count:0};this.rates.set(ws,rate)}
  if(++rate.count>120){close(ws,1008,'Rate limit');return}
  let m;try{m=JSON.parse(message)}catch{return}
  if(!m||typeof m!=='object')return;
  if(a.role==='host'){
   const target=this.guests().find(g=>g.deserializeAttachment().link===m.link);if(!target)return;
   if(m.type==='close'){close(target,1000,'Removed from room');return}
   if(m.type==='data'&&m.data&&['welcome','roster','start','snapshot','lobby','reject'].includes(m.data.type))send(target,{type:'data',link:m.link,data:m.data});
  }else if(m.type==='data'&&m.data&&['pick','input'].includes(m.data.type)){
   const host=this.host();if(host)send(host,{type:'data',link:a.link,data:m.data});else close(ws);
  }
 }
 webSocketClose(ws){const a=ws.deserializeAttachment();if(!a)return; if(a.role==='host'){for(const g of this.guests())close(g,1000,'Host left')}else{const host=this.host();if(host)send(host,{type:'close',link:a.link})}close(ws)}
 webSocketError(ws){this.webSocketClose(ws)}
}

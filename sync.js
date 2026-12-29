// 일행이 함께 고치는 메모. 원래 자료는 바꾸지 않고, 그 위에 덧붙인 메모만 주고받는다.
export function makeSync({url,store,onChange}){
 const N={all:store.get('notes',{}),q:store.get('q',{}),code:store.get('code',''),who:store.get('who',''),st:'',busy:false};
 const room=c=>`${url.replace(/\/$/,'')}/rooms/${encodeURIComponent(c)}/notes`,norm=c=>c.toLowerCase().replace(/[^a-z0-9]/g,'');
 const get=(u,o={})=>{const a=new AbortController(),t=setTimeout(()=>a.abort(),12000);return fetch(u,{cache:'no-store',...o,signal:a.signal}).finally(()=>clearTimeout(t))};
 const ok=n=>n&&typeof n=='object'&&typeof n.k=='string'&&typeof n.t=='string'&&typeof n.by=='string'&&typeof n.at=='number';
 const all=()=>Object.entries({...N.all,...N.q}).filter(([,n])=>ok(n)).map(([id,n])=>({id,...n,wait:id in N.q})).sort((a,b)=>a.at-b.at);
 const live=k=>all().filter(n=>n.k==k&&!n.x);
 const time=k=>live(k).filter(n=>/^([01]\d|2[0-3]):[0-5]\d$/.test(n.tm||'')).at(-1)?.tm;
 async function run(){if(!url||!N.code||N.busy)return;N.busy=true;const code=N.code,was=JSON.stringify([N.all,N.q,N.st]);
  try{for(const[id,n]of Object.entries(N.q)){const r=await get(room(code)+'/'+id+'.json',{method:'PUT',body:JSON.stringify(n)});if(!r.ok)throw r.status;N.all[id]=n;if(N.q[id]===n)delete N.q[id];store.set('q',N.q)}
   const r=await get(room(code)+'.json');if(!r.ok)throw r.status;const v=await r.json();if(code==N.code){N.all=v||{};N.st='ok';store.set('notes',N.all)}}
  catch(e){N.st=e===401||e===403?'denied':'wait'}
  N.busy=false;if(JSON.stringify([N.all,N.q,N.st])!=was)onChange()}
 const put=(id,n)=>{N.q[id]=n;store.set('q',N.q);onChange();return run()};
 async function join(code,who){code=norm(code);let r;try{r=await get(room(code)+'.json')}catch{return'인터넷에 연결한 뒤 다시 눌러 주세요.'}
  if(r.status==401||r.status==403)return'초대 코드가 맞지 않습니다. 다시 확인해 주세요.';if(!r.ok)return'지금은 연결할 수 없습니다. 잠시 뒤 다시 눌러 주세요.';
  N.code=code;N.who=who;store.set('code',code);store.set('who',who);N.all=await r.json().catch(()=>null)||{};N.st='ok';store.set('notes',N.all);onChange();run();return''}
 const add=(k,t,tm)=>put(Date.now().toString(36)+Math.random().toString(36).slice(2,8),{k,t:t.slice(0,500),by:N.who,at:Date.now(),...(tm?{tm}:{})});
 const hide=(id,x)=>{const n={...N.all,...N.q}[id];if(n)return put(id,{...n,x})};
 if(url){setInterval(()=>{if(!document.hidden)run()},15000);addEventListener('online',run);document.addEventListener('visibilitychange',()=>{if(!document.hidden)run()})}
 return{N,on:!!url,all,live,time,run,join,add,hide,pretty:()=>N.code.match(/.{1,4}/g)?.join('-')||''}}

// 인터넷 없이 움직이는 지도. 지도 파일을 통째로 메모리에 올려 읽고, 글자는 휴대폰 글꼴로 그린다.
import * as ml from './lib/maplibre-gl.mjs';import {mapStyle} from './mapstyle.js';import {openRegion} from './pmsource.js';
const pr=new pmtiles.Protocol();ml.addProtocol('pmtiles',pr.tile);const src={};let KO,EX;
const SKIP=['crossing','vending_machine','bench','traffic_signals','stop','buffer_stop','administrative','parking','bicycle_parking','toilets','subway_entrance','station','neighbourhood','waste_basket','drinking_water','telephone','post_box','motorcycle_parking','smoking_area'];
export const dist=(a,b)=>Math.hypot((a[0]-b[0])*Math.cos(a[1]*Math.PI/180),a[1]-b[1])*111195;
export const lineF=c=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:c}});
export function along(L,p){let best=[1e9,0,p],acc=0;const k=Math.cos(p[1]*Math.PI/180);for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],ax=(a[0]-p[0])*k,ay=a[1]-p[1],dx=(b[0]-a[0])*k,dy=b[1]-a[1],n=dx*dx+dy*dy,t=n?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/n)):0,d=Math.hypot(ax+t*dx,ay+t*dy)*111195,l=dist(a,b);if(d<best[0])best=[d,acc+t*l,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]];acc+=l}return{off:best[0],at:best[1],pt:best[2],len:acc}}
export async function makeMap(el,region,opt){
 KO??=await(await fetch('poi_ko.json')).json();EX??=await(await fetch('exits.json')).json();src[region]??=openRegion(pr,region,`maps/${region}.pmtiles`).catch(e=>{delete src[region];throw e});
 const st=mapStyle(await src[region]),nm=['coalesce',['get','name:ja'],['get','name'],''],ko=['match',nm,...Object.entries(KO).flat(),''],font=['sans-serif'],halo={'text-halo-color':'#fff','text-halo-width':1.8};
 const night=document.documentElement.dataset.theme=='dark';
 st.sources.ex={type:'geojson',data:EX};
 st.layers.push({id:'road-n',type:'symbol',source:'b','source-layer':'roads',minzoom:15,filter:['all',['!=',['get','kind'],'rail'],['has','name']],layout:{'symbol-placement':'line','text-field':nm,'text-font':font,'text-size':12,'symbol-spacing':300},paint:{'text-color':'#7a6a45',...halo}},
  {id:'poi',type:'symbol',source:'b','source-layer':'pois',minzoom:15.3,filter:['all',['!',['in',['get','kind'],['literal',SKIP]]],['!=',nm,'']],layout:{'text-field':['case',['!=',ko,''],['format',ko,{'font-scale':1.12},'\n',{},nm,{'font-scale':.86}],nm],'text-font':font,'text-size':12.5,'text-max-width':9,'text-padding':3,'symbol-sort-key':['case',['!=',ko,''],0,1]},paint:{'text-color':['case',['!=',ko,''],'#1d2b4f','#6a6a6a'],...halo}});if(night)darken(st);
 st.layers.push({id:'ex',type:'symbol',source:'ex',minzoom:15.6,layout:{'text-field':['get','r'],'text-font':font,'text-size':13,'text-padding':2},paint:{'text-color':'#fff','text-halo-color':'#1565c0','text-halo-width':4}});
 if(!el?.isConnected)throw Error('닫힌 화면');
 const m=new ml.Map({container:el,style:st,attributionControl:{compact:false,customAttribution:''},fadeDuration:0,maxPitch:0,pitchWithRotate:false,minZoom:7,maxZoom:19,...opt});m.touchZoomRotate.enableRotation();
 await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('지도 시간 초과')),15000);m.once('load',()=>{clearTimeout(t);ok()})});return m}
// 밤 지도: 바탕 색을 어둡게 바꾼다. 길과 핀은 그 위에 따로 그려 노선 색이 그대로 남는다
function darken(st){const hsl=(h,l,k)=>{const n=h.length==4?[1,2,3].map(i=>parseInt(h[i]+h[i],16)/255):[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),a=Math.max(...n),b=Math.min(...n),L=(a+b)/2,d=a-b;let H=0,s=0;if(d){s=d/(1-Math.abs(2*L-1));H=60*(a==n[0]?((n[1]-n[2])/d+6)%6:a==n[1]?(n[2]-n[0])/d+2:(n[0]-n[1])/d+4)}return`hsl(${H|0},${s*k*100|0}%,${l(L)*100|0}%)`};
 const walk=(v,f)=>typeof v=='string'&&/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)?f(v):Array.isArray(v)?v.map(x=>walk(x,f)):v;
 for(const y of st.layers){const P=y.paint||{};for(const k in P){if(!k.includes('color'))continue;P[k]=k=='text-halo-color'?'#16211e':/^(bg|water)/.test(y.id)?'#0f2b3b':walk(P[k],h=>y.type=='symbol'?hsl(h,()=>.78,.5):y.type=='line'?hsl(h,L=>/-c$/.test(y.id)?.12:.24+.1*L,.35):hsl(h,L=>.13+(1-L)*.55,.35))}}}
export function route(m,id,c,color,o={}){m.addSource(id,{type:'geojson',tolerance:.05,data:lineF(c)});const lay={'line-cap':o.dash?'butt':'round','line-join':'round'},b=m.getLayer('road-n')?'road-n':undefined;m.addLayer({id:id+'c',type:'line',source:id,layout:{...lay,'line-cap':'round'},paint:{'line-color':document.documentElement.dataset.theme=='dark'?(o.dash?'#0d1513':'#e3ebe7'):'#fff','line-width':(o.w||6)+4}},b);m.addLayer({id,type:'line',source:id,layout:lay,paint:{'line-color':color,'line-width':o.w||6,...(o.dash?{'line-dasharray':o.dash}:{})}},b)}
export function pin(m,c,cls,txt,fn,label){const e=document.createElement(fn?'button':'div');e.className='pin '+cls;e.style.minHeight=0;e.textContent=txt;if(label)e.setAttribute('aria-label',label);if(fn)e.onclick=x=>{x.stopPropagation();fn()};const k=new ml.Marker({element:e}).setLngLat(c).addTo(m);k.el=e;return k}
export const bounds=a=>{const b=new ml.LngLatBounds();a.forEach(c=>b.extend(c));return b};
// ---- 내 위치 ----
export class Me{constructor(m,on){this.m=m;this.on=on;this.h=null}
 async start(){if(!('geolocation'in navigator)){this.on(null,'이 기기에서는 내 위치를 쓸 수 없습니다');return}
  try{if(window.DeviceOrientationEvent?.requestPermission)await DeviceOrientationEvent.requestPermission()}catch{}
  if(this.id!=null||this.dead)return;
  this.ori=e=>{const h=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h!=null){this.h=h;this.turn()}};addEventListener('deviceorientationabsolute',this.ori);addEventListener('deviceorientation',this.ori);this.m.on('rotate',this.rt=()=>this.turn());
  this.id=navigator.geolocation.watchPosition(p=>{const c=[p.coords.longitude,p.coords.latitude],a=p.coords.accuracy;this.ok=Date.now();this.draw(c,a);this.on({c,a})},e=>{if(e.code!=1&&this.ok&&Date.now()-this.ok<30000)return; /* 잠깐 끊긴 신호는 무시 */ if(e.code==1&&this.id!=null){navigator.geolocation.clearWatch(this.id);this.id=null}this.on(null,e.code==1?'위치 권한이 꺼져 있습니다. 휴대폰 설정에서 켜 주세요. 지도와 안내는 그대로 쓸 수 있습니다.':'위치를 찾지 못했습니다. 지하나 건물 안이면 밖에서 다시 눌러 주세요.',e.code==1)},{enableHighAccuracy:true,maximumAge:2000,timeout:20000})}
 draw(c,a){this.c=c;const ring=[];for(let i=0;i<=48;i++){const t=i/48*2*Math.PI;ring.push([c[0]+Math.cos(t)*a/111195/Math.cos(c[1]*Math.PI/180),c[1]+Math.sin(t)*a/111195])}const d={type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[ring]}};
  if(this.m.getSource('acc'))this.m.getSource('acc').setData(d);else{this.m.addSource('acc',{type:'geojson',data:d});this.m.addLayer({id:'acc',type:'fill',source:'acc',paint:{'fill-color':'#1a6fe0','fill-opacity':.14}},'road-n')}
  if(!this.k){const e=document.createElement('div');e.className='me';e.innerHTML='<u></u><i></i>';this.u=e.firstChild;this.k=new ml.Marker({element:e}).setLngLat(c).addTo(this.m)}else this.k.setLngLat(c);this.turn()}
 turn(){if(this.u&&this.h!=null){this.u.style.display='block';this.u.style.transform=`rotate(${this.h-this.m.getBearing()}deg)`}}
 stop(){this.dead=1;if(this.id!=null)navigator.geolocation.clearWatch(this.id);if(this.ori){removeEventListener('deviceorientationabsolute',this.ori);removeEventListener('deviceorientation',this.ori)}}}

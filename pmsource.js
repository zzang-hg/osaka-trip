// 지도 파일 전체를 메모리에 올려 읽는다. 서비스 워커의 Range 요청 문제를 피하기 위해서다.
export class MemSource{constructor(key,buf){this.k=key;this.b=buf}getKey(){return this.k}async getBytes(o,l){return{data:this.b.slice(o,o+l)}}}
export async function openRegion(protocol,key,url){
  const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);
  protocol.add(new pmtiles.PMTiles(new MemSource(key,await r.arrayBuffer())));return 'pmtiles://'+key;
}

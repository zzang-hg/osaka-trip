// Protomaps(OSM) 타일용 밝은 지도 스타일. 글자는 화면 쪽에서 따로 그리므로 폰트 파일이 필요 없다.
export function mapStyle(src){
  const L=(id,sl,type,paint,filter,extra={})=>({id,type,source:'b','source-layer':sl,paint,...(filter?{filter}:{}),...extra});
  const w=(a,b,c,d)=>['interpolate',['exponential',1.6],['zoom'],10,a,13,b,16,c,18,d];
  const k=(...v)=>['in',['get','kind'],['literal',v]];
  return {version:8,sources:{b:{type:'vector',url:src,attribution:'© OpenStreetMap contributors'}},layers:[
    {id:'bg',type:'background',paint:{'background-color':'#a9cfe6'}},
    L('earth','earth','fill',{'fill-color':'#f4f1ea'}),
    L('green','landuse','fill',{'fill-color':'#cfe3c0'},k('park','forest','wood','garden','grass','cemetery','nature_reserve','golf_course','recreation_ground','pitch')),
    L('green2','landcover','fill',{'fill-color':'#d5e6c8','fill-opacity':.7},k('forest','grassland','scrub','wood')),
    L('special','landuse','fill',{'fill-color':'#ebe4d6'},k('theme_park','attraction','university','school','hospital','commercial','retail')),
    L('water','water','fill',{'fill-color':'#a9cfe6'},['==',['geometry-type'],'Polygon']),
    L('build','buildings','fill',{'fill-color':'#e2dcd0','fill-opacity':.8},null,{minzoom:14}),
    L('minor','roads','line',{'line-color':'#fff','line-width':w(0,.6,5,12)},k('minor_road','path'),{minzoom:12.5}),
    L('major-c','roads','line',{'line-color':'#d8cfbd','line-width':w(1,3,11,22)},k('major_road','medium_road')),
    L('major','roads','line',{'line-color':'#fff','line-width':w(.6,2,9,19)},k('major_road','medium_road')),
    L('hwy','roads','line',{'line-color':'#e9d9b0','line-width':w(.8,2.5,8,14)},k('highway')),
    L('rail','roads','line',{'line-color':'#b9b3a8','line-width':w(.5,1,2,3),'line-dasharray':[3,2]},k('rail'))
  ]};
}

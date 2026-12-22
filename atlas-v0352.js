/* Field Engineer · Atlas
 * Only the view layer. Existing controls, validation and private storage are retained.
 */
(()=>{
'use strict';
const paths={
 pin:'M19.6 10c0 5.2-7.6 12-7.6 12S4.4 15.2 4.4 10a7.6 7.6 0 1 1 15.2 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 file:'M6 2h8l5 5v14H5V2ZM14 2v6h5M8.5 12h7m-7 4h5',
 team:'M15 21v-2.1a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5V21m19.8 0v-2a5 5 0 0 0-4-4.9M12.3 6.8a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 1 1 7.6 0ZM16.3 3.2a3.7 3.7 0 0 1 0 7.2',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2Zm2-3v5m10-5v5M3 10h18M8.5 15.5l2 2 4.5-4.5',
 box:'M12 2 21 7v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5',
 spark:'M10 3c.8 6.2 2.8 8.3 9 9.5-6.2 1.1-8.2 3.2-9 9.5-.9-6.3-2.8-8.4-9-9.5C7.2 11.3 9.1 9.2 10 3Zm9-2v6m-3-3h6',
 menu:'M4 5h3m4 0h9M4 12h10m4 0h2M4 19h3m4 0h9M7 3v4h4V3Zm7 7v4h4v-4Zm-7 7v4h4v-4Z',
 gear:'M9.6 2h4.8l.6 2.5 2 .9 2.5-1.1 2.4 4.2L20 10.2v3.6l1.9 1.7-2.4 4.2-2.5-1-2 .8-.6 2.5H9.6L9 19.5l-2-.8-2.5 1-2.4-4.2L4 13.8v-3.6L2.1 8.5l2.4-4.2L7 5.4l2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
 cross:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 mic:'M8.3 5.7a3.7 3.7 0 1 1 7.4 0v5.6a3.7 3.7 0 0 1-7.4 0ZM5 10.4v.9a7 7 0 0 0 14 0v-.9M12 18.5V22m-3.5 0h7',
 pen:'M4 15.5 16.7 2.8a2.1 2.1 0 0 1 3 0l1.5 1.5a2.1 2.1 0 0 1 0 3L8.5 20 3 21l1-5.5ZM14 5.5 18.5 10M13 21h8',
 camera:'M4 7h3l1.8-3h6.4L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 drop:'M12 2C10 6 4.5 11 4.5 15a7.5 7.5 0 1 0 15 0C19.5 11 14 6 12 2Zm-4 13q.2 3.5 4 4',
 road:'M7 3 2 21M17 3l5 18M12 4v3m0 4v3m0 4v3',
 plus:'M12 4v16M4 12h16',minus:'M4 12h16', close:'M5 5l14 14m0-14L5 19',ok:'m4 12 5 5L20 6',
 hist:'M3 10a9 9 0 1 1 .8 6M3 4v6h6m3-3v5l3 2',
 lens:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 van:'M2 5h12v12H9m-6 0H2V5m12 3h4l4 5v4h-1m-6 0h-1m-5.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM21 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 use:'M2 7h11v10H2zM13 10h6v4h-6m6-5h3v6h-3zM6 7v10',
 clip:'M5 4h4m6 0h4q1 0 1 1v16H4V5q0-1 1-1ZM9 2h6v5H9zM8 12h8m-8 4h5',
 chat:'M4 4a9 8.5 0 0 1 14 .7c3.5 4 2.2 11-2.8 13.2q-4 2.2-8 .2L2 20.5l1.7-5.2A9.1 9.1 0 0 1 4 4Zm4 5h8m-8 4h5',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',
 mark:'M3 15v-6m4 10V5m5 17V2m5 16V6m4 9V9',
 undo:'M9 5 3 11l6 6M3 11h10q7 0 7 8',
 eye:'M2 12Q12 -3 22 12 12 27 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'
};
const box=(x,y,w,h,r,fill,st='none',sw=1,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+st+'" stroke-width="'+sw+'" '+extra+'/>';
const circ=(x,y,r,f,s='none',w=1,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+more+'/>';
const path=(d,c,w=1,f='none',add='')=>'<path d="'+d+'" stroke="'+c+'" fill="'+f+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+add+'/>';
const icon=(name,x,y,z,c,wt=1.8)=>'<g transform="translate('+(x-z/2)+' '+(y-z/2)+') scale('+(z/24)+')">'+path(paths[name],c,wt)+'</g>';
function brand(x,y,size,c){
 return '<g transform="translate('+(x-size/2)+' '+(y-size/2)+') scale('+size/32+')">'+path('M16 1.8C14 6.5 4.6 14 4.6 19.5a11.4 11.4 0 0 0 22.8 0C27.4 14 18 6.5 16 1.8Z',c,2.4)+path('M5 19.5c8.5-9 13.5 6.1 22-.7M8 25c6.5-6 11 5.7 18-1.2',c,2.3)+'</g>';
}
function part(kind,x,y,size,c,tone='none'){
 const e=(cx,cy,rx,ry,f='none',w=1.6)=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'"/>';
 const p=(d,w=1.65,f='none')=>path(d,c,w,f);
 let a='';
 if(kind==='valve'){
  a+=p('M28 15V8h8v8M17 7h30l-1-3H18zM24 13h16v6H24zM22 51v5h14v-3',2,tone);
  a+=e(35,35,19.5,19,tone)+p('M20 17 30 16M24 55l11-1');a+=e(28,36,19.5,19.5,tone)+e(28,36,14,14)+e(28,36,5,13)+p('M28 23v26M51 25l4-1M53 33l4-1M51 44l4-1');
  for(let i=0;i<8;i++)a+=circ(28+16.9*Math.cos(i*.785),36+16.9*Math.sin(i*.785),1.2,c);
 }else if(kind==='saddle'){
  a+=p('M7 43 31 29q13-4 23 10L32 54Q19 37 7 47z',2,tone)+p('M6 48Q15 27 34 49l.5 6-5 3Q20 41 13 52l-7 1Zm24 10 26-15-1-6-4-3M29 36l10 10M22 34V15H43v18Q32 42 22 34Z',1.8,tone);
  a+=e(32.5,15,10.5,5,tone)+e(32.5,15,6.6,2.7)+p('M22 22q10 6 21 0M26 26v6M47 36v-9h5v12M15 39v-7h4v5');
 }else{
  a+='<g transform="rotate(-29 32 32)">';
  if(kind==='collar'){
   a+=p('M9 19h36v26H9z',1.8,tone)+e(45,32,8,13,tone)+p('M20 12h6M20 52h6');
   a+=e(26,32,10.5,20,tone)+e(20,32,10.5,20,tone)+e(12,32,7.5,13.5,tone)+e(12,32,5,10)+p('M34 22h12M34 38h10');
  }else if(kind==='reducer'){
   a+=p('M12 16h12l16 6h12v20H40l-16 6H12z',1.8,tone)+e(52,32,5.5,10,tone)+e(12,32,8,16,tone)+e(12,32,5.2,12)+p('M22 16q17 13 0 32M39 22q10 10 0 20');
  }else{
   a+=p('M12 16h37q9 0 9 16T49 48H12Z',1.9,tone)+e(12,32,8.7,16,tone)+e(12,32,5.5,12)+p('M18 16c11 4 11 28 0 32M42 16c12 5 12 27 0 32M28 21h14m-13 4h14M28 41h15',1.45)+p('M20 16l2-7h5l1 7m9 0 1-7h5l1 7M22 10h5m11 0h5',1.8,tone);
  }a+='</g>';
 }
 return '<g transform="translate('+(x-size/2)+' '+(y-size/2)+') scale('+(size/64)+')">'+a+'</g>';
}

const by=id=>document.getElementById(id),one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const el=(tag,cls='',str='')=>{const e=document.createElement(tag);if(cls)e.className=cls;if(str)e.textContent=str;return e};
const svg=(body,z=24)=>'<svg aria-hidden="true" focusable="false" width="'+z+'" height="'+z+'" viewBox="0 0 '+z+' '+z+'" fill="none">'+body+'</svg>';
const pic=(name,z=23)=>svg(icon(name,z/2,z/2,z,'currentColor',1.7),z);
function glyph(b,key,label,z=23){
 b.innerHTML=pic(key,z);b.setAttribute('aria-label',label);b.title=label;return b
}
function btn(key,label,cls='aIcon',z=23){let b=el('button',cls);b.type='button';return glyph(b,key,label,z)}
function watch(e,cb,options={childList:true}){new MutationObserver(cb).observe(e,options)}
function openPanel(node,focus=false){
 for(let x=node;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;
 if(focus)node.focus({preventScroll:true});
 node.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
const athens={timeZone:'Europe/Athens'};
const dateKey=new Intl.DateTimeFormat('sv-SE',{...athens,year:'numeric',month:'2-digit',day:'2-digit'});
const hm=new Intl.DateTimeFormat('el-GR',{...athens,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const dayName=new Intl.DateTimeFormat('el-GR',{...athens,weekday:'long',day:'numeric',month:'short'});
const stamp=v=>dayName.format(v).replace(/\.$/,'').replace(/^(\S+) (\d)/,'$1, $2');
const field=by('fieldPanel'),title=one('.fieldHeading'),hero=one('.hero');
const logomark=el('span','aBrand');logomark.innerHTML=svg(brand(16,16,31,'currentColor'),32);
one('.brand210')?.remove();hero.prepend(logomark);by('settingsBtn').before(by('mpDock'));
// The five tabs share the same width. The assistant opens independently, above them.
const askProject=by('pcOpen'),askRow=el('div','atAsk'),tabs=one('.fe-tabs');
askProject.type='button';
askProject.setAttribute('aria-label','Βοηθός AI · Ρώτησε για το έργο');
askProject.setAttribute('aria-controls','pc');
askProject.title='Ρώτησε για το έργο';
askProject.innerHTML=pic('spark',22);
askProject.append(el('span','','Βοηθός AI'));
askRow.append(askProject);
tabs.prepend(askRow);
tabs.classList.add('withAssistant');
glyph(by('settingsBtn'),'gear','Ρυθμίσεις',22);
const voiceAssistant=by('mpVoice');
glyph(voiceAssistant,'mic','Φωνητική ερώτηση στον βοηθό',21);
for(const [id,k] of [['fieldTab','pin'],['drOpen','file'],['attOpen','team'],['planOpen','cal'],['stockOpen','box']]){
 const b=by(id),text=b.querySelector('span')?.textContent||b.textContent;
 const i=el('i','navGlyph');i.innerHTML=pic(k,22);
 b.replaceChildren(i,el('span','',text.trim()));
}
title.querySelector('h2').textContent='Πεδίο';
const day=el('time','aDay');title.append(day);
const card=one('.locationCard'),map=el('div','atMap'),surface=el('canvas'),gpsInfo=el('div','atGPS'),label=el('span'),note=el('p','atNoNet'),loc=btn('cross','Κεντράρισμα και ανανέωση GPS','aIcon aCenter'),zoomIn=btn('plus','Μεγέθυνση','aIcon',18),zoomOut=btn('minus','Σμίκρυνση','aIcon',18),zoom=el('div','aZoom');
gpsInfo.innerHTML=pic('cross',16);gpsInfo.append(label);
zoom.append(zoomIn,zoomOut);map.append(surface,gpsInfo,note,zoom,loc);
surface.setAttribute('role','img');
const info=el('details','atDetails'),bar=el('summary','atRoute'),link=el('strong'),diam=el('span','aPhi'),state=el('span','aState'),indicator=el('span');
state.innerHTML=pic('pin',17);state.append(indicator);
bar.append(link,diam,state);
const notice=by('locationNotice'),networkSetup=by('networkSetup'),options=by('routeOptions');
info.append(bar,...card.childNodes);card.append(map,info,notice,options,networkSetup);
networkSetup.textContent='Φόρτωση οδεύσεων';
info.querySelector('.locationActions').append(one('a.earthLink'));
const mapContext=surface.getContext('2d');
let net=null,segments=[],bounds,zoomFactor=1,staleTimer=0,paintRequest=0,lastOverview=false;
function geometry(){
 if(net===routeData)return;
 net=routeData;zoomFactor=1;bounds=[180,90,-180,-90];
 segments=net.map(r=>{
  let w=180,s=90,e=-180,n=-90;
  for(const [x,y] of r.coords){w=Math.min(x,w);e=Math.max(x,e);s=Math.min(s,y);n=Math.max(n,y)}
  bounds=[Math.min(bounds[0],w),Math.min(bounds[1],s),Math.max(bounds[2],e),Math.max(bounds[3],n)];
  return {r,w,s,e,n}
 });
}
function gps(){
 if(!paintRequest)paintRequest=requestAnimationFrame(paint);
}
function paint(){
 paintRequest=0;if(field.hidden)return;
 geometry();
 const fixed=lockedLocation,p=fixed||position,chosen=fixed?net.find(r=>r.name===fixed.route):selectedRoute?.route;
 const problem=fixed?'':locationProblem(),now=Date.now(),valid=!!p&&(!!fixed||Number.isFinite(p.time)&&now-p.time<=60000)&&Number.isFinite(p.accuracy);
 if(fixed)notice.textContent='Θέση καταχώρισης · '+fixed.route;
 const overview=!!net.length&&(!p||(!fixed&&!chosen&&!demoMode));
 if(overview!==lastOverview){zoomFactor=1;lastOverview=overview}
 const show=fixed?.route||chosen?.name||(!net.length?'Χωρίς δίκτυο':p?'Εκτός δικτύου':'Δίκτυο έργου');
 let dn=show.match(/[ΦφØ⌀]\s*(\d{2,4})(?!\d)/);
 const phi=dn?.[1]||(/^\d{2,4}$/.test(chosen?.diameter)?chosen.diameter:'');
 link.textContent=demoMode?'Δοκιμή':(chosen?show.replace(dn?.[0]||'','').trim().replace(/\s*[-–—]\s*/g,' – ')||show:show);
 diam.textContent=phi?'Φ'+phi:'';diam.hidden=!phi;
 indicator.textContent=lockedLocation?'Κλειδωμένη':!p||!valid?'GPS':!net.length&&!demoMode?'Ρύθμιση':problem?'Έλεγχος':demoMode?'TEST':manualRouteId?'Επιλογή':'Στη θέση';
 state.dataset.ok=String(!problem&&!lockedLocation);
 gpsInfo.dataset.ok=String(!!valid&&!problem);label.textContent=!p?'GPS':!valid?'Παλιό σήμα':'± '+Math.ceil(p.accuracy)+' m';
 note.textContent=!net.length?(!p?'Αναμονή θέσης GPS':'Θέση GPS · Χωρίς οδεύσεις'):'';
 note.hidden=!!net.length;zoom.hidden=!net.length;
 notice.hidden=!problem&&!demoMode&&!lockedLocation;
 if(!p&&!lockedLocation)notice.textContent=by('gps').textContent||'Αναμονή GPS…';
 else if(overview&&valid&&!lockedLocation&&p.accuracy<=25)notice.textContent='Πλησιέστερη όδευση '+by('nodeSummary').textContent+' · '+by('nodeMeta').textContent.replace(/^Εκτός δικτύου · /,'')+' (όριο 50 m)';
 else if(!net.length&&!demoMode&&p&&valid&&!lockedLocation&&p.accuracy<=25)notice.textContent='Φόρτωσε τις οδεύσεις του έργου για αντιστοίχιση.';
 else if(!lockedLocation&&problem)notice.textContent=problem;
 options.classList.toggle('atCheck',!!routeUncertain);
 card.classList.toggle('atSaved',!!fixed);
 if(fixed)info.open=false;
 if(fixed||!routeUncertain&&info.open===false&&!options.open)options.classList.add('atHide');else options.classList.remove('atHide');
 clearTimeout(staleTimer);if(valid&&!fixed)staleTimer=setTimeout(gps,Math.max(100,Math.min(60100,p.time+60100-now)));
 surface.setAttribute('aria-label',(overview?'Επισκόπηση δικτύου':link.textContent)+' · '+label.textContent+' · '+indicator.textContent);
 const ctx=mapContext,W=surface.clientWidth,H=surface.clientHeight;
 if(!ctx||!W||!H)return;
 const d=Math.min(3,devicePixelRatio||1);surface.width=Math.round(W*d);surface.height=Math.round(H*d);ctx.scale(d,d);
 const cx=overview?(bounds[0]+bounds[2])/2:p?.lon||0,cy=overview?(bounds[1]+bounds[3])/2:p?.lat||0;
 const latM=111320,lonM=Math.max(.001,latM*Math.cos(cy*Math.PI/180));
 const k=zoomFactor*(overview?Math.min((W-48)/Math.max(30,(bounds[2]-bounds[0])*lonM),(H-45)/Math.max(25,(bounds[3]-bounds[1])*latM)):W/316);
 const x=v=>(v-cx)*lonM*k+W/2,y=v=>(cy-v)*latM*k+H/2;
 const dot=(X,Y,r,fill,border,line=1)=>{ctx.beginPath();ctx.arc(X,Y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(border){ctx.lineWidth=line;ctx.strokeStyle=border;ctx.stroke()}};
 const stroke=(color,lineWidth)=>{ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.stroke()};
 ctx.lineCap=ctx.lineJoin='round';
 const scale=Math.pow(10,Math.floor(Math.log10(70/k))),stepM=[5,2,1].find(i=>scale*i*k<=70)*scale,step=stepM*k;
 ctx.beginPath();
 for(let i=W/2%step;i<W;i+=step){ctx.moveTo(i,0);ctx.lineTo(i,H)}
 for(let j=H/2%step;j<H;j+=step){ctx.moveTo(0,j);ctx.lineTo(W,j)}
 stroke('#89bcff1c',.85);
 if(net.length){
  const flags=[];
  const route=({r,w,s,e,n},hot)=>{
   if(x(w)>W+4||x(e)<-4||y(s)<-4||y(n)>H+4)return;
   const pts=r.coords;ctx.beginPath();for(const [a,b] of pts)ctx.lineTo(x(a),y(b));
   if(hot){stroke('#040d1c',11);stroke('#1062e7',7);stroke('#74dcff',3.3)}
   else {stroke('#071a2a',overview?2:6);stroke(overview?'#56b2fb':'#318ddc',overview?1.3:2.6)}
   if(!overview){
    const pair=r.name.match(/([A-ZΑ-Ω]{1,4}\s*\d+(?:\.\d+)?)\s*[-–—/]\s*([A-ZΑ-Ω]{0,4}\s*\d+(?:\.\d+)?)/i);
    for(const i of [0,1]){
     const [a,b]=pts[i?pts.length-1:0];
     flags.push([x(a),y(b),pair?.[i+1]?.replace(/\s/g,'')||'',hot]);
    }
   }
  };
  let primary;for(const seg of segments){if(seg.r===chosen)primary=seg;else route(seg,false)}
  if(primary)route(primary,true);
  const seen=new Set(),zones=[[0,0,119,51],[W-63,0,W,H],[0,H-41,96,H],[W/2-26,H/2-26,W/2+26,H/2+26]];
  ctx.font='bold 12.5px Atlas, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
  for(const [X,Y,t,hot] of flags.reverse()){
   const key=Math.round(X)+','+Math.round(Y);
   if(X<4||X>W-4||Y<4||Y>H-4||seen.has(key))continue;seen.add(key);
   dot(X,Y,hot?6:4,'#0c2032',hot?'#82dfff':'#6aaae0',hot?2.5:1.75);
   if(!t||zones.length>11)continue;
   const h=Math.ceil(ctx.measureText(t).width/2)+8,xx=Math.min(W-h-4,Math.max(h+4,X));
   for(const yy of [Y-24,Y+24]){
    const L=xx-h,R=xx+h,T=yy-11,B=yy+11;
    if(T<1||B>H-1||zones.some(([a,b,c,d])=>a<R&&c>L&&b<B&&d>T))continue;
    ctx.fillStyle='#0a1a2e';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(L,T,2*h,22,6);else ctx.rect(L,T,2*h,22);ctx.fill();stroke('#345570',1);
    ctx.fillStyle='#d5efff';ctx.fillText(t,xx,yy+1);zones.push([L,T,R,B]);break;
   }
  }
 }
 if(p&&!overview){
  const X=x(p.lon),Y=y(p.lat);
  if(valid){dot(X,Y,33,'#2585fa38');dot(X,Y,Math.min(2*W,Math.max(12,p.accuracy*k)),'#308fff35','#55b2ff66')}
  dot(X,Y,9,valid?'#2382ff':'#7c8998','#fff',3)
 }
 if(net.length&&(p||overview)){
  ctx.beginPath();ctx.moveTo(16,H-16);ctx.lineTo(16,H-12);ctx.lineTo(16+step,H-12);ctx.lineTo(16+step,H-16);stroke('#c4ddf8',1.6);
  ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font='bold 11px Atlas,sans-serif';ctx.fillStyle='#c4ddf8';
  ctx.fillText(stepM>=1000?(stepM/1000)+' km':stepM+' m',15,H-20)
 }
 zoomIn.disabled=zoomFactor>=4;zoomOut.disabled=zoomFactor<=.25;
}
zoomIn.onclick=()=>{zoomFactor=Math.min(4,zoomFactor*2);gps()};
zoomOut.onclick=()=>{zoomFactor=Math.max(.25,zoomFactor/2);gps()};
loc.onclick=()=>{zoomFactor=1;if(!position||locationProblem()&&!routeUncertain)by('loc').click();else{gps();startGps()}};
info.ontoggle=()=>{if(!info.open&&!routeUncertain)options.open=false;gps()};
options.ontoggle=gps;
new ResizeObserver(gps).observe(map);

// Field actions and confirmed history. Nothing is written to a new data store.
const recent=el('section','aRecent'),head=el('div','aHead'),recentList=el('div','aLog');
const historyButton=by('historyBtn'),plus=btn('plus','Γρήγορη προσθήκη εργασίας','aIcon aPlus',19);
historyButton.textContent='Ιστορικό';head.append(el('h3','','Καταγραφές'),historyButton,plus);
recent.append(head,recentList);card.after(recent);
const quick=one('.workCard .quick'),add=by('add'),actions=el('div','aActions'),write=btn('pen','Γράψε την εργασία'),camera=btn('camera','Φωτογραφία εργασίας'),manual=by('manualEntry'),mic=by('mic');
quick.append(add);add.textContent='Άλλη';add.setAttribute('aria-label','Άλλη εργασία');
plus.setAttribute('aria-controls','aQuick');quick.id='aQuick';plus.onclick=()=>{quick.hidden=!quick.hidden;plus.setAttribute('aria-expanded',String(!quick.hidden));if(!quick.hidden)openPanel(quick)};
actions.append(mic,write,camera,by('save'));field.append(actions);
by('save').setAttribute('form','entry');
one('#mic .micIcon').innerHTML=pic('mic',23);
write.onclick=()=>{manual.open=true;openPanel(by('transcript'),true)};
function readied(index){
 manual.open=false;
 requestAnimationFrame(()=>{
  if(!field.hidden){
   const item=by('items').children[index];
   if(item)item.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
 });
}
manual.addEventListener('toggle',()=>write.setAttribute('aria-expanded',String(manual.open)));
camera.onclick=()=>{
 if(camera.disabled)return;
 if(rows.length>1){
  by('speech').textContent='Πάτησε «Κάμερα» στην εργασία που θέλεις.';
  openPanel(one('.photoActions'));return;
 }
 const blank=!rows.length;
 if(blank)addWork();
 const row=rows[0],file=one('#items input[type=file][capture]')||one('#items input[type=file]');
 if(!file)return;
 if(blank)file.addEventListener('cancel',()=>{
  if(rows.length===1&&rows[0]===row&&!row.title&&!row.category&&!row.photos?.length&&!photoBusy&&!submitted){rows.pop();render()}
 },{once:true});
 file.click()
};
const listFormat=new Intl.DateTimeFormat('el-GR',{...athens,day:'numeric',month:'numeric'});
let loadedKey='',viewFrame=0;
function workGlyph(item){
 const mark=el('i'),kind=String(item.category||item.title).normalize('NFD').replace(/\p{M}/gu,'').toUpperCase();
 if(/ΒΑΝ|ΔΙΚΛ/.test(kind)){mark.innerHTML=partFor('','butterfly');mark.className='aValve'}
 else mark.innerHTML=pic(/ΑΣΦΑΛ|ΟΔΟΣΤ|ΑΠΟΚΑΤΑΣΤ/.test(kind)?'road':/ΠΑΡΟΧ|ΥΔΡ|ΔΙΑΡΡ/.test(kind)?'drop':'file',22);
 return mark;
}
function history(){
 const today=dateKey.format(new Date());day.textContent=stamp(new Date());day.dateTime=today;
 const mode=demoMode?'TEST':'PRIVATE';
 loadedKey=today+mode;
 const receipts=readHistory().filter(r=>r?.mode===mode&&Number.isFinite(new Date(r.confirmedAt).getTime())&&Number.isFinite(r.confirmedAt)&&Array.isArray(r.items)).sort((a,b)=>b.confirmedAt-a.confirmedAt);
 const todayOnly=receipts.filter(r=>dateKey.format(r.confirmedAt)===today);
 const list=todayOnly.length?todayOnly:receipts;
 head.firstChild.textContent=todayOnly.length||!list.length?'Καταγραφές':'Πρόσφατες';
 recentList.replaceChildren();
 for(const r of list){
  for(const item of r.items){
   if(!item||!item.title)continue;
   const b=el('button','aLogItem'),mark=workGlyph(item),text=el('span','',item.title),time=el('time','',todayOnly.length?hm.format(r.confirmedAt):listFormat.format(r.confirmedAt));
   b.type='button';
   b.append(mark,text,time);
   b.onclick=()=>{historyButton.click();by('historySearch').value=item.title;by('historySearch').dispatchEvent(new Event('input'))};
   recentList.append(b);if(recentList.childElementCount===3)break;
  }
  if(recentList.childElementCount===3)break;
 }
 if(!recentList.childElementCount)recentList.append(el('p','atEmpty','Οι αποθηκευμένες εργασίες σου θα εμφανιστούν εδώ.'));
 quick.hidden=!!list.length&&!rows.length;
 plus.setAttribute('aria-expanded',String(!quick.hidden));
}
function updateView(){
 viewFrame=0;
 const draft=!!rows.length;
 if(loadedKey!==dateKey.format(new Date())+(demoMode?'TEST':'PRIVATE'))history();
 field.classList.toggle('hasDraft',draft);field.classList.toggle('aBusy',!!rec);
 field.classList.toggle('aFinished',submitted);
 if(draft&&!submitted)quick.hidden=false;
 if(submitted)quick.hidden=true;
 plus.setAttribute('aria-expanded',String(!quick.hidden));
 by('save').hidden=!draft;
 write.disabled=photoBusy||submitted||!!rec||!!fieldAudio;
 camera.disabled=write.disabled||photoTotal()>=MAX_PHOTOS||(rows.length===1&&(rows[0].photos?.length||0)>=MAX_PER_WORK);
 camera.setAttribute('aria-label',rows.length>1?'Επιλογή εργασίας για φωτογραφία':'Φωτογραφία εργασίας');
 one('.syncCard').classList.toggle('atIdle',saveState==='idle'&&by('result').hidden);
 one('.syncCard').hidden=!draft&&by('result').hidden&&by('retry').hidden&&by('fallback').hidden;
 if(!submitted&&by('transcript').value.trim()&&mic.disabled&&!rec&&!photoBusy&&dirty)manual.open=true;
}
function update(){if(!viewFrame)viewFrame=requestAnimationFrame(updateView)}
watch(field,()=>{if(!field.hidden){gps();history();update()}},{attributes:true,attributeFilter:['hidden']});
window.addEventListener('storage',e=>{if(e.key===HISTORY_KEY||!e.key)history()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){gps();update()}});
setInterval(()=>{if(!field.hidden&&!document.hidden&&loadedKey!==dateKey.format(new Date())+(demoMode?'TEST':'PRIVATE'))update()},60000);
// Inventory. Keep the existing units, review controls and thresholds.
function partFor(n,id){
 // Preserve the original 32px right-angle and 45° pipe drawings in stock.
 if(id==='bend90'||id==='bend45')return '';
 const kind=({neck:'collar',butterfly:'valve'})[id]||(/ΣΥΣΤΟΛ/.test(n)?'reducer':/ΣΕΛ/.test(n)?'saddle':/ΜΟΥΦ/.test(n)?'coupling':'');
 if(!kind)return '';
 return svg(part(kind,32,32,61,'currentColor','#13273d'),64)
}
function stockLine(r,i,a,q,desc){
 r.setAttribute('aria-label',i.name+' · '+q.textContent+' · '+desc.textContent);
 const tail=i.name.match(/\s+((?:Φ|Ø|DN)\s*\d.*)$/i);
 if(tail){a.firstChild.textContent=i.name.slice(0,tail.index)+' ';a.append(el('span','aSize',tail[1]))}
 if(/^τεμ\.?$/i.test(i.unit))q.classList.add('atUnits');
}
const stockHead=el('div','aHead'),tools=el('div','aTools'),toggle=btn('menu','Φίλτρα και εργαλεία αποθήκης','aIcon',22);
tools.id='atTools';toggle.id='aTBtn';toggle.setAttribute('aria-controls',tools.id);
stockHead.append(el('h3','','Υλικά'),by('sLow'));
by('sRows').before(tools,stockHead);
const actionsLine=by('mpMore').parentElement;
const detailLabel=el('label','atThresholds','Όρια και ελλείψεις ανά υλικό'),expanded=el('input');
expanded.type='checkbox';detailLabel.prepend(expanded);
expanded.onchange=()=>by('sList').classList.toggle('showThresholds',expanded.checked);
tools.append(detailLabel);
by('sReload').innerHTML=pic('hist',20)+'Ανανέωση';actionsLine.prepend(by('sReload'));
tools.append(actionsLine,by('sAssistant'),by('sCSV').parentElement);
by('mpFinder').append(toggle);
function stockTools(on){tools.hidden=!on;toggle.setAttribute('aria-expanded',String(on))}
toggle.onclick=()=>stockTools(tools.hidden);
stockTools(false);
by('sSearch').placeholder='Υλικό ή διάμετρος';
by('mpHistory').innerHTML=pic('hist',22);
by('mpAll').lastChild.textContent='Είδη';
for(const [id,k,txt] of [['sIn','van','Παραλαβή'],['mpOut','use','Κατανάλωση'],['sCount','clip','Απογραφή']]){
 by(id).innerHTML=pic(k,22)+txt;
}
for(const id of ['sSearch','mpAll','mpLow','mpZero','sLow'])by(id).addEventListener('click',()=>{if(by('sAnswer').hidden&&!one('#sAssistant .listening'))stockTools(false)});
watch(by('sAnswer'),()=>{if(!by('sAnswer').hidden)stockTools(true)},{attributes:true,attributeFilter:['hidden']});

// Dates stay directly reachable from the heading. Keep TEST visible even when collapsed.
const dates=[];
function dateUI(id,titleSelector,titleText,content,testId){
 const input=by(id),heading=one(titleSelector),b=el('button','aDay');
 heading.querySelector('h2').textContent=titleText;
 const box=el('div','atDateBox');box.id='at'+id;box.hidden=true;
 heading.after(box);box.append(...content);heading.append(b);b.type='button';
 b.setAttribute('aria-controls',box.id);b.setAttribute('aria-expanded','false');
 b.onclick=()=>{box.hidden=!box.hidden;b.setAttribute('aria-expanded',String(!box.hidden))};
 function refresh(){
  const raw=input.value,test=testId&&by(testId).checked;
  const newLabel=(test?'TEST · ':'')+(raw?stamp(new Date(raw+'T12:00:00Z')):'Ημερομηνία');
  if(b.textContent!==newLabel){b.textContent=newLabel;b.setAttribute('aria-label','Ημερομηνία και επιλογές · '+newLabel);b.classList.toggle('testDay',!!test)}
 }
 dates.push(refresh);input.addEventListener('change',refresh);if(testId)by(testId).addEventListener('change',refresh);
 refresh();return box
}
const [source,,message]=all('#attPanel>.dr-panel'),attTitle=one('#attPanel .att-title'),count=by('attCount');
const ring=el('div','atRing'),stat=el('div','atStat'),legend=el('div'),team=el('small'),reload=by('attReload');
ring.append(count);legend.append(el('strong','','Παρόντες'),team);
attTitle.after(stat);stat.append(ring,legend,reload);glyph(reload,'hist','Ανανέωση παρουσιολογίου',23);
stat.after(by('attStatus'),by('attCancel'));
dateUI('attDate','#attPanel .att-title','Παρουσίες',[source],'attTest');
function ringUpdate(){
 const m=count.textContent.match(/(\d+)\s*\/\s*(\d+)/),n=m?Number(m[2]):0;
 count.dataset.amount=m?m[1]:'—';
 team.textContent=n?'Σε σύνολο '+n+(n===1?' ατόμου':' ατόμων'):'Συνεργείο';
 ring.style.setProperty('--deg',(n?360*Number(m[1])/n:0)+'deg');
}
watch(count,ringUpdate);ringUpdate();
watch(by('attList'),()=>{
 for(const r of all('#attList label')){
  const name=r.querySelector('span').textContent;
  const parts=name.trim().split(/\s+/);
  const initials=parts.slice(0,2).map(p=>p[0]||'').join('').toLocaleUpperCase('el-GR');
  let monogram=el('i','aInitial',initials);monogram.setAttribute('aria-hidden','true');r.prepend(monogram);
 }
});
one('.att-actions').prepend(el('h3','','Συνεργείο'));by('attAll').textContent='Όλοι';by('attNone').textContent='Κανείς';
const attAction=el('div','aActions aAttAction');by('attPanel').append(attAction);
const send=by('attShare'),save=by('attSave');attAction.append(save,send);
send.innerHTML=pic('chat',21)+'Μήνυμα στη Βάνα';send.setAttribute('aria-label','Κοινοποίηση στη Βάνα · Viber');
message.querySelector('h3').textContent='Προεπισκόπηση Viber';
by('attToReport').textContent='Ημερήσια αναφορά';
function attUpdate(){
 save.hidden=!send.disabled;send.hidden=send.disabled;
 by('attStatus').classList.toggle('aQuiet',/^(Αποθηκευμένο παρουσιολόγιο από τη βάση\.|Αποθηκεύτηκε στη βάση\. Έτοιμο για Viber)/.test(by('attStatus').textContent)&&!send.disabled);
}
watch(send,attUpdate,{attributes:true,attributeFilter:['disabled']});watch(by('attStatus'),attUpdate);attUpdate();
// Plan is a single autosaving note. Keep the existing append, undo and backup behavior.
const plan=by('planPanel'),planBar=el('div','aActions aPlan'),editNote=btn('pen','Επεξεργασία πλάνου'),shortcut=el('div','aHead'),when=el('h3'),edit=el('button','','Επεξεργασία');
const pPanel=one('#planPanel>.dr-panel'),dText=one('#planMic + small');
dateUI('planDate','#planPanel .att-title','Πλάνο',[one('#planPanel .plan-date-buttons'),by('planDate')]);
planBar.append(by('planMic'),editNote);plan.append(planBar);
editNote.onclick=edit.onclick=()=>{if(!by('planText').disabled)openPanel(by('planText'),true)};
shortcut.append(when,edit);by('noteDay').before(shortcut);
const extras=el('details','atExtras');extras.append(el('summary','','Εργαλεία σημείωσης'));
by('notePast').before(extras);
extras.append(by('group27'),one('#planPanel .dr-panel .plan-date-buttons'),dText);
function planUI(){
 dates.forEach(f=>f());
 when.textContent=by('planToday').getAttribute('aria-pressed')==='true'?'Σήμερα':by('planTomorrow').getAttribute('aria-pressed')==='true'?'Αύριο':by('noteDay').textContent;
 edit.disabled=editNote.disabled=by('planText').disabled;
}
watch(by('noteDay'),planUI);watch(by('planText'),planUI,{attributes:true,attributeFilter:['disabled']});
watch(by('planTomorrow'),planUI,{attributes:true,attributeFilter:['aria-pressed']});planUI();
// Report. Preview uses current form values only. Original save and mail flow stays separate.
const report=by('drDialog'),[reportDate,words,lines,delivery]=all('#drDialog>.dr-panel');
dateUI('drDate','#drDialog>.dr-head','Αναφορά',[reportDate],'drTest');
const summary=el('div','atStat aReport'),labelReport=el('div'),num=el('small'),ico=el('i');
ico.innerHTML=pic('file',31);labelReport.append(el('strong','','Ημερήσια αναφορά'),num);
summary.append(labelReport,ico);words.before(summary);
const reportBar=el('div','aActions aReportBar'),preview=el('button','atMain'),textKey=btn('pen','Γράψε την αναφορά');
preview.innerHTML=pic('eye',21)+'Προεπισκόπηση';preview.type='button';
textKey.onclick=()=>openPanel(by('drTranscript'),true);reportBar.append(by('drMic'),textKey,preview);report.append(reportBar);
by('drTranscript').setAttribute('aria-label','Κείμενο εργασιών');by('drTranscript').placeholder='Υπαγόρευσε ή γράψε τις εργασίες της ημέρας…';
by('drTranscript').rows=3;by('drSave').textContent='Αποθήκευση αναφοράς';by('drAnalyze').textContent='Ανάλυση κειμένου';
by('drAdd').addEventListener('click',()=>{if(!by('drAdd').disabled)by('drRows').lastElementChild?.scrollIntoView({block:'start'})});
by('drAdd').textContent='Προσθήκη';lines.querySelector('h3').textContent='Εργασίες';
by('drToAtt').textContent='Έλεγχος παρουσιών';delivery.querySelector('h3').textContent='Αποθήκευση και αποστολή';
const review=el('section','atReview'),reviewHead=el('div','aHead'),reviewHide=btn('close','Κλείσιμο προεπισκόπησης'),reviewText=el('div');
reviewHead.append(el('h3','','Προεπισκόπηση'),reviewHide);review.append(reviewHead,reviewText);review.hidden=true;delivery.before(review);
reviewHide.onclick=()=>{review.hidden=true;openPanel(lines)};
// A local shortcut into the existing, editable report draft. Never post or count a task twice on a tap.
const fromField=el('div','atSource'),fromTitle=el('div','aHead'),fromRows=el('div','aLog'),moreField=el('button','','Όλες');
moreField.type='button';fromTitle.append(el('h3','','Από το πεδίο'),moreField);fromField.append(fromTitle,fromRows);
summary.after(fromField);let fullList=false,sourceKey='';
const transcript=by('drTranscript');
function sourceRecords(){
 const selected=by('drDate').value,mode=by('drTest').checked?'TEST':'PRIVATE';
 if(sourceKey!==selected+mode){sourceKey=selected+mode;fullList=false}
 const pool=readHistory().filter(r=>r?.mode===mode&&Array.isArray(r.items)&&Number.isFinite(r.confirmedAt)&&dateKey.format(Number.isFinite(r.capturedAt)&&r.capturedAt>0?r.capturedAt:r.confirmedAt)===selected);
 const items=pool.flatMap(r=>r.items.filter(item=>item&&typeof item.title==='string').map(item=>({r,item})));
 fromField.hidden=!items.length||transcript.disabled||!!one('#drRows .dr-row');
 fromRows.replaceChildren();if(fromField.hidden)return;
 moreField.hidden=items.length<=3;moreField.textContent=fullList?'Λιγότερες':'Όλες ('+items.length+')';
 const present=new Set(transcript.value.split('\n').map(s=>s.trim()));
 for(const {r,item} of items.slice(0,fullList?items.length:3)){
  const b=el('button','aLogItem'),t=el('time','',hm.format(Number.isFinite(r.capturedAt)&&r.capturedAt>0?r.capturedAt:r.confirmedAt)),copy=[r.route,item.title].filter(Boolean).join(' · ');
  b.type='button';b.disabled=present.has(copy);
  b.setAttribute('aria-label',(b.disabled?'Στο κείμενο · ':'Προσθήκη στο κείμενο · ')+copy);
  b.append(workGlyph(item),el('span','',item.title),t);
  t.insertAdjacentHTML('beforeend',pic(b.disabled?'ok':'plus',17));
  b.onclick=()=>{
   if(transcript.disabled||b.disabled)return;
   const appended=(transcript.value.trim()?transcript.value.trimEnd()+'\n':'')+copy;
   if(appended.length>transcript.maxLength){by('drStatus').textContent='Το κείμενο της αναφοράς χωρά έως 6.500 χαρακτήρες.';return}
   transcript.value=appended;transcript.dispatchEvent(new Event('input',{bubbles:true}));editWords.open=true;
   openPanel(transcript)
  };
  fromRows.append(b);
 }
}
moreField.onclick=()=>{fullList=!fullList;sourceRecords()};
for(const id of ['drDate','drTest'])by(id).addEventListener('change',()=>{review.hidden=true;reportState()});

const editWords=el('details','atWords'),capWords=el('summary','','Κείμενο εργασιών');
words.before(editWords);editWords.append(capWords,words);
textKey.onclick=()=>{editWords.open=true;openPanel(transcript,true)};
function reportState(){
 if(report.hidden)return;
 const n=all('#drRows .dr-row').length;
 let totals=n===0?'Νέα αναφορά':n+(n===1?' εργασία':' εργασίες');
 try{
  const cache=JSON.parse(localStorage.getItem('field-engineer.attendance.v1.'+(by('drTest').checked?'test.':'real.')+by('drDate').value));
  if(cache?.dirty)totals+=' · Εκκρεμούν παρουσίες';
  else if(cache?.confirmed&&Array.isArray(cache.present))totals+=' · '+cache.present.length+(cache.present.length===1?' παρών':' παρόντες');
 }catch(_){}
 num.textContent=totals;
 sourceRecords();
 if(!fromField.hidden&&!n&&!transcript.value&&!report.hidden&&sourceKey!==editWords.dataset.last){editWords.open=false;editWords.dataset.last=sourceKey}
 if(!report.hidden&&((fromField.hidden&&!n)||transcript.value.trim()&&!by('drAnalyze').hidden||!by('drRetryAudio').hidden))editWords.open=true;
 if(n&&!by('drSave').disabled&&document.activeElement!==transcript)editWords.open=false;
 reportBar.classList.toggle('hasLines',!!n);
 preview.hidden=!n;preview.disabled=by('drSave').disabled;
 textKey.disabled=by('drTranscript').disabled;
 reportBar.hidden=!by('drAfter').hidden;
 if(!n||preview.disabled)review.hidden=true;
 dates.forEach(f=>f());
}
watch(by('drRows'),()=>{review.hidden=true;reportState()});
for(const id of ['drSave','drAfter','drTranscript','drRetryAudio','drAnalyze'])watch(by(id),reportState,{attributes:true,attributeFilter:['disabled','hidden']});
report.addEventListener('input',()=>{review.hidden=true});
preview.onclick=()=>{
 const cells=all('#drRows .dr-row');
 if(!cells.length)return;
 const header=el('strong','',by('drDate').value.split('-').reverse().join('/')+(by('drTest').checked?' · ΔΟΚΙΜΗ':''));
 reviewText.replaceChildren(header);
 for(const row of cells){
  const sel=row.querySelector('select'),values=[sel?.selectedOptions[0]?.textContent];
  for(const input of row.querySelectorAll('input')){
   if(input.type==='checkbox'){if(input.checked)values.push('εκτίμηση')}
   else if(input.value.trim()){
    const unit=input.type==='number'?(input.closest('label')?.textContent.match(/\(([^)]+)\)/)?.[1]||''):'';
    values.push(input.value.trim()+(unit?' '+unit:''));
   }
  }
  reviewText.append(el('p','',values.join(' · ')));
 }
 review.hidden=false;review.scrollIntoView({block:'start',behavior:'smooth'});
};
reportState();
for(const panel of [report,plan,by('attPanel')])watch(panel,()=>{dates.forEach(f=>f());if(!plan.hidden)planUI();if(!report.hidden)reportState()},{attributes:true,attributeFilter:['hidden']});
by('attToReport').addEventListener('click',reportState);
// Group infrequently used settings. The connection key remains accessible on validation errors.
for(const section of all('#settings>section')){
 const h=section.querySelector('h2');if(!h)continue;
 const wrap=el('details','atSettings'),cap=el('summary','',h.textContent);
 section.before(wrap);wrap.append(cap,section);h.hidden=true;
 if(section.contains(by('key'))){
  wrap.open=!by('keyEdit').hidden;
  watch(by('keyEdit'),()=>{if(!by('keyEdit').hidden)wrap.open=true},{attributes:true,attributeFilter:['hidden']});
 }
 if(section.id==='installPanel'){
  wrap.hidden=section.hidden;
  watch(section,()=>wrap.hidden=section.hidden,{attributes:true,attributeFilter:['hidden']});
 }
}
by('networkSetup').addEventListener('click',()=>{
 const area=by('earth31')||by('network');
 if(area)openPanel(area);
});
function alertLive(){
 const s=by('drStatus');
 if(!report.hidden&&s.textContent&&s.getBoundingClientRect().bottom<0)s.scrollIntoView({block:'start'});
}
watch(by('drStatus'),alertLive);
for(const id of ['drMic','planMic']){
 const target=by(id);
 const decorate=()=>{if(!target.querySelector('svg'))target.insertAdjacentHTML('afterbegin',pic('mic',22))};
 watch(target,decorate);decorate()
}
const feedback=()=>by('noteSave').classList.toggle('aIssue',/^Δεν/.test(by('noteSave').textContent));
watch(by('noteSave'),feedback);feedback();
by('settings').append(by('feIcon271'));
mic.setAttribute('aria-label','Υπαγόρευση εργασιών');
watch(by('micTitle'),()=>mic.setAttribute('aria-label',mic.classList.contains('listening')?'Τέλος υπαγόρευσης':'Υπαγόρευση εργασιών'));
by('sSearch').setAttribute('aria-label','Αναζήτηση υλικού ή διαμέτρου');
by('planText').setAttribute('aria-label','Πλάνο ημέρας');
by('settingsBtn').setAttribute('aria-haspopup','dialog');
watch(by('settings'),()=>{
 if(by('settings').open&&!by('keyEdit').hidden&&by('keyStatus').dataset.state==='error')openPanel(by('key'),true);
},{attributes:true,attributeFilter:['open']});
window.Atlas={update,gps,history,partFor,stockLine,readied};
document.documentElement.classList.add('atlas');
history();update();gps();
})();

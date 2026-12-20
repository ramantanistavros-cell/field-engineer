(()=>{'use strict';
const q=id=>document.getElementById(id),make=(tag,txt)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;return a};
const mic='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8"/></svg>';
document.querySelector('.hero').insertAdjacentHTML('afterend','<div id="mpDock"><button id="pcOpen" aria-haspopup="dialog"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3Q10 12 1 13Q10 14 10 23Q11 14 20 13Q11 12 10 3ZM19 1V7M16 4H22"/></svg>Ρώτησε για το έργο</button><button type="button" id="mpVoice" aria-label="Φωνητική ερώτηση στον βοηθό">'+mic+'</button></div>');
const d=make('dialog');d.id='pc';document.body.append(d);
d.setAttribute('aria-labelledby','pcTitle');
d.innerHTML=`<div class="pcBar"><div><strong id="pcTitle">Βοηθός έργου</strong><small id="pcMode"></small></div><button id="pcNew">Νέα συζήτηση</button><button id="pcClose" aria-label="Κλείσιμο" autofocus>×</button></div>
<div id="pcFeed" role="log"><div id="pcIntro"><h2>Τι θέλεις να ελέγξεις;</h2><p>Γράψε ή μίλησε. Οι απαντήσεις δεν αλλάζουν τις καταχωρίσεις σου.</p>
<button>Ποια υλικά τελειώνουν;</button><button>Ποιες βάνες μπορώ να κατασκευάσω;</button><button>Πόσες μούφες Φ63 έχω;</button><button>Πόσα μεροκάματα καταγράφηκαν αυτόν τον μήνα;</button><button>Τι άλλαξε στον χάρτη Google Earth;</button><button>Τι δείχνει το σχέδιο του εκκενωτή;</button></div><div id="pcLog"></div></div>
<div id="pcPanel" hidden><div class="pcBar"><b>Αρχεία έργου</b><button id="pcRefresh">Ανανέωση</button><button id="pcDone">Έτοιμο</button></div><div id="pcFiles"></div></div>
<div id="pcFooter"><div id="pcStatus" role="status"></div><div class="pcBar"><button id="pcPick">Αρχεία · Αυτόματα</button><button id="memBtn34">Μνήμη</button><button id="pcCancel" hidden>Ακύρωση</button></div>
<div id="pcWrite"><textarea rows="1" id="pcText" maxlength="1600" aria-label="Ερώτηση" placeholder="Γράψε μια ερώτηση…"></textarea><button id="pcTalk" aria-label="Μίλησε">${mic}</button><button id="pcSend" aria-label="Αποστολή" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></div>
<small>Στην OpenAI στέλνονται η ερώτηση, τυχόν ήχος, σχετική μνήμη, ιστορικό και πηγές. Το web χρεώνεται χωριστά.</small></div>`;
const test=()=>q('demoMode').getAttribute('aria-pressed')==='true'?'1':'0';
let mode='',waiting=null,history=[],selected=[],busy=false,rec=null,timer,token=0;
const frame=make('iframe');frame.name='projectFrame';frame.hidden=true;frame.referrerPolicy='no-referrer';document.body.append(frame);
function request(action,fields={}){
 return new Promise((resolve,reject)=>{
 const key=q('key').value.trim(),nonce=crypto.randomUUID();
 if(waiting||!navigator.onLine||!/^[a-f0-9]{64}$/i.test(key))return reject(Error('Χρειάζεται σύνδεση και έγκυρο κλειδί στις Ρυθμίσεις.'));
 const form=make('form');form.method='POST';form.target=frame.name;form.action=q('entry').action;form.hidden=true;
 waiting={action,nonce,resolve,reject,timeout:setTimeout(()=>{waiting=null;reject(Error('Η απάντηση καθυστέρησε. Δοκίμασε με μικρότερη περίοδο ή ένα αρχείο.'))},300000)};
 try{for(const [name,value] of Object.entries({action,drNonce:nonce,key,voiceOptIn:window.voiceFlag26(),test:mode,...fields})){const i=make('input');i.type='hidden';i.name=name;i.value=value;form.append(i)}document.body.append(form);form.submit()}
 catch(e){clearTimeout(waiting.timeout);waiting=null;reject(e)}finally{form.remove()}
 })
}
window.addEventListener('message',e=>{
 if(!waiting)return;
 const d=e.data;
 try{const u=new URL(e.origin);if(u.protocol!=='https:'||!(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com')))return;
 let source=e.source,ok=false;for(let i=0;i<8&&source;i++){if(source===frame.contentWindow){ok=true;break}if(source.parent===source)break;source=source.parent}if(!ok)return}catch{return}
 if(d?.type!=='field-engineer-daily-v1'||d.nonce!==waiting.nonce||d.action!==waiting.action)return;
 const w=waiting;waiting=null;clearTimeout(w.timeout);if(d.usage)showUsage25(d.usage);d.ok?w.resolve(d):w.reject(Object.assign(Error(d.message||'Σφάλμα σύνδεσης'),{code:d.code}))
});
async function stockWav(blob){
 const ctx=new OfflineAudioContext(1,1,16000);
 const buf=await ctx.decodeAudioData(await blob.arrayBuffer());
 const samples=buf.getChannelData(0),len=samples.length*2;
 if(!len||len>3200000)throw Error('Δοκίμασε συντομότερη υπαγόρευση.');
 const v=new DataView(new ArrayBuffer(44+len));
 const str=(i,s)=>Array.from(s).forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));
 const n=(i,x)=>v.setUint32(i,x,true),h=(i,x)=>v.setUint16(i,x,true);
 str(0,'RIFF');n(4,len+36);str(8,'WAVEfmt ');n(16,16);h(20,1);h(22,1);n(24,16000);n(28,32000);h(32,2);h(34,16);str(36,'data');n(40,len);
 samples.forEach((s,j)=>v.setInt16(44+2*j,Math.round(Math.max(-1,Math.min(1,s))*32767),true));
 let b='',bytes=new Uint8Array(v.buffer);
 for(let j=0;j<bytes.length;j+=16384)b+=String.fromCharCode(...bytes.subarray(j,j+16384));
 return btoa(b)
}
const feed=q('pcFeed'),log=q('pcLog'),box=q('pcText'),talk=q('pcTalk'),panel=q('pcPanel'),status=s=>q('pcStatus').textContent=s;
function update(){
 const writing=!!box.value.trim();
 box.disabled=busy||!!rec;talk.hidden=writing;talk.disabled=busy;
 q('pcSend').hidden=!writing;q('pcCancel').hidden=!rec;
 for(const el of d.querySelectorAll('button:not(#pcClose,#pcTalk,#pcCancel,.voice31 button)'))el.disabled=busy||!!rec;
 q('pcPick').textContent='Αρχεία · '+(selected.length||'Αυτόματα');q('pcPick').hidden=mode==='1'||!!rec;
 q('pcNew').hidden=!log.childNodes.length;
 q('memBtn34').hidden=mode!=='0'||!!rec||['docs','stock','web'].includes(level.value);
 if(google34.length)q('pcPick').textContent='Πηγές · '+(google34.length+selected.length);
 for(const el of d.querySelectorAll('#pcFiles input,#mem34 textarea,#mem34 select'))el.disabled=busy||!!rec;
 level.disabled=busy||!!rec;meter.hidden=!!rec;
 const noAI=['docs','stock'].includes(level.value);
 if(level.value==='web')q('pcPick').hidden=true;
 if(noAI){talk.hidden=true;q('pcPick').hidden=true}
 level.querySelector('[value=web]').disabled=mode==='1';if(mode==='1')level.querySelector('[value=docs]').disabled=true;else level.querySelector('[value=docs]').disabled=false;
 box.placeholder=noAI?'Γράψε την ερώτησή σου…':'Γράψε μια ερώτηση…';
 box.style.height='auto';box.style.height=Math.min(110,box.scrollHeight+2)+'px'
}
function reset(){google34=[];mem.hidden=true;book34=null;pendingNote34=null;log.replaceChildren();q('pcIntro').hidden=false;history=[];selected=[];box.value='';panel.hidden=true;q('pcFiles').replaceChildren();status('');update()}
q('pcOpen').onclick=()=>{if(mode!==test()){if(busy)return alert('Περίμενε την προηγούμενη απάντηση.');mode=test();level.value='standard';reset();restore25()}
 q('pcMode').textContent=mode==='1'?'Δοκιμή · Χωρίς τεύχη':'GPT-6 Luna · High';
 d.showModal();fit();update();feed.scrollTop=feed.scrollHeight};
q('mpVoice').onclick=()=>{
 q('pcOpen').click();
 if(!d.open||busy||rec)return;
 if(box.value.trim()){status('Έχεις ήδη γράψει ερώτηση. Στείλε τη ή καθάρισέ τη για να μιλήσεις.');return}
 if(!talk.hidden)talk.click();else box.focus()
};
q('pcClose').onclick=()=>{google34=[];mem.hidden=true;panel.hidden=true;cancel();d.close()};d.oncancel=e=>{if(!mem.hidden){e.preventDefault();if(!busy)q('back34').click();return}google34=[];panel.hidden=true;cancel()};
q('pcNew').onclick=()=>{if(confirm('Να καθαριστεί η τρέχουσα συνομιλία;')){reset();persist25()}};
box.oninput=update;box.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask()}};
q('pcSend').onclick=()=>ask();
for(const el of d.querySelectorAll('#pcIntro button'))el.onclick=()=>{box.value=el.textContent;ask()};
function link(name,url){const a=make('a',name);if(/^https:\/\/(drive|docs)\.google\.com\//.test(url)){a.href=url;a.rel='noopener noreferrer';a.target='_blank'}return a}
q('pcDone').onclick=()=>panel.hidden=true;
q('pcPick').onclick=()=>{if(!panel.hidden)panel.hidden=true;else catalog()};
q('pcRefresh').onclick=catalog;
q('openDocs210').onclick=()=>{
 if(test()==='1')return alert('Επίλεξε Εργοτάξιο στις Ρυθμίσεις για τα ιδιωτικά αρχεία.');
 q('closeSettings').click();q('pcOpen').click();if(d.open)catalog()
};
async function catalog(){
 if(busy||rec||mode==='1')return;
 busy=true;update();status('Αναζήτηση αρχείων…');
 try{
 const {chat:r}=await request('project-files-v1'),area=q('pcFiles');
 area.replaceChildren();panel.hidden=false;optional34(area,r.google34||[]);
 if(r.folder)area.append(link('＋ Προσθήκη στο Google Drive',r.folder),make('p','Στο Drive πάτησε + → Μεταφόρτωση. Επίστρεψε εδώ και πάτησε Ανανέωση. Για αυτόματη αναζήτηση άφησε την επιλογή κενή ή διάλεξε έως 3 αρχεία και πάτησε Έτοιμο.'));
 else if(!r.files.length)area.append(make('p','Εκτέλεσε μία φορά το prepareProjectChat στο Apps Script για να συνδέσεις τα τεύχη.'));
 if(r.folder&&!r.files.length)area.append(make('p','Ο φάκελος είναι κενός. Πρόσθεσε το πρώτο PDF.'));selected=selected.filter(id=>r.files.some(x=>x.id===id));
 const search=make('input'),summary=make('p'),results=make('div'),more=make('button','Περισσότερα');
 search.type='search';search.placeholder='Αναζήτηση σε '+r.files.length+' αρχεία';search.setAttribute('aria-label','Αναζήτηση τευχών');
 search.style.cssText='width:100%;height:46px;margin-bottom:8px;padding:8px;border-radius:12px';
 area.append(search,summary,results,more);
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ς/g,'σ');
 let limit=40;
 function show(){
 results.replaceChildren();
 const terms=clean(search.value).split(/\s+/).filter(Boolean);
 const hits=r.files.filter(f=>terms.every(t=>clean((f.archive?'Αγία Τριάδα ':'')+f.name).includes(t)));
 summary.textContent=hits.length+' αποτελέσματα · ΑΤ = φάκελος Αγίας Τριάδας · έως 3 επιλογές';
 more.hidden=hits.length<=limit;
 for(const f of hits.slice(0,limit)){
 const label=make('label'),check=make('input');check.type='checkbox';check.checked=selected.includes(f.id);
 check.onchange=()=>{if(check.checked&&selected.length>=3){check.checked=false;status('Έως 3 αρχεία.');return}
 selected=check.checked?[...selected,f.id]:selected.filter(id=>id!==f.id);status('');update()};
 label.append(check,make('span',f.name+(f.manual?' · Μόνο σύνδεσμος':'')));results.append(label)}
 }
 search.oninput=()=>{limit=40;show()};more.onclick=()=>{limit+=40;show()};show();
 status(r.warnings.join(' '))
 }catch(e){status(e.message)}finally{busy=false;update()}
}
const health=make('section'),readHealth=make('button','Έλεγχος αντιγράφων και χώρου'),outHealth=make('div'),offline=make('button','Λήψη πλάνου και οδεύσεων');
health.id='feHealth';health.append(make('h2','Δεδομένα έργου'),readHealth,outHealth,offline);
q('installPanel').before(health);
const mapBox=make('section'),mapCheck=make('button','Έλεγχος χάρτη και φακέλου'),mapStatus=make('div'),applyMap=make('button','Χρήση οδεύσεων στο GPS');
mapBox.id='earth31';mapStatus.setAttribute('role','status');applyMap.hidden=true;
mapBox.append(make('h2','Google Earth'),make('p','Το AI διαβάζει την τελευταία εισαγωγή. Έλεγξε αν έχει επιβεβαιωθεί η τελευταία αλλαγή. Χωρίς ενεργό συγχρονισμό χρειάζεται εξαγωγή KML.'),mapCheck,mapStatus,applyMap);
health.before(mapBox);
let mapData;
mapCheck.onclick=async()=>{
 if(test()==='1'||busy||waiting||rec)return mapStatus.textContent='Χρειάζεται λειτουργία Εργοτάξιο και ολοκλήρωση της προηγούμενης ενέργειας.';
 mapCheck.disabled=true;applyMap.hidden=true;mapStatus.textContent='Έλεγχος εξαγωγών…';
 try{
  const {earth:s}=await request('earth-v31',{test:'0'});
  if(!s||test()==='1')throw Error('Έλεγξε την έκδοση Apps Script και τη λειτουργία.');
  mapData=s;
  mapStatus.replaceChildren(make('p',s.stamp+' · '+s.points+' σημεία · '+s.routes.length+' οδεύσεις'),link('Άνοιγμα ιδιωτικού φακέλου εισαγωγών',s.folder));
  if(s.modified)mapStatus.append(make('p','Τροποποίηση Earth · '+new Date(s.modified).toLocaleString('el-GR')));
  if(s.warning)mapStatus.append(make('aside',s.warning));
  for(const h of s.history.slice(0,5))mapStatus.append(make('p',h.stamp+' · +'+h.added+' / −'+h.deleted+' · '+h.edited+' αλλαγές'));
  applyMap.hidden=!s.routes.length
 }catch(e){mapStatus.textContent=e.message}finally{mapCheck.disabled=false}
};
applyMap.onclick=()=>{
 if(test()==='1'||!mapData||!confirm('Αντικατάσταση των οδεύσεων GPS στη συσκευή με την τελευταία εισαγωγή;'))return;
 try{window.applyEarth31(mapData.routes);mapStatus.append(make('p','Ενημερώθηκαν οι οδεύσεις της συσκευής.'))}catch(e){mapStatus.append(make('aside',e.message))}
};

outHealth.setAttribute('role','status');
readHealth.onclick=async()=>{
 if(busy||rec||waiting)return;
 if(test()==='1'){outHealth.textContent='Ο έλεγχος είναι διαθέσιμος στο Εργοτάξιο.';return}
 readHealth.disabled=true;outHealth.textContent='Έλεγχος…';
 try{
  const {health:h}=await request('health-v24',{test:'0'});
  if(h?.version!=='0.34.0')throw Error('Ενημέρωσε την υπάρχουσα ανάπτυξη του Apps Script.');
  const mb=n=>Math.floor(n/1000000).toLocaleString('el-GR')+' MB';
  outHealth.replaceChildren(make('p','Σύνδεση · '+h.version+' · '+h.records+' τεχνικά αρχεία'),make('p',h.space.free==null?'Δεν επιβεβαιώθηκε το όριο Drive.':'Drive · διαθέσιμα '+mb(h.space.free)),make('p',h.active?'Ημερήσιο αντίγραφο · ενεργοποιήθηκε':'Για αυτόματα αντίγραφα εκτέλεσε startDailyBackups στο Apps Script.'),make('p',h.last?'Τελευταίος έλεγχος αντιγράφου · '+new Date(h.last).toLocaleString('el-GR'):'Δεν έχει επαληθευτεί ακόμη αντίγραφο.'));
  if(h.error||h.space.free!=null&&h.space.free<50000000){const warn=make('p',h.error||'Χαμηλός διαθέσιμος χώρος. Έλεγξε το Drive πριν ανεβάσεις φωτογραφίες.');warn.style.color='#ffc68a';outHealth.append(warn)}
  if(h.folder)outHealth.append(link('Άνοιγμα αντιγράφων',h.folder));
  outHealth.append(link('Διαχείριση χώρου Drive','https://drive.google.com/drive/quota'));
  if(h.duplicates?.length){
   const det=make('details');det.append(make('summary','10 ελεγμένα αντίγραφα · 576,6 MB'),make('p','Έλεγχος 15/12/2026. Φύλαξε δικό σου αντίγραφο πριν αφαιρέσεις οτιδήποτε. Τα κοινόχρηστα μπορεί να πάψουν να είναι διαθέσιμα.'));
   for(const [size,id,src,name] of h.duplicates)det.append(make('p',name.split('/').pop()+' · '+mb(size)),link('Ιδιωτικό αντίγραφο','https://drive.google.com/open?id='+id),link('Κοινόχρηστο πρωτότυπο','https://drive.google.com/open?id='+src));
   outHealth.append(det)
  }
 }catch(e){outHealth.textContent=e.message}finally{readHealth.disabled=false}
};
offline.onclick=()=>{try{
 const body={created:new Date().toISOString(),notes:window.FEPlan.notes(),network:JSON.parse(localStorage.getItem('field-engineer.private.network.v1')||'null')};
 const a=make('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(body)],{type:'application/json'}));a.download='Field_local_'+body.created.slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}catch(e){outHealth.textContent='Η εξαγωγή απέτυχε. Έλεγξε πλάνο και οδεύσεις.'}};

const pref25=make('section');pref25.id='pref25';
pref25.innerHTML='<h2>Προσωπικός βοηθός</h2><p>Οι οδηγίες σου μένουν σε αυτή τη συσκευή. Στέλνονται με τις ερωτήσεις AI στο έργο και την ανάλυση AI υλικών. Μη γράφεις κωδικούς.</p><textarea id="memory25" maxlength="1600" rows="4" placeholder="Ονόματα, ορολογία και διορθώσεις για τις επόμενες ερωτήσεις" aria-label="Μνήμη βοηθού"></textarea><label><input id="keep25" type="checkbox"> Συνέχεια ιστορικού στη συσκευή · 5 τελευταίες ερωτήσεις</label><label><input id="arch34" type="checkbox"> Ανάκληση από έως 40 προηγούμενες ερωτήσεις στη συσκευή, όταν ζητώ παλιότερη συζήτηση</label><button id="save25">Αποθήκευση προτιμήσεων</button><button id="mOpen34">Μνήμη έργου</button><button id="wipe25">Διαγραφή ιστορικού βοηθού</button><p role="status" id="prefStatus25"></p>';
health.after(pref25);
const read25=(k,b)=>{try{return JSON.parse(localStorage.getItem('fe25.'+k))??b}catch(_){return b}};
let prefs=read25('prefs',{text:'',keep:false});
q('memory25').value=prefs.text||'';q('keep25').checked=!!prefs.keep;q('arch34').checked=!!prefs.archive;
function clear25(){localStorage.removeItem('fe25.history')}
q('save25').onclick=()=>{try{
 const next={text:q('memory25').value.trim(),keep:q('keep25').checked,archive:q('arch34').checked};
 if(!next.archive)localStorage.removeItem('fe25.archive34');
 if(!next.keep)clear25();
 localStorage.setItem('fe25.prefs',JSON.stringify(next));prefs=next;
 q('prefStatus25').textContent='Οι προτιμήσεις αποθηκεύτηκαν.'
}catch(_){q('prefStatus25').textContent='Αποτυχία αποθήκευσης. Έλεγξε τον χώρο του κινητού.'}};
q('wipe25').onclick=()=>{if(confirm('Να διαγραφεί το αποθηκευμένο ιστορικό του βοηθού από τη συσκευή;')){try{clear25();localStorage.removeItem('fe25.archive34');reset();q('prefStatus25').textContent='Το ιστορικό διαγράφηκε.'}catch(_){q('prefStatus25').textContent='Δεν διαγράφηκε το ιστορικό.'}}};
const tools25=make('div');tools25.id='tools25';
tools25.innerHTML='<select id="level25" aria-label="Λειτουργία βοηθού"><option value="standard">Luna · Αυτόματο web</option><option value="private">Luna · Χωρίς web</option><option value="web">Μόνο διαδίκτυο</option><option value="docs">Τεύχη χωρίς AI</option><option value="stock">Αποθήκη χωρίς AI</option></select><button id="limit25">Όρια εφαρμογής</button>';
q('pcStatus').after(tools25);
const level=q('level25'),meter=q('limit25');
let last25=null;
function showUsage25(v){if(!v)return;last25=v;meter.textContent='Υπόλοιπο '+v.dayLeft+'/80 · '+v.minuteLeft+'/6';meter.title='Κλήσεις εφαρμογής ανά ημέρα και ανά λεπτό';meter.style.color=(v.dayLeft<10||v.minuteLeft<2)?'#ffd199':'#a9d8ff'}
function usageText25(u){
 const when=ms=>new Date(ms).toLocaleTimeString('el-GR',{hour:'2-digit',minute:'2-digit'});
 return (u.web?'Διαδίκτυο · '+u.web.used+'/'+u.web.limit+' προσπάθειες αυτόν τον μήνα. ':'')+'Όρια εφαρμογής · απομένουν '+u.dayLeft+' κλήσεις σήμερα και '+u.minuteLeft+' αυτό το λεπτό. Ανανέωση στις '+when(u.resetDay)+' και '+when(u.resetMinute)+'. Η αναζήτηση μπορεί να προσθέσει μία κλήση AI και χρέωση web. Το υπόλοιπο της OpenAI είναι ξεχωριστό.'
}
meter.onclick=async()=>{if(busy||rec)return;busy=true;update();try{const u=(await request('usage-v25')).usage;if(!u)throw Error('Ενημέρωσε το Apps Script.');showUsage25(u);status(usageText25(u))}catch(e){status(e.message)}finally{busy=false;update()}};
level.onchange=()=>{
 const local=['docs','stock'].includes(level.value);
 if(local||level.value==='web'){google34=[];selected=[];panel.hidden=true}
 status(({web:'Μόνο δημόσια ερώτηση. Έλεγξε το κείμενο πριν σταλεί.',private:'Χωρίς διαδικτυακή αναζήτηση.',docs:'Γράψε όρο ή κωδικό. Αναζήτηση σε 18 αρχεία χωρίς OpenAI.',stock:'Γράψε υλικό ή «ελλείψεις». Ανάγνωση υπολοίπων χωρίς OpenAI.'})[level.value]||'Χρέωση API σύμφωνα με τις ρυθμίσεις του έργου.');
 update()
};

// Μνήμη ιδιωτικού έργου · η επιβεβαίωση περνά από το ίδιο αυθεντικοποιημένο κανάλι.
const mem=make('div'),labels34={terms:'Ορολογία',people:'Πρόσωπα',style:'Προτιμήσεις',project:'Σημείωση έργου'};
mem.id='mem34';mem.hidden=true;
mem.innerHTML='<div class="m34row"><button id="back34">‹ Συζήτηση</button><button id="load34">Ανανέωση</button></div><h2>Μνήμη έργου</h2><p id="mHint34">Στις επόμενες συζητήσεις το Luna λαμβάνει σχετικές σημειώσεις. Πρόσωπα και ορολογία βοηθούν και στην υπαγόρευση. Οι σημειώσεις είναι κοινές για όσους έχουν το κλειδί του έργου.</p><div id="state34" role="status"></div><div id="mEditor34" hidden><div class="m34row"><select id="category34" aria-label="Κατηγορία σημείωσης"><option value="terms">Ορολογία</option><option value="people">Πρόσωπα</option><option value="style">Προτιμήσεις</option><option value="project">Σημείωση έργου</option></select><button id="pause34">Παύση</button></div><textarea rows="3" maxlength="240" id="note34" aria-label="Νέα σημείωση" placeholder="Όταν λέω … εννοώ …"></textarea><div class="m34row"><button id="save34">Αποθήκευση</button><button id="cancel34" hidden>Ακύρωση</button></div><small>Χωρίς κωδικούς, τηλέφωνα ή πρόσκαιρα υπόλοιπα. Η διαγραφή μνήμης και η διαγραφή ιστορικού γίνονται χωριστά.</small><h3 id="count34"></h3><div id="list34"></div><button id="wipe34">Διαγραφή όλων των σημειώσεων</button></div>';
panel.after(mem);
let book34=null,edit34='',pendingNote34=null,google34=[];
const open34=(draft=null)=>{
 if(busy||rec||waiting||test()!=='0'||mode!=='0')return;
 panel.hidden=true;mem.hidden=false;mem.scrollTop=0;update();
 pendingNote34=draft;edit34='';q('mEditor34').hidden=true;q('note34').value='';q('category34').value='terms';q('cancel34').hidden=true;
 q('save34').textContent='Αποθήκευση';
 sync34('list')
};
function draw34(){
 const a=q('list34');a.replaceChildren();
 const count=book34.items.length;q('count34').textContent='Σημειώσεις · '+count;
 q('pause34').textContent=book34.on?'Παύση':'Συνέχεια';q('wipe34').hidden=!count;
 for(const x of book34.items){
  const card=make('article'),bar=make('div'),fix=make('button','Αλλαγή'),del=make('button','Διαγραφή');bar.className='m34row';
  card.append(make('small',labels34[x.kind]+' · '+x.date),make('p',x.text),bar);bar.append(fix,del);a.append(card);
  fix.onclick=()=>{pendingNote34=null;edit34=x.id;q('category34').value=x.kind;q('note34').value=x.text;q('cancel34').hidden=false;q('save34').textContent='Ενημέρωση';mem.scrollTop=0;q('note34').focus()};
  del.onclick=()=>{if(confirm('Να αφαιρεθεί αυτή η σημείωση από τη μνήμη του έργου;'))sync34('remove',x.id)}
 }
}
function empty34(){edit34='';q('note34').value='';q('cancel34').hidden=true;q('save34').textContent='Αποθήκευση'}
async function sync34(op,itemId=''){
 if(busy||rec||waiting||test()!=='0'||mode!=='0')return;
 const mark=q('state34');busy=true;update();mark.textContent=op==='list'?'Ανάγνωση μνήμης…':'Αποθήκευση…';mem.scrollTop=0;
 const saving=op==='save',close=!!pendingNote34&&saving&&!itemId;
 try{
  const args={op,rev:String(book34?.rev??0),approve:op==='list'?'':'yes',itemId};
  if(saving){args.kind=q('category34').value;args.note=q('note34').value.trim();if(!args.note)throw Error('Γράψε πρώτα μια σημείωση.')}
  const r=await request('memory-v34',args);
  if(!Array.isArray(r.book?.items)||test()!=='0'||mode!=='0')throw Error('Έλεγξε τη λειτουργία Εργοτάξιο και το Apps Script 0.34.0.');
  book34=r.book;q('mEditor34').hidden=false;
  if(op==='list'&&pendingNote34&&!q('note34').value){q('note34').value=pendingNote34.text||'';q('category34').value=pendingNote34.kind||'terms'}
  if(op==='list'&&edit34&&!book34.items.some(x=>x.id===edit34))empty34();
  if(saving||op==='clear'||op==='remove'&&itemId===edit34)empty34();
  draw34();
  mark.textContent=!book34.on?'Η χρήση της μνήμης είναι σε παύση.':saving?'Η σημείωση αποθηκεύτηκε.':op==='clear'||op==='remove'?'Η μνήμη ενημερώθηκε.':'Η μνήμη είναι ενεργή.';
  if(close){
   const target=pendingNote34.target;
   if(target){target.replaceChildren(make('small',book34.on?'✓ Αποθηκεύτηκε στη μνήμη έργου':'Αποθηκεύτηκε · η μνήμη είναι σε παύση'))}
   pendingNote34=null;mem.hidden=true
  }
 }catch(e){mark.textContent=e.message+(op==='list'?' Χρειάζεται και το Code.gs της 0.34.0.':'')}
 finally{busy=false;update()}
}
q('memBtn34').onclick=()=>open34();
q('back34').onclick=()=>{pendingNote34=null;mem.hidden=true;update()};
q('cancel34').onclick=()=>{empty34();pendingNote34=null};
q('load34').onclick=()=>sync34('list');
q('save34').onclick=()=>sync34('save',edit34);
q('pause34').onclick=()=>sync34(book34.on?'pause':'resume');
q('wipe34').onclick=()=>{if(confirm('Να διαγραφούν όλες οι σημειώσεις του έργου για όλες τις συσκευές; Η συνομιλία και το τοπικό ιστορικό παραμένουν.'))sync34('clear')};
q('mOpen34').onclick=()=>{
 if(test()!=='0')return alert('Η μνήμη είναι διαθέσιμη στο Εργοτάξιο.');
 if(busy||waiting||rec)return alert('Περίμενε την τρέχουσα ενέργεια.');
 q('closeSettings').click();q('pcOpen').click();open34()
};
function remember34(a,r){
 if(mode!=='0'||!['standard','private'].includes(level.value)||google34.length||r.noHistory&&!r.suggestion)return;
 const s=r.suggestion;
 const card=make('div'),btn=make('button',s?'Έλεγχος και αποθήκευση':'Προσθήκη διόρθωσης');
 card.className='remember34';
 if(s){card.append(make('small','Πρόταση μνήμης · '+(labels34[s.kind]||'Σημείωση')),make('p',s.text))}
 btn.onclick=()=>open34({text:s?.text||'',kind:s?.kind||'terms',target:card});
 card.append(btn);a.append(card)
}
function optional34(area,enabled){
 google34=google34.filter(t=>enabled.includes(t));
 if(!enabled.length)return;
 const details=make('details');details.append(make('summary','Gmail και Ημερολόγιο · για μία ερώτηση'),make('small','Μόνο στοιχεία με σήμανση FE-ERGO. Η χρήση απενεργοποιεί το web και το ιστορικό για αυτή την ερώτηση.'));
 for(const k of enabled){
  const label=make('label'),x=make('input');x.type='checkbox';x.checked=google34.includes(k);
  label.append(x,make('span',k==='mail'?'Gmail · τίτλοι και αποσπάσματα':'Ημερολόγιο · τίτλοι και ώρες'));details.append(label);
  x.onchange=()=>{google34=enabled.filter(t=>t===k?x.checked:google34.includes(t));update()}
 }
 area.append(details)
}
function pairs34(){
 const a=read25('archive34',[]);return Array.isArray(a)?a.filter(x=>x&&typeof x.user==='string'&&typeof x.answer==='string'&&typeof x.date==='string').slice(-40):[]
}
function record34(r){
 if(mode!=='0'||!prefs.archive||r.noHistory||r.suggestion||/[a-z0-9_-]{30,}|@|\d{9,}|κωδικ|password|token/i.test(r.question+' '+r.answer))return;
 try{const a=pairs34();a.push({date:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Athens'}),user:r.question.slice(0,850),answer:r.answer.slice(0,950)});localStorage.setItem('fe25.archive34',JSON.stringify(a.slice(-40)))}catch(_){status('Δεν αποθηκεύτηκε η συζήτηση στη συσκευή.')}
}
function recall34(question){
 if(!prefs.archive||mode!=='0')return [];
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ς/g,'σ').replace(/ν(?=\d)/g,'n');
 const q=norm(question);
 if(!/ειχαμε πει|τι μου ειπεσ|θυμασαι|θυμησου|ειχα πει|λεγαμε|ειπαμε|παλια συζητ|προηγουμεν.*συζητ|συγκρινε.*συζητ|μιλησαμ/.test(q))return [];
 const terms=q.match(/[α-ωa-z0-9]+/g)?.filter(x=>/\d/.test(x)||x.length>=4&&!/ειχα|ειπε|συζητ|ειπα|μιλησ|λεγαμε|θυμασαι|θυμησου|προηγου|παλια/.test(x)).map(x=>x.length>5&&!/\d/.test(x)?x.slice(0,-2):x)||[];
 return pairs34().reverse().map(x=>{
  const t=norm(x.user+' '+x.answer).match(/[α-ωa-z0-9]+/g)||[];
  return {x,score:terms.filter(w=>t.some(k=>/\d/.test(w)?k===w:k.startsWith(w))).length}
 }).filter(r=>r.score||!terms.length).sort((a,b)=>b.score-a.score).slice(0,3).map(a=>a.x)
}


window.feMemory25=()=>prefs.text||'';
function persist25(){
 if(mode!=='0'||!prefs.keep)return;
 try{localStorage.setItem('fe25.history',JSON.stringify(history))}catch(_){status('Δεν αποθηκεύτηκε το ιστορικό στη συσκευή.')}
}
function restore25(){
 if(mode!=='0'||!prefs.keep)return;
 const rows=read25('history',[]);
 if(!Array.isArray(rows)||!rows.every(x=>x&&typeof x.text==='string'&&['user','assistant'].includes(x.role)))return;
 history=rows.slice(-10);
 if(history.length){q('pcIntro').hidden=true;log.append(make('small','Ιστορικό συσκευής · παλιές απαντήσεις'));for(const x of history){const t=make('div',x.text);t.className=x.role==='user'?'pcMe':'pcAnswer';log.append(t)}}
}
async function send25(args){
 if(level.value==='docs')return request('docs-v25',{question:args.question});
 if(level.value==='stock'){
  const r=await request('stock-get-v1',{checkBatch:''});
  if(!Array.isArray(r.stock?.items))throw Error('Δεν διαβάστηκε η αποθήκη.');
  return {chat:{question:args.question,answer:window.feStockRead25(args.question,r.stock.items).join('\n'),engine:'Υπόλοιπα χωρίς AI',warnings:[],links:[],sources:[]}}
 }
 
 if(!google34.length){
  if(args.audio){
   const t=await request('daily-transcribe-v1',{audio:args.audio,mime:'audio/wav',stockContext:'1'});
   if(!t.transcript?.trim())throw Error('Δεν ακούστηκε η ερώτηση.');
   args.question=t.transcript.trim();delete args.audio;
  }
  if(level.value==='web'){
   if(mode==='1')throw Error('Η αναζήτηση web είναι κλειστή στη δοκιμή.');
   const query=prompt('Δημόσια αναζήτηση με χρέωση. Αφαίρεσε ονόματα και ιδιωτικά στοιχεία.',args.question);
   if(!query?.trim())throw Error('Ακυρώθηκε η αναζήτηση.');
   return request('project-chat-v1',{question:query.trim(),web29:'only'});
  }
  const check=selected.length?null:/θυμ[αάήη]|συζ[ηή]τ|προτιμ|δι[οό]ρθωση|[οό]ταν|εννο[ωώ]|μν[ηή]μη|λ[εέ]ω|ειπ[αά]με|φλ[άα]ντ|φλ[αά]τζ|[εέ]γκριση|σ[υύ]γκρι|διαστα[υύ]ρ|οικονομ|χ[αά]ρτ|earth|kml|kmz|σημε[ιί]|κ[οό]μβ|οδε[υύ]σ|σημει[ωώ]/iu.test(args.question)?null:window.feValves28(args.question);
  if(!selected.length&&check){
   const answer=check===true?window.feValves28(args.question,(await request('stock-get-v1',{checkBatch:''})).stock?.items):check;
   if(!Array.isArray(answer)||mode!==test())throw Error('Έλεγξε τη λειτουργία και τη σύνδεση αποθήκης.');
   return {chat:{question:args.question,answer:answer.join('\n'),engine:check===true?(mode==='1'?'Δοκιμή':'Αποθήκη')+' · '+new Date().toLocaleTimeString('el-GR'):'Πίνακας PE / DN',warnings:[],links:[],sources:[]}}
  }
 }
 if(mode==='0'){
  args.memory=prefs.text||'';
  if(!google34.length)args.older34=JSON.stringify(recall34(args.question));
  else{
   if(!confirm('Να σταλούν στην OpenAI μόνο για αυτή την ερώτηση τα επιλεγμένα στοιχεία FE-ERGO από '+google34.map(t=>t==='mail'?'Gmail':'Ημερολόγιο').join(' και ')+'; Χωρίς διαδικτυακή αναζήτηση ή αποθήκευση της απάντησης στο ιστορικό.'))throw Error('Ακυρώθηκε η χρήση των πηγών Google.');
   args.google34=google34.join(',');args.share34='once';args.history='[]'
  }
 }
 args.web29=level.value==='standard'&&!selected.length&&!google34.length?'auto':'off';
 return request('project-chat-v1',args)
}

function local(key,fn){try{const v=JSON.parse(localStorage.getItem(key)||'null');return JSON.stringify(v?fn(v):[])}catch(_){return 'unavailable'}}
async function ask(blob){
 const question=blob?'':box.value.trim();if(busy||rec||(!question&&!blob))return;
 busy=true;panel.hidden=true;update();status(blob?'Ακούω την ερώτηση…':'Αναζητώ στοιχεία και τεύχη…');
 try{
 const args={question,history:JSON.stringify(history.slice(-10)),files:JSON.stringify(selected)};
 if(blob)args.audio=await stockWav(blob);
 if(mode==='0'){
 try{args.tasks=JSON.stringify(window.FEPlan.notes())}catch(_){args.tasks='unavailable'}
 args.routes=local('field-engineer.private.network.v1',v=>v.routes.map(({id,name,area})=>({id,name,area})))
 }
 const {chat:r}=await send25(args);
 if(mode!==test())throw Error('Άλλαξε η λειτουργία της εφαρμογής. Άνοιξε ξανά τον βοηθό.');
 if(!r?.answer)throw Error('Χρειάζεται ενημέρωση Apps Script.');
 q('pcIntro').hidden=true;const u=make('div',r.question),a=make('div',r.answer);u.className='pcMe';a.className='pcAnswer';log.append(u,a);
 if(r.webRefs?.length){
   const links=make('div');links.style.cssText='display:grid;gap:8px;margin:12px 0;overflow-wrap:anywhere';
   r.webRefs.forEach((v,i)=>{try{
    const url=new URL(v.url);if(url.protocol!=='https:'||url.username||url.password)return;
    const el=make('a','['+(i+1)+'] '+url.hostname+' · '+v.name);el.href=url.href;el.target='_blank';el.rel='noopener noreferrer';el.style.cssText='color:#91caff;text-decoration:underline';links.append(el)
   }catch(_){}});
   a.append(links)
  }
  if(r.engine)a.append(make('small',String(r.engine).replace('gpt-6-luna','GPT-6 Luna')));
 for(const w of r.warnings)a.append(make('aside',w));
 if(r.offerWeb){
  const review=make('button','Έλεγχος δημόσιας ερώτησης');
  review.onclick=()=>{if(busy||rec||box.value.trim())return status('Έλεγξε πρώτα το κείμενο που έχεις γράψει.');
   level.value='web';level.onchange();box.value=r.question;update();box.focus()};
  a.append(review);
 }
 if(r.sources.length||r.links.length){
 const refs=make('details');refs.append(make('summary','Πηγές και αποσπάσματα'));
 for(const t of r.sources)refs.append(make('p',t));
 for(const f of r.links){
  refs.append(link(f.name,f.url));
  if(f.excerpt){const sub=make('details');sub.append(make('summary','Δες το απόσπασμα'),make('p',f.excerpt));refs.append(sub)}
 }if(level.value==='docs')refs.open=true;a.append(refs)}
 remember34(a,r);
 if(!['docs','stock','web'].includes(level.value)&&!google34.length&&!r.noHistory){record34(r);history.push({role:'user',text:r.question},{role:'assistant',text:r.answer.slice(0,2000),files:r.links.slice(0,3).map(x=>x.name.slice(0,150))})}
 history=history.slice(-10);box.value='';selected=[];status('');persist25();u.scrollIntoView({block:'start'})
 }catch(e){status((e.message||'Δεν πήρα απάντηση.')+(['AI_DAY','AI_MINUTE','AI_LIMIT'].includes(e.code)&&last25?' '+usageText25(last25):''))}finally{google34=[];busy=false;update()}
}
function cancel(){token++;if(rec){if(rec.state==='recording')rec.stop();rec.stream.getTracks().forEach(x=>x.stop());rec=null;clearTimeout(timer);talk.innerHTML=mic;talk.setAttribute('aria-label','Μίλησε');status('');update()}}
q('pcCancel').onclick=cancel;
talk.onclick=async()=>{
 if(rec){if(rec.state==='recording')rec.stop();return}
 if(busy)return;
 if(!navigator.onLine||!/^[a-f0-9]{64}$/i.test(q('key').value.trim()))return status('Έλεγξε σύνδεση και κλειδί στις Ρυθμίσεις.');
 const id=++token;let stream;busy=true;update();status('Άνοιγμα μικροφώνου…');
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true});
 if(id!==token){stream.getTracks().forEach(t=>t.stop());status('');return}
 const chunks=[],r=rec=new MediaRecorder(stream);
 r.ondataavailable=e=>chunks.push(e.data);r.onerror=()=>{cancel();status('Η εγγραφή διακόπηκε.')};
 r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(id!==token)return;clearTimeout(timer);rec=null;talk.innerHTML=mic;talk.setAttribute('aria-label','Μίλησε');ask(new Blob(chunks,{type:r.mimeType}))};
 r.start();window.feVoice31?.(r,'pcTalk');timer=setTimeout(()=>{if(r.state==='recording')r.stop()},60000);talk.textContent='Τέλος';talk.setAttribute('aria-label','Τέλος και αποστολή');status('Μίλησε τώρα · Με το Τέλος ή στα 60″ γίνεται αποστολή.')
 }catch(_){stream?.getTracks().forEach(t=>t.stop());rec=null;status('Έλεγξε την άδεια μικροφώνου ή γράψε την ερώτηση.')}finally{busy=false;update()}
};
function fit(){
 if(!d.open||!window.visualViewport)return;
 d.style.setProperty('--pcHeight',visualViewport.height+'px');
 d.style.setProperty('--pcTop',visualViewport.offsetTop+'px')
}
window.visualViewport?.addEventListener('resize',fit);
window.visualViewport?.addEventListener('scroll',fit);
window.addEventListener('pagehide',cancel);
})();

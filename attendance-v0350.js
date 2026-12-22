(() => {
'use strict';
const q=id=>document.getElementById(id);
const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Athens',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const panel=make('section');panel.id='attPanel';panel.hidden=true;panel.innerHTML=`<div class="att-title"><div><h2>Παρουσιολόγιο</h2></div><strong id="attCount" class="att-count">—</strong></div><div class="dr-panel"><label for="attDate">Ημερομηνία</label><input id="attDate" type="date"><label class="dr-check"><input id="attTest" type="checkbox"> Δοκιμαστικό παρουσιολόγιο</label><p class="fine">Επίλεξε τους παρόντες για τη συγκεκριμένη ημέρα.</p><div id="attStatus" class="att-status" role="status" aria-live="polite"></div><button id="attReload" class="alt" type="button">Ανανέωση από τη βάση</button><button id="attCancel" class="alt" type="button" hidden>Ακύρωση φόρτωσης</button></div><div class="dr-panel"><div class="att-actions"><button id="attAll" type="button" class="alt">✓ Όλοι</button><button id="attNone" type="button" class="alt">Καθαρισμός</button></div><div id="attList" class="att-list"></div><button id="attSave" type="button">Αποθήκευση παρουσιών</button><small>Οι επιλογές κρατούνται στη συσκευή αμέσως. Πάτησε αποθήκευση για ενημέρωση της βάσης και του ημερήσιου report.</small></div><div class="dr-panel"><h3>Αποστολή στη Βάνα</h3><textarea id="attPreview" readonly rows="8" aria-label="Κείμενο παρουσιολογίου"></textarea><button id="attShare" class="att-share" type="button">Κοινοποίηση στη Βάνα · Viber</button><button id="attCopy" class="alt" type="button">Αντιγραφή παρουσιολογίου</button><small>Στην κοινοποίηση επίλεξε Viber → Βάνα → Αποστολή. Αν το Viber δεν εμφανιστεί, αντέγραψε το κείμενο και επικόλλησέ το στη συνομιλία της. Δεν γίνεται αυτόματη αποστολή.</small><button id="attToReport" type="button" class="alt">▤ Μετάβαση στο ημερήσιο report</button></div>`;
q('officePanels').append(panel);
const frame=make('iframe');frame.name='attFrame';frame.id='attFrame';frame.title='Απάντηση παρουσιολογίου';frame.hidden=true;frame.referrerPolicy='no-referrer';document.body.append(frame);
let roster=[],present=[],revision='',confirmed=false,dirty=false,loaded=false,pending=null,activeDate='',activeTest=false,tabName='field',report=null;
const root='field-engineer.attendance.v1.';
const key=()=>q('key').value.trim();
const keyOk=()=>/^[a-f0-9]{64}$/i.test(key());
// Only the already-authorized device caches roster and selections. No roster in public source.
function storageId(date,test){return root+(test?'test.':'real.')+date;}
function read(date,test){try{return JSON.parse(localStorage.getItem(storageId(date,test))||'null');}catch(_){return null;}}
function write(){if(!loaded)return false;try{localStorage.setItem(storageId(activeDate,activeTest),JSON.stringify({present,revision,confirmed,dirty}));return true;}catch(_){return false;}}
function stat(s,error=false){q('attStatus').textContent=s;q('attStatus').dataset.error=String(error);}
function dateValid(d){return /^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;}
function validIds(a){return Array.isArray(a)&&a.every(i=>Number.isInteger(i)&&i>=1&&i<=roster.length)&&new Set(a).size===a.length;}
function standardText(){return [(activeTest?'[ΔΟΚΙΜΗ] ':'')+'ΠΑΡΟΥΣΙΟΛΟΓΙΟ — ΝΕΟΙ ΕΠΙΒΑΤΕΣ','Ημερομηνία: '+activeDate.split('-').reverse().join('/'),'👷 Παρόντες: '+present.length,...present.map((id,i)=>(i+1)+'. '+roster[id-1])].join('\n');}
// Μόνο το κείμενο για Viber. Οι παρουσίες και η ημερήσια αναφορά μένουν χωριστές.
const festiveDate=d=>d>='2026-12-21'&&d<='2027-01-07';
const weekdayGR=new Intl.DateTimeFormat('el-GR',{timeZone:'Europe/Athens',weekday:'long'});
// Απλά Unicode emoji. Μικρές συμμετρικές σειρές, χωρίς εσοχές, στήλες ή μορφοποίηση.
const ornaments=[
 ['⭐ 🎄 🔔 🎄 ⭐','🎁 ✨ 🎁'],
 ['🎄 ✨ 🎁 ✨ 🎄','⭐ 🔔 ⭐'],
 ['🔔 ⭐ 🎀 ⭐ 🔔','🎄 🌟 🎄'],
 ['✨ 🌲 ⛄ 🌲 ✨','🔹 ⭐ 🔹'],
 ['🎁 🎀 🎄 🎀 🎁','✨ 🔔 ✨'],
 ['🌟 🎄 🎅 🎄 🌟','🎁 🎀 🎁'],
 ['🍬 ✨ 🎁 ✨ 🍬','🎄 ⭐ 🎄'],
 ['🎄 🔔 ⭐ 🔔 🎄','🎀 ✨ 🎀'],
 ['⛄ 🔹 🌲 🔹 ⛄','🌟 ⛄ 🌟'],
 ['🔔 ✨ 🎄 ✨ 🔔','⭐ 🎁 ⭐'],
 ['🎉 ⭐ 🎄 ⭐ 🎉','✨ 🎊 ✨'],
 ['🌟 🎊 🎁 🎊 🌟','🎄 ✨ 🎄'],
 ['🎄 🔴 🎀 🔴 🎄','🔔 ⭐ 🔔'],
 ['⭐ 🎁 🎄 🎁 ⭐','✨ 🎀 ✨'],
 ['🌲 ⛄ ⭐ ⛄ 🌲','🔹 ⛄ 🔹'],
 ['🎀 🔔 🎄 🔔 🎀','🎁 🌟 🎁'],
 ['✨ 🎄 🌟 🎄 ✨','🎀 🔔 🎀'],
 ['🎁 ⭐ 🔔 ⭐ 🎁','🌲 ✨ 🌲'],
 ['🎄 🎀 🍬 🎀 🎄','⭐ 🎄 ⭐'],
 ['🔹 🌲 🌟 🌲 🔹','⛄ ✨ ⛄'],
 ['🎅 ✨ 🎄 ✨ 🎅','🎁 🔔 🎁'],
 ['⭐ 🎀 🎁 🎀 ⭐','🔔 🎄 🔔'],
 ['🎄 🌟 ⛄ 🌟 🎄','🔹 🎁 🔹'],
 ['✨ 🔔 🎁 🔔 ✨','🌟 🎀 🌟'],
 ['🎀 🎄 ⭐ 🎄 🎀','✨ 🎁 ✨']
];
const lastDesign={};
let sending=false;
function decoration(day){
 if(!festiveDate(day)||!festiveDate(activeDate))return null;
 const n=ornaments.length,slot=root+'decor342.'+(activeTest?'test':'real');
 const offset=(Date.parse(activeDate)-Date.UTC(2026,11,21))/86400000;
 let state=lastDesign[slot];
 try{state=JSON.parse(localStorage.getItem(slot)||'null')||state;}catch(_){}
 const valid=Number.isInteger(state?.turn)&&state.turn>=0&&state.turn<n;
 let turn=valid?state.turn:0;
 let index=(offset+turn)%n;
 if(index===state?.last){turn=(turn+1)%n;index=(offset+turn)%n}
 return {slot,index,turn,lines:ornaments[index]};
}
function advance(style){
 if(!style)return;
 const next={turn:(style.turn+1)%ornaments.length,last:style.index};
 lastDesign[style.slot]=next;
 try{localStorage.setItem(style.slot,JSON.stringify(next));}catch(_){}
}
function text(style){
 if(!style)return standardText();
 const weekday=weekdayGR.format(new Date(activeDate+'T12:00:00Z'));
 return [...(activeTest?['[ΔΟΚΙΜΗ]']:[]),
  style.lines[0],
  'Παρουσιολόγιο · Νέοι Επιβάτες',
  weekday+' '+activeDate.split('-').reverse().join('/'),'',
  '👷 Παρόντες · '+present.length,
  ...present.map((id,i)=>(i+1)+'. '+roster[id-1]),
  '',style.lines[1]].join('\n');
}
function preview(style=decoration(today())){
 const box=q('attPreview'),ready=loaded&&keyOk()&&roster.length>0;
 const value=ready?text(style):'';
 if(box.value!==value)box.value=value;
 box.rows=ready&&style?Math.max(8,Math.min(23,value.split('\n').length+1)):8;
 return value;
}
window.addEventListener('storage',e=>{
 if(e.key?.startsWith(root+'decor342.')&&!sending&&!panel.hidden)preview();
});
// Ανανέωση και όταν η εφαρμογή μένει ανοιχτή τα μεσάνυχτα ή επιστρέφει από το Viber.
let dayTimer;
function refreshPreview(){
 clearTimeout(dayTimer);
 if(panel.hidden||document.hidden)return;
 preview();
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Athens',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date());
 const val=k=>Number(parts.find(p=>p.type===k).value);
 const wait=86400-(val('hour')*3600+val('minute')*60+val('second'));
 dayTimer=setTimeout(refreshPreview,Math.min(86400,Math.max(1,wait))*1000+50);
}
document.addEventListener('visibilitychange',refreshPreview);
window.addEventListener('pageshow',refreshPreview);
function update(){const busy=!!pending||sending,ready=loaded&&keyOk()&&roster.length>0;for(const id of ['attDate','attTest','attReload'])q(id).disabled=busy;for(const id of ['attAll','attNone'])q(id).disabled=busy||!ready;q('attSave').disabled=busy||!ready||!navigator.onLine||confirmed&&!dirty;for(const x of q('attList').querySelectorAll('input'))x.disabled=busy||!ready;q('attShare').disabled=busy||!ready||!confirmed||dirty;q('attCopy').disabled=busy||!ready||!confirmed||dirty;q('attToReport').disabled=false;q('attCancel').hidden=pending?.action!=='attendance-get-v1';q('attCount').textContent=ready?present.length+' / '+roster.length:'—';preview();}
function render(){const list=q('attList');list.replaceChildren();if(!loaded||!roster.length){list.append(make('p','Φόρτωσε το παρουσιολόγιο για να εμφανιστεί το συνεργείο.'));update();return;}
 roster.forEach((name,j)=>{const label=make('label');label.className='att-person';const box=make('input');box.type='checkbox';box.checked=present.includes(j+1);box.onchange=()=>{present=box.checked?[...present,j+1].sort((a,b)=>a-b):present.filter(i=>i!==j+1);change();};label.append(box,make('span',name));list.append(label);});update();}
function change(){dirty=true;const ok=write();stat(ok?'Επιλογές στη συσκευή. Αποθήκευσε πριν την αποστολή.':'Η τοπική αποθήκευση δεν είναι διαθέσιμη. Αποθήκευσε τώρα στη βάση.',!ok);update();}
function request(action,args,ok){if(pending)return;if(!keyOk()){stat('Συμπλήρωσε το κλειδί εφαρμογής στις ρυθμίσεις.',true);return;}if(!navigator.onLine){stat('Χωρίς Internet. Οι τοπικές επιλογές διατηρούνται.',true);return;}
 const nonce=crypto.randomUUID(),isRead=action==='attendance-get-v1';pending={nonce,action,ok,timer:setTimeout(()=>fail(isRead?'Δεν ήρθε απάντηση από τη βάση. Έλεγξε ότι έχει γίνει νέο Deployment της v0.17.3 και πάτησε Ανανέωση.':'Η αποθήκευση δεν επιβεβαιώθηκε. Πάτησε ξανά Αποθήκευση για έλεγχο.',true),isRead?40000:90000)};let f;
 try{update();f=make('form');f.method='POST';f.action=q('entry').action;f.target='attFrame';f.hidden=true;for(const [k,v] of Object.entries({action,drNonce:nonce,key:key(),...args})){const i=make('input');i.type='hidden';i.name=k;i.value=v;f.append(i);}document.body.append(f);f.submit();}catch(_){fail('Η επικοινωνία απέτυχε. Πάτησε Ανανέωση.');}finally{if(f)f.remove();}}
function fail(s){if(pending)clearTimeout(pending.timer);pending=null;stat(s,true);update();}
function cancelLoad(){if(pending?.action!=='attendance-get-v1')return;clearTimeout(pending.timer);pending=null;stat('Η φόρτωση ακυρώθηκε. Πάτησε Ανανέωση για νέα προσπάθεια.');update();}
window.addEventListener('message',e=>{if(!pending)return;const d=e.data;try{const u=new URL(e.origin);if(u.protocol!=='https:'||!(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com')))return;let source=e.source,ok=false;for(let i=0;i<8&&source;i++){if(source===frame.contentWindow){ok=true;break;}const par=source.parent;if(par===source)break;source=par;}if(!ok)return;}catch(_){return;}if(!d||d.type!=='field-engineer-daily-v1'||d.nonce!==pending.nonce||d.action!==pending.action)return;const callback=pending.ok;clearTimeout(pending.timer);pending=null;if(!d.ok){fail(d.message||'Η ενέργεια απέτυχε.');return;}try{callback(d.attendance);}catch(_){fail('Μη έγκυρη απάντηση παρουσιολογίου.');return;}update();});
function validate(d){if(!d||d.date!==activeDate||d.test!==activeTest||!Array.isArray(d.roster)||!d.roster.length||!d.roster.every(n=>typeof n==='string'&&n.length<=120)||typeof d.revision!=='string'||typeof d.confirmed!=='boolean')throw Error();roster=d.roster;if(!validIds(d.present))throw Error();try{localStorage.setItem(root+'roster',JSON.stringify(roster));}catch(_){}if(d.recipient&&typeof d.recipient==='string'){try{if(!localStorage.getItem('field-engineer.daily.recipient.v1'))localStorage.setItem('field-engineer.daily.recipient.v1',d.recipient);}catch(_){}const em=q('drEmail');if(em&&!em.value.trim()){em.value=d.recipient;q('drRemember').checked=true;}}}
function useServer(d){validate(d);present=d.present.slice();revision=d.revision;confirmed=d.confirmed;dirty=false;loaded=true;write();render();stat(confirmed?'Αποθηκευμένο παρουσιολόγιο από τη βάση.':'Δεν υπάρχει ακόμη παρουσιολόγιο για την ημέρα.');}
function load(force=false){if(pending)return;const date=q('attDate').value,test=q('attTest').checked;if(!dateValid(date)){stat('Επίλεξε έγκυρη ημερομηνία.',true);return;}activeDate=date;activeTest=test;present=[];revision='';confirmed=false;dirty=false;loaded=false;roster=[];try{const r=JSON.parse(localStorage.getItem(root+'roster')||'[]');if(Array.isArray(r)&&r.every(n=>typeof n==='string'))roster=r;}catch(_){}const local=read(date,test);if(local&&roster.length&&validIds(local.present)&&typeof local.revision==='string'){present=local.present.slice();revision=local.revision;confirmed=!!local.confirmed;dirty=!!local.dirty;loaded=true;}render();if(!navigator.onLine){stat(loaded?'Χωρίς Internet. Φορτώθηκε το τοπικό αντίγραφο.':'Χρειάζεται σύνδεση για πρώτη φόρτωση.',!loaded);return;}
 stat('Φόρτωση παρουσιολογίου…');request('attendance-get-v1',{date,test:test?'1':'0'},d=>{validate(d);if(local&&local.dirty&&validIds(local.present)&&!force){present=local.present.slice();revision=local.revision;confirmed=!!local.confirmed;dirty=true;loaded=true;render();if(revision!==d.revision)stat('Υπάρχουν τοπικές αλλαγές και νεότερα δεδομένα στη βάση. Ανανέωσε για να επιλέξεις το αντίγραφο της βάσης.',true);else stat('Ανακτήθηκαν μη αποθηκευμένες επιλογές.');}else useServer(d);});}
q('attCancel').onclick=cancelLoad;
q('attReload').onclick=()=>{if(dirty&&!confirm('Να φορτωθεί το αντίγραφο της βάσης αντί των τοπικών αλλαγών;'))return;load(true);};
q('attDate').onchange=()=>load();q('attTest').onchange=()=>load();
q('attAll').onclick=()=>{present=roster.map((_,i)=>i+1);change();render();};q('attNone').onclick=()=>{present=[];change();render();};
q('attSave').onclick=()=>{if(!loaded||pending)return;if(!present.length&&!confirm('Επιβεβαιώνεις ότι δεν υπάρχει κανένας παρών;'))return;stat('Αποθήκευση παρουσιολογίου…');request('attendance-save-v1',{date:activeDate,test:activeTest?'1':'0',present:JSON.stringify(present),revision},d=>{useServer(d);stat('Αποθηκεύτηκε στη βάση. Έτοιμο για Viber και ημερήσιο report.');});};
async function deliver(viber){
 if(sending||!loaded||pending||!keyOk()||!confirmed||dirty||!roster.length)return;
 if(viber&&activeTest&&!confirm('Πρόκειται για δοκιμαστικό παρουσιολόγιο. Θέλεις να ανοίξεις την κοινοποίηση;'))return;
 const style=decoration(today()),value=preview(style),payload={text:value};
 if(!value)return;
 sending=true;
 update();
 try{
  if(viber&&navigator.share){
   try{
    if(!navigator.canShare||navigator.canShare(payload)){
     await navigator.share(payload);
     advance(style);
     stat('Έλεγξε στο Viber ότι το μήνυμα στάλθηκε στη Βάνα.');
     return;
    }
   }catch(e){
    if(e.name==='AbortError'){stat('Η κοινοποίηση ακυρώθηκε.');return;}
   }
  }
  try{
   await navigator.clipboard.writeText(value);
   advance(style);
   stat(viber?'Αντιγράφηκε. Επικόλλησε το κείμενο στο Viber στη συνομιλία με τη Βάνα.':'Αντιγράφηκε ολόκληρο το παρουσιολόγιο.');
  }catch(_){
   q('attPreview').focus();q('attPreview').select();
   stat('Επίλεξε Αντιγραφή και επικόλλησε στο Viber.');
  }
 }finally{sending=false;update()}
}
q('attCopy').onclick=()=>deliver(false);
q('attShare').onclick=()=>deliver(true);

function tab(name){if(window.FEStock?.busy())return;if(report?.busy()||window.FEPlan?.recording())return;if(name!=='field'&&q('drOpen').disabled)return;if(name!=='attendance')cancelLoad();tabName=name;q('fieldPanel').hidden=name!=='field';panel.hidden=name!=='attendance';refreshPreview();const dp=q('drDialog');if(dp)dp.hidden=name!=='report';for(const [id,n] of [['fieldTab','field'],['drOpen','report'],['attOpen','attendance'],['planOpen','plan'],['stockOpen','stock']])q(id).setAttribute('aria-pressed',String(n===name));window.FEStock?.show(name==='stock');window.FEPlan?.show(name==='plan');if(name==='report')report?.open();window.scrollTo(0,0);}
function open(date=today(),test=false){if(report?.busy()||window.FEPlan?.recording()||q('drOpen').disabled)return;if(pending?.action==='attendance-save-v1'){tab('attendance');return;}cancelLoad();q('attDate').value=date;q('attTest').checked=test;tab('attendance');load();}
q('planOpen').onclick=()=>tab('plan');q('fieldTab').onclick=()=>tab('field');q('drOpen').onclick=()=>tab('report');q('attOpen').onclick=()=>{if(tabName==='attendance')return;open(tabName==='report'&&report?report.date():today(),tabName==='report'&&report?report.test():false);};q('attToReport').onclick=()=>{if(report&&!report.busy()){tab('report');const d=q('drDate'),t=q('drTest');if(!report.hasContent()&&!d.disabled&&!t.disabled){d.value=activeDate;t.checked=activeTest;}}};
window.addEventListener('online',update);window.addEventListener('offline',update);
window.FEAttendance={registerReport:r=>report=r,tab,open,hasDraft:(date,test)=>{if(loaded&&date===activeDate&&test===activeTest&&dirty)return true;return !!read(date,test)?.dirty;}};
q('attDate').value=today();update();
})();

(()=>{'use strict';
const q=id=>document.getElementById(id), make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const STORE='field-engineer.plan.v1', rosterStore='field-engineer.attendance.v1.roster';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Athens',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const next=()=>{const d=new Date(today()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10);};
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
let data=[],storageFailed=false,editId=null,rec=null,pending=null,audio=null,timer=null,autoDate=true,lastDay=today();
try{const x=JSON.parse(localStorage.getItem(STORE)||'[]');if(!Array.isArray(x)||!x.every(t=>t&&typeof t.id==='string'&&validDate(t.date)&&typeof t.text==='string'&&typeof t.owner==='string'&&typeof t.done==='boolean'))throw Error();data=x;}catch(_){storageFailed=true;}
const panel=make('section');panel.id='planPanel';panel.hidden=true;panel.innerHTML=`<div class="att-title"><div><h2>Πλάνο εργασιών</h2></div></div><div class="dr-panel"><label for="planDate">Ημερομηνία</label><input id="planDate" type="date"><div class="plan-date-buttons"><button type="button" class="alt" id="planToday">Σήμερα</button><button type="button" class="alt" id="planTomorrow">Αύριο</button></div><p class="fine">Πες τι θα γίνει και ποιος το αναλαμβάνει.</p><button type="button" id="planMic">Υπαγόρευση πλάνου</button><button type="button" id="planRetry" class="alt" hidden>Επανάληψη αναγνώρισης</button><button type="button" id="planDiscard" class="alt" hidden>Απόρριψη εκκρεμούς ήχου</button><label for="planText">Εργασία ή σημείωση</label><textarea id="planText" rows="3" maxlength="6500" placeholder="π.χ. Ο Μπάμπης να σκάψει τις εκκρεμείς παροχές στον Ν20–Ν23."></textarea><label for="planOwner">Υπεύθυνοι (προαιρετικά)</label><input id="planOwner" maxlength="200" list="planRoster" placeholder="π.χ. Νίκος, Καλτσάς"><datalist id="planRoster"></datalist><button type="button" id="planSave">＋ Προσθήκη εργασίας</button><button type="button" class="alt" id="planSplit">Χωρισμός σε εργασίες με AI</button><button type="button" class="alt" id="planCancelEdit" hidden>Ακύρωση επεξεργασίας</button><div id="planStatus" role="status" aria-live="polite"></div></div><div class="dr-panel"><div id="planCount" class="plan-summary"></div><button type="button" class="alt" id="planMerge" hidden>Έλεγχος διπλών εργασιών</button><div id="planList" class="plan-list"></div></div><div class="dr-panel" id="planPastPanel"><h3>Εκκρεμότητες προηγούμενων ημερών</h3><div id="planPast" class="plan-list"></div></div><div class="dr-panel"><small>Οι σημειώσεις αποθηκεύονται σε αυτή τη συσκευή. Δεν μεταφέρονται στο Google Sheet ή στο Google Earth και δεν αποστέλλονται αυτόματα. Μην διαγράψεις τα δεδομένα του browser χωρίς να κρατήσεις αντίγραφο.</small><button type="button" class="alt" id="planCopy">Αντιγραφή πλάνου ημέρας</button><button type="button" class="alt" id="planBackup">Εξαγωγή αντιγράφου JSON</button></div>`;
q('officePanels').append(panel);
 const style=make('style','#planMergeDialog{max-height:85dvh;overflow:auto;display:none}#planMergeDialog[open]{display:grid;gap:12px}#planMergeDialog .att-person{color:#132f43;font-weight:650;overflow-wrap:anywhere}#planMergeDialog .att-person input{margin:0}#planMergeDialog .att-person small{font-weight:500}#planStatus button{display:block;margin-top:8px}');document.head.append(style);const frame=make('iframe');frame.name='planFrame';frame.title='Απάντηση απομαγνητοφώνησης';frame.hidden=true;frame.referrerPolicy='no-referrer';document.body.append(frame);
const crewKey=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim().replace(/\s+/g,' ');
function crewNames(s){
 const m=new Map();
 for(let n of s.split(/\s*[,;&+\n]\s*|\s+και\s+/iu)){
 n=n.trim();if(!n)continue;
 if(/^(Ο |ΤΟΝ |ΤΟΥ )?(ΘΕΙΟΣ|ΘΕΙΟ|ΘΕΙΟΥ|ΘΕΙΕ|ΧΡΗΣΤΟΣ ΤΣΑΜΑΣΛΙΔΗΣ|ΧΡΗΣΤΟ ΤΣΑΜΑΣΛΙΔΗ)$/.test(crewKey(n)))n='Θείος';
 if(!m.has(crewKey(n)))m.set(crewKey(n),n);
 }
 return [...m.values()]
}
function candidates(date){
 const sets=new Map();
 for(const t of data){
 if(t.done||!t.owner.trim()||t.date!==date)continue;
 const k=crewKey(t.text).replace(/[.!·]+$/,'');
 if(!sets.has(k))sets.set(k,[]);sets.get(k).push(t)
 }
 return [...sets.values()].filter(g=>g.length>1&&crewNames(g.map(t=>t.owner).join(', ')).length>1)
}
function mergeReview(){
 if(editId||pending||audio||rec)return;
 const date=q('planDate').value,groups=candidates(date),before=data,dlg=make('dialog');dlg.id='planMergeDialog';
 dlg.setAttribute('aria-label','Έλεγχος κοινών εργασιών');
 dlg.append(make('h2','Κοινές εργασίες'),make('p','Επίλεξε όσες κάρτες αφορούν την ίδια ομαδική εργασία στις '+date.split('-').reverse().join('/')+'.'));
 const options=[];
 for(const g of groups){
 const label=make('label'),b=make('input'),span=make('span',g[0].text),owner=crewNames(g.map(t=>t.owner).join(', ')).join(', ');
 b.type='checkbox';span.append(make('small',owner));label.append(b,span);label.className='att-person';dlg.append(label);options.push({b,g,owner})
 }
 const save=action('Συνένωση επιλεγμένων',()=>{
 if(data!==before||editId||pending||audio||rec)return dlg.close();
 const updates=new Map(),removed=new Set();
 for(const {b,g,owner} of options){
 if(!b.checked)continue;
 if(owner.length>200)return alert('Πολλά ονόματα για μία ομάδα.');
 const source=[...new Set(g.map(t=>t.source).filter(Boolean))].join('\n');
 updates.set(g[0].id,{...g[0],source,owner,uncertain:g.some(t=>t.uncertain)});
 g.slice(1).forEach(t=>removed.add(t.id))
 }
 if(!removed.size)return;
 if(commit(data.filter(t=>!removed.has(t.id)).map(t=>updates.get(t.id)||t))){
 dlg.close();render();status('Η συνένωση ολοκληρώθηκε.');
 const undo=action('Αναίρεση',()=>{if(data===after&&commit(before)){render();status('Οι αρχικές κάρτες επανήλθαν.')}else status('Το πλάνο έχει αλλάξει.',true)});
 const after=data;q('planStatus').append(undo)
 }
 });
 save.disabled=true;dlg.onchange=()=>save.disabled=!options.some(o=>o.b.checked);
 dlg.append(save,action('Ακύρωση',()=>dlg.close()));dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()
}
q('planMerge').onclick=mergeReview;

function status(s,bad=false){q('planStatus').textContent=s;q('planStatus').dataset.error=String(bad);}
function commit(nextData){if(storageFailed){status('Δεν είναι διαθέσιμη η τοπική αποθήκευση. Αντέγραψε τις σημειώσεις πριν κλείσεις την εφαρμογή.',true);return false;}try{if(JSON.stringify(JSON.parse(localStorage.getItem(STORE)||'[]'))!==JSON.stringify(data)){status('Το πλάνο άλλαξε σε άλλη καρτέλα. Αντέγραψε το κείμενο και άνοιξε ξανά την εφαρμογή.',true);return false}localStorage.setItem(STORE,JSON.stringify(nextData));data=nextData;return true;}catch(_){status('Η αποθήκευση απέτυχε. Οι προηγούμενες εργασίες διατηρούνται. Αντέγραψε το κείμενο.',true);return false;}}
function refreshRoster(){const list=q('planRoster');list.replaceChildren();list.append(new Option('Χρήστος Τσαμασλίδης','Θείος'));try{const names=JSON.parse(localStorage.getItem(rosterStore)||'[]');if(Array.isArray(names))names.filter(n=>typeof n==='string').forEach(n=>{const o=make('option');o.value=n;list.append(o);});}catch(_){}}
function controls(){const busy=!!rec||!!pending,locked=busy||!!audio;for(const id of ['planDate','planToday','planTomorrow','planText','planOwner','planSave','planSplit','planCancelEdit'])q(id).disabled=locked;q('planMerge').disabled=locked||!!editId;q('planMic').disabled=!!pending||!!audio||!!rec&&typeof rec.stop!=='function';q('planRetry').hidden=!audio;q('planRetry').disabled=busy;q('planDiscard').hidden=!audio;q('planDiscard').disabled=busy;q('planCancelEdit').hidden=!editId;q('planSave').textContent=editId?'Αποθήκευση αλλαγών':'＋ Προσθήκη εργασίας';q('planMic').classList.toggle('listening',!!rec);q('planMic').textContent=rec?'Τέλος υπαγόρευσης':'Υπαγόρευση πλάνου';for(const el of panel.querySelectorAll('.plan-card button,.plan-card input'))el.disabled=locked;}
function resetForm(){editId=null;q('planText').value='';q('planOwner').value='';controls();}
function choose(d,automatic=false){if(!validDate(d))return;autoDate=automatic;q('planDate').value=d;render();}
function defaultDate(){return data.some(t=>t.date===today())?today():next();}
function add(text,owner,date){text=text.trim();owner=crewNames(owner).join(', ');if(!text||text.length>6500||owner.length>200||!validDate(date)){status('Συμπλήρωσε έγκυρη ημερομηνία και εργασία.',true);return false;}if(data.length>=1000&&!editId){status('Όριο 1000 σημειώσεων. Εξήγαγε αντίγραφο και αφαίρεσε παλιές ολοκληρωμένες εργασίες.',true);return false;}const old=editId?data.find(x=>x.id===editId):null;const t={...old,id:editId||crypto.randomUUID(),date,text,owner,done:!!old?.done,uncertain:false};const n=editId?data.map(x=>x.id===editId?t:x):[...data,t];if(!commit(n))return false;resetForm();render();status('Αποθηκεύτηκε στη συσκευή.');return true;}
function action(label,fn){const b=make('button',label);b.type='button';b.className='alt';b.onclick=fn;return b;}
function card(t,past=false){const box=make('div');box.className='plan-card'+(t.done?' done':'')+(past?' overdue':'');const lab=make('label');lab.className='plan-check';const c=make('input');c.type='checkbox';c.checked=t.done;c.onchange=()=>{if(commit(data.map(x=>x.id===t.id?{...x,done:c.checked}:x)))render();else c.checked=t.done;};lab.append(c,make('span',t.text));box.append(lab);if(t.owner){const names=crewNames(t.owner);box.append(make('small',(names.length>1?'Υπεύθυνοι · ':'Υπεύθυνος · ')+names.join(', ')));
 if(!t.done&&names.some(n=>/^(ΣΠΥΡΟΣ|ΣΠΙΡΟΣ)$/.test(crewKey(n))))box.append(action('Διόρθωση σε «Θείος»',()=>{
 if(editId||!confirm('Αλλαγή του Σπύρου σε Θείος (Χρήστος Τσαμασλίδης) μόνο σε αυτή την εργασία;'))return;
 const owner=crewNames(names.map(n=>/^(ΣΠΥΡΟΣ|ΣΠΙΡΟΣ)$/.test(crewKey(n))?'Θείος':n).join(', ')).join(', ');
 if(commit(data.map(x=>x.id===t.id?{...x,owner}:x)))render()
 }))}if(t.uncertain)box.append(make('small','⚠ Χρειάζεται έλεγχο'));if(t.source){const details=make('details');details.append(make('summary','Αρχική υπαγόρευση'),make('p',t.source));box.append(details);}if(past)box.append(make('small','Αρχική ημερομηνία: '+t.date.split('-').reverse().join('/')));const a=make('div');a.className='plan-actions';a.append(action('Διόρθωση',()=>{if(q('planText').value.trim()&&!confirm('Να αντικατασταθεί το κείμενο που δεν έχει αποθηκευτεί;'))return;editId=t.id;choose(t.date);q('planText').value=t.text;q('planOwner').value=t.owner;controls();q('planText').focus();}),action('Διαγραφή',()=>{if(confirm('Να διαγραφεί αυτή η σημείωση;')&&commit(data.filter(x=>x.id!==t.id))){if(editId===t.id)resetForm();render();}}));if(!t.done)a.append(action('Διαχωρισμός AI',()=>{if(editId||q('planText').value.trim())return status('Αποθήκευσε ή καθάρισε πρώτα το κείμενο που επεξεργάζεσαι.',true);startSplit(t.text,t.owner,t.date,t.id);}));if(!t.done&&t.date<next())a.append(action('Μεταφορά αύριο',()=>{if(commit(data.map(x=>x.id===t.id?{...x,date:next()}:x))){if(editId===t.id)resetForm();render();status('Μεταφέρθηκε στο αυριανό πλάνο.');}}));box.append(a);return box;}
function render(){q('planToday').setAttribute('aria-pressed',String(q('planDate').value===today()));q('planTomorrow').setAttribute('aria-pressed',String(q('planDate').value===next()));const d=q('planDate').value,list=q('planList'),past=q('planPast');const items=data.filter(t=>t.date===d);q('planMerge').hidden=!candidates(d).length;list.replaceChildren();past.replaceChildren();q('planCount').textContent=items.filter(t=>t.done).length+' / '+items.length+' ολοκληρωμένες';items.sort((a,b)=>Number(a.done)-Number(b.done)).forEach(t=>list.append(card(t)));if(!items.length)list.append(make('p','Δεν υπάρχουν εργασίες για αυτή την ημερομηνία.'));const overdue=data.filter(t=>!t.done&&t.date<today()&&t.date!==d).sort((a,b)=>a.date.localeCompare(b.date));overdue.forEach(t=>past.append(card(t,true)));q('planPastPanel').hidden=!overdue.length;controls();}
q('planDate').onchange=()=>{autoDate=false;render();};q('planToday').onclick=()=>choose(today());q('planTomorrow').onclick=()=>choose(next());q('planCancelEdit').onclick=resetForm;q('planSave').onclick=()=>add(q('planText').value,q('planOwner').value,q('planDate').value);
q('planSplit').onclick=()=>startSplit(q('planText').value,q('planOwner').value,q('planDate').value,editId);
function fail(msg){if(pending)clearTimeout(pending.timer);pending=null;controls();status(msg,true);}
function request(action,fields,context){
 const key=q('key').value.trim();if(pending)return false;
 if(!navigator.onLine||!(/^[a-f0-9]{64}$/i.test(key))){status('Χρειάζεται Internet και έγκυρο κλειδί εφαρμογής. Το κείμενο ή ο ήχος διατηρείται.',true);return false;}
 const nonce=crypto.randomUUID();pending={nonce,action,context,timer:setTimeout(()=>fail('Δεν ήρθε απάντηση AI. Δοκίμασε ξανά.'),90000)};controls();status(action==='plan-split-v1'?'AI: διαχωρισμός εργασιών και υπευθύνων…':'AI: απομαγνητοφώνηση τεχνικής σημείωσης…');
 const f=make('form');f.method='POST';f.action=q('entry').action;f.target='planFrame';f.hidden=true;
 try{for(const [k,v] of Object.entries({action,drNonce:nonce,key,...fields})){const i=make('input');i.type='hidden';i.name=k;i.value=v;f.append(i);}document.body.append(f);f.submit();return true;}catch(_){fail('Η αποστολή απέτυχε. Δοκίμασε ξανά.');return false;}finally{f.remove();}
}
function send(){if(!audio||pending)return;request('daily-transcribe-v1',{audio:audio.base64,mime:audio.mime,planContext:'1'},{date:audio.date});}
function startSplit(text,owner,date,replaceId=null){
 text=text.trim();owner=crewNames(owner).join(', ');if(rec||pending||audio)return;
 if(!text||text.length>6500||owner.length>200||!validDate(date))return status('Συμπλήρωσε έγκυρη εργασία και ημερομηνία.',true);
 const original=replaceId?data.find(t=>t.id===replaceId):null;if(replaceId&&(!original||original.done))return status('Μόνο εκκρεμείς εργασίες μπορούν να διαχωριστούν.',true);
 request('plan-split-v1',{transcript:text,owner},{text,owner,date,replaceId,original});
}
function saveSplit(tasks,ctx){
 if(!Array.isArray(tasks)||tasks.length<1||tasks.length>35||!tasks.every(t=>t&&typeof t.text==='string'&&t.text.trim()&&t.text.length<=6500&&typeof t.owner==='string'&&t.owner.length<=200&&typeof t.uncertain==='boolean'))return status('Μη έγκυρη ανάλυση. Το αρχικό κείμενο διατηρείται.',true);
 if(ctx.replaceId){const current=data.find(t=>t.id===ctx.replaceId);if(!current||JSON.stringify(current)!==JSON.stringify(ctx.original))return status('Η αρχική εργασία άλλαξε. Δοκίμασε ξανά.',true);}
 if(data.length-(ctx.replaceId?1:0)+tasks.length>1000)return status('Όριο σημειώσεων. Το αρχικό κείμενο διατηρείται.',true);
 const rows=tasks.map((t,i)=>({id:crypto.randomUUID(),date:ctx.date,text:t.text.trim(),owner:crewNames(t.owner).join(', '),done:false,uncertain:t.uncertain,...(i===0?{source:ctx.original?.source||ctx.text}:{})}));
 const n=ctx.replaceId?data.flatMap(t=>t.id===ctx.replaceId?rows:[t]):[...data,...rows];
 if(!commit(n))return;
 if(!ctx.replaceId||editId===ctx.replaceId)resetForm();choose(ctx.date);status('Εργασίες στο πλάνο · '+rows.length+'. Έλεγξε τα στοιχεία και τις αναθέσεις.');
}
window.addEventListener('message',e=>{if(!pending)return;const d=e.data;try{const u=new URL(e.origin);if(u.protocol!=='https:'||!(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com')))return;let source=e.source,ok=false;for(let i=0;i<8&&source;i++){if(source===frame.contentWindow){ok=true;break;}const par=source.parent;if(par===source)break;source=par;}if(!ok)return;}catch(_){return;}
 if(!d||d.type!=='field-engineer-daily-v1'||d.action!==pending.action||d.nonce!==pending.nonce)return;
 if(!d.ok)return fail(d.message||'Η ανάλυση απέτυχε.');const {action,context}=pending;
 if(action==='daily-transcribe-v1'&&(typeof d.transcript!=='string'||!d.transcript.trim()||d.transcript.length>6500))return fail('Μη έγκυρη απομαγνητοφώνηση.');
 clearTimeout(pending.timer);pending=null;
 if(action==='plan-split-v1'){controls();saveSplit(d.tasks,context);return;}
 const date=context.date;audio=null;q('planText').value=(q('planText').value+' '+d.transcript).trim();controls();
 if(q('planText').value.length>6500){status('Το κείμενο είναι μεγάλο. Συντόμευσέ το πριν αποθηκεύσεις.',true);return;}
 startSplit(q('planText').value,q('planOwner').value,date,editId);
});
q('planRetry').onclick=send;q('planDiscard').onclick=()=>{if(!confirm('Να απορριφθεί η εκκρεμής ηχογράφηση;'))return;audio=null;controls();status('Η ηχογράφηση απορρίφθηκε.');};
q('planMic').onclick=async()=>{if(rec){if(typeof rec.stop==='function'&&rec.state==='recording'){q('planMic').disabled=true;rec.stop();}return;}if(pending||audio)return;if(!navigator.onLine||!(/^[a-f0-9]{64}$/i.test(q('key').value.trim())))return status('Χρειάζεται Internet και έγκυρο κλειδί εφαρμογής για φωνή. Μπορείς να πληκτρολογήσεις.',true);if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return status('Το μικρόφωνο δεν υποστηρίζεται. Χρησιμοποίησε το πληκτρολόγιο.',true);const date=q('planDate').value;if(!validDate(date))return status('Επίλεξε ημερομηνία.',true);rec={};controls();let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});const preferred=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));const opts={audioBitsPerSecond:32000};if(preferred)opts.mimeType=preferred;const r=new MediaRecorder(stream,opts);rec=r;let parts=[],failed=false;const cleanup=()=>{clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());};r.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};r.onerror=()=>{failed=true;cleanup();rec=null;controls();status('Η ηχογράφηση απέτυχε.',true);};r.onstop=async()=>{cleanup();if(failed)return;const mime=(r.mimeType||parts[0]?.type||'').split(';')[0];const blob=new Blob(parts,{type:mime});if(!blob.size||blob.size>2000000||!['audio/webm','audio/ogg','audio/mp4','audio/wav'].includes(mime)){rec=null;controls();return status('Κενή ή μη συμβατή ηχογράφηση. Δοκίμασε ξανά.',true);}try{const base64=await new Promise((ok,no)=>{const rd=new FileReader();rd.onload=()=>ok(String(rd.result).split(',')[1]);rd.onerror=no;rd.readAsDataURL(blob);});audio={base64,mime,date};rec=null;controls();send();}catch(_){rec=null;controls();status('Αδυναμία ανάγνωσης ήχου.',true);}};r.start();controls();status('Σε ακούω… Πάτησε Τέλος όταν ολοκληρώσεις.');timer=setTimeout(()=>{if(r.state==='recording')r.stop();},90000);}catch(_){if(stream)stream.getTracks().forEach(t=>t.stop());rec=null;controls();status('Δεν άνοιξε το μικρόφωνο. Έλεγξε την άδεια πρόσβασης.',true);}};
q('planCopy').onclick=async()=>{const date=q('planDate').value,t=['Πλάνο εργασιών — '+date.split('-').reverse().join('/'),...data.filter(x=>x.date===date).map(x=>(x.done?'✓ ':'☐ ')+x.text+(x.owner?' — '+crewNames(x.owner).join(', '):''))].join('\n');try{await navigator.clipboard.writeText(t);status('Το πλάνο αντιγράφηκε.');}catch(_){const ta=make('textarea');ta.value=t;panel.append(ta);ta.focus();ta.select();status('Αντέγραψε το επιλεγμένο κείμενο.');}};
q('planBackup').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=make('a');a.href=url;a.download='Field_Engineer_Planning_'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
function rollover(){const now=today();if(now!==lastDay){lastDay=now;if(autoDate&&!rec&&!pending&&!audio&&!editId&&!q('planText').value.trim())choose(defaultDate(),true);else render();}}
window.FEPlan={recording:()=>!!rec,show:visible=>{panel.hidden=!visible;if(visible){rollover();refreshRoster();if(autoDate&&!rec&&!pending&&!audio&&!editId&&!q('planText').value.trim())choose(defaultDate(),true);else render();if(storageFailed)status('Η τοπική αποθήκευση δεν είναι διαθέσιμη.',true);}}};document.addEventListener('visibilitychange',rollover);window.addEventListener('focus',rollover);setInterval(rollover,30000);choose(defaultDate(),true);
})();

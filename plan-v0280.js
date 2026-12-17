(()=>{'use strict';
const q=id=>document.getElementById(id), make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const STORE='field-engineer.plan.v1', rosterStore='field-engineer.attendance.v1.roster';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Athens',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const next=()=>{const d=new Date(today()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10);};
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const NOTES='field-engineer.notes.v2.';
let date='',rec=null,pending=null,audio=null,timer,baseline=null,unsafe=false,lastDay=today(),auto=true,undo=null;
const panel=make('section');panel.id='planPanel';panel.hidden=true;
panel.innerHTML=`<div class="att-title"><h2>Πλάνο ημέρας</h2></div>
<div class="dr-panel">
<div class="plan-date-buttons"><button class="alt" id="planToday">Σήμερα</button><button class="alt" id="planTomorrow">Αύριο</button></div>
<input id="planDate" type="date" aria-label="Ημερομηνία σημείωσης">
<button id="planMic">Υπαγόρευση</button>
<small>Με το Τέλος οι εργασίες μπαίνουν σε ενότητες στην ίδια σημείωση. Έως 90″ ανά εγγραφή. Ήχος στην OpenAI μόνο με ενεργή μεταγραφή.</small>
<div id="planStatus" role="status"></div><button hidden id="planRetry">Νέα προσπάθεια</button><button hidden id="planDiscard" class="alt">Απόρριψη ηχογράφησης</button>
<label id="noteDay" for="planText"></label>
<textarea id="planText" rows="8" placeholder="Γράψε εδώ ή πάτησε Υπαγόρευση…"></textarea>
<small id="noteSave" role="status"></small>
<button id="group27" class="alt">Οργάνωση κειμένου</button><button id="noteUndo" class="alt" hidden>Αναίρεση τελευταίας αλλαγής</button>
<div class="plan-date-buttons"><button class="alt" id="planCopy">Αντιγραφή</button><button class="alt" id="noteShare">Κοινοποίηση</button></div>
<details id="notePast"><summary>Άλλες ημέρες και αντίγραφο</summary><select id="noteDates" aria-label="Αποθηκευμένες ημέρες"></select><button class="alt" id="planBackup">Εξαγωγή όλων σε JSON</button></details>
</div>`;
q('officePanels').append(panel);
const box=q('planText'),mic=q('planMic'),picker=q('planDate');
const stamp=d=>new Intl.DateTimeFormat('el-GR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(d+'T12:00:00Z'));
function legacy(){
 const a=JSON.parse(localStorage.getItem(STORE)||'[]');
 if(!Array.isArray(a)||a.some(x=>!x||!validDate(x.date)||typeof x.text!=='string'))throw Error();
 return a
}
function allDays(){
 const days=new Set(legacy().map(x=>x.date));
 for(let j=0;j<localStorage.length;j++){const k=localStorage.key(j);if(k?.startsWith(NOTES)&&validDate(k.slice(NOTES.length)))days.add(k.slice(NOTES.length))}
 return [...days].sort().reverse()
}
function read(d){
 const saved=localStorage.getItem(NOTES+d);
 if(saved!==null)return saved;
 return legacy().filter(t=>t.date===d).map(t=>[t.done?'Ολοκληρώθηκε · ':'',t.owner?t.owner+' — ':'',t.text].join('')).join('\n\n')
}
function asNotes(){return allDays().map(date=>({date,text:read(date)})).filter(n=>n.text.trim())}
function controls(){
 const locked=!!(rec||pending||audio);
 for(const id of ['planDate','planToday','planTomorrow','noteDates','noteUndo'])q(id).disabled=locked||unsafe;
 mic.disabled=!!(pending||audio||unsafe||(rec&&rec.state!=='recording'));
 mic.textContent=rec?.state==='recording'?'Τέλος':pending?'Μεταγραφή…':box.value.trim()?'Συνέχεια υπαγόρευσης':'Υπαγόρευση';
 mic.classList.toggle('listening',!!rec);
 q('planRetry').hidden=q('planDiscard').hidden=!audio||!!pending;
 q('noteUndo').hidden=undo===null;q('group27').disabled=locked||unsafe||!box.value.trim();
 q('noteShare').hidden=!navigator.share;
 q('noteShare').disabled=q('planCopy').disabled=!box.value.trim();
 q('planToday').setAttribute('aria-pressed',String(date===today()));
 q('planTomorrow').setAttribute('aria-pressed',String(date===next()))
}
function persist(){
 try{
 if(read(date)!==baseline)throw Error();
 localStorage.setItem(NOTES+date,box.value);baseline=box.value;unsafe=false;
 q('noteSave').textContent='Αποθηκεύτηκε σε αυτή τη συσκευή'
 }catch(_){unsafe=true;q('noteSave').textContent='Δεν αποθηκεύτηκε. Άλλη καρτέλα άλλαξε τη σημείωση ή λείπει χώρος. Αντέγραψε το κείμενο πριν φύγεις.'}
 controls()
}
function choose(day,automatic=false){
 if(!validDate(day)||rec||pending||audio||unsafe){picker.value=date;return}
 try{
 const s=read(day);date=day;picker.value=date;auto=automatic;baseline=s;box.value=s;box.scrollTop=0;undo=null;
 q('noteDay').textContent=stamp(day);q('noteSave').textContent='Αυτόματη αποθήκευση σε αυτή τη συσκευή';
 status('');controls()
 }catch(_){unsafe=true;status('Δεν διαβάστηκαν οι τοπικές σημειώσεις. Δεν έγινε αντικατάσταση.',true);box.readOnly=true;controls()}
}
function changeDay(){
 const d=today();if(lastDay!==d&&!rec&&!pending&&!audio&&!unsafe&&document.activeElement!==box){lastDay=d;if(auto)choose(next(),true);controls()}
}
picker.onchange=()=>choose(picker.value);
q('planToday').onclick=()=>choose(today());q('planTomorrow').onclick=()=>choose(next(),true);
box.oninput=()=>{undo=null;status('');persist()};
q('noteUndo').onclick=()=>{if(undo!==null){box.value=undo;undo=null;status('');persist()}};
q('notePast').ontoggle=()=>{
 if(!q('notePast').open)return;
 try{q('noteDates').replaceChildren(new Option('Επιλογή ημέρας',''),...allDays().filter(d=>read(d).trim()).map(d=>new Option(stamp(d),d)))}catch(_){status('Δεν διαβάστηκε το αρχείο σημειώσεων.',true)}
};
q('noteDates').onchange=e=>{choose(e.target.value);q('notePast').open=false;window.scrollTo(0,0)};
const formatted=()=>stamp(date)+'\n\n'+box.value;
q('planCopy').onclick=async()=>{try{await navigator.clipboard.writeText(formatted());status('Αντιγράφηκε.')}catch(_){box.focus();box.select();status('Επίλεξε Αντιγραφή στη συσκευή.',true)}};
q('noteShare').onclick=async()=>{try{await navigator.share({text:formatted()})}catch(e){if(e.name!=='AbortError')status('Χρησιμοποίησε την Αντιγραφή.',true)}};
q('planBackup').onclick=()=>{try{
 const file={notes:asNotes(),original:legacy(),unsaved:unsafe?{date,text:box.value}:null};
 const url=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'}));const a=make('a');a.href=url;a.download='Field_Notes_'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),12000)
 }catch(_){status('Η εξαγωγή απέτυχε. Αντέγραψε τη σημείωση.',true)}};
const topics27=[
 ['Συνεργεία και εργασίες',/ΠΕΡΙΦΡΑ|ΑΣΦΑΛΤ|ΣΚΑΨ|ΣΚΑΒ|ΕΚΣΚΑΦ|ΣΥΝΔΕΣ|ΣΚΑΜΜ|ΑΠΟΚΑΤΑΣΤ|ΤΟΠΟΘΕΤ|ΕΡΓΑΣ|ΣΥΝΕΡΓ|ΠΕΡΑΣ|ΚΟΨ|ΚΑΘΑΡΙ|ΒΛΑΒ|ΔΙΑΡΡΟ|ΦΤΙΑΞ|ΦΤΙΑΧ|ΣΥΝΕΧΙΣ|ΣΥΝΕΧΙΖ|ΤΣΑΠΑ|ΒΑΝΑ|ΦΡΕΑΤ/],
 ['Αποθήκη και παραγγελίες',/ΠΑΡΑΓΓ|ΑΠΟΓΡΑΦ|ΑΠΟΘΗΚ|ΠΑΡΑΛΑΒ|ΥΛΙΚ|ΠΡΟΜΗΘΕ|ΑΠΟΣΤΟΛΗΣ|ΜΟΥΦ|ΣΕΛΛ?Α|ΣΥΣΤΟΛ|ΤΑΠΕΣ/],
 ['Μετρήσεις και γραφείο',/ΕΠΙΜΕΤΡ|ΜΕΤΡΗΣ|ΣΧΕΔΙ|KML|ΑΝΑΦΟΡ|ΕΠΙΒΛΕΨ|ΑΦΑΝ|ΠΡΟΥΠΟΛ|ΤΙΜΟΛΟΓ|ΜΕΡΟΚΑΜ|ΠΑΡΟΥΣΙ|ΗΜΕΡΟΛΟΓ|ΕΝΣΗΜ/],
 ['Επικοινωνίες',/ΤΗΛΕΦ|ΚΑΛΕΣ|ΜΙΛΗΣ|ΣΤΕΙΛ|ΕΝΗΜΕΡ|EMAIL|MAIL|ΜΗΝΥΜ|ΡΑΝΤΕΒΟΥ|ΕΠΙΚΟΙΝ/],
 ['Υπενθυμίσεις',/.*/]
];
function structure27(text){
 const bins=topics27.map(()=>[]);let prev=-1,forced=-1;
 const noteLines=text.split(/\r?\n/);for(const [lineIndex,line] of noteLines.entries()){
  const t=line.trim();if(!t){forced=-1;continue}
  const heading=topics27.findIndex(([title])=>title===t);
  if(heading>=0&&noteLines[lineIndex+1]?.trim()){forced=heading;continue}
  const parts=forced>=0?[t]:t.split(/(?<=[.!;·])\s+(?=[Α-ΩΆΈΉΊΌΎΏα-ωάέήίόύώA-Z])|(?<=,)\s+(?=(?:επίσης |να |ο |η |οι )\p{L})|\s+(?=(?:επίσης |ακόμη |επιπλέον |τέλος να |και να παραγγείλ|και να στείλ|και να πάρω τηλέφωνο))/iu);
  for(const part of parts){
   const key=part.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
   let index=forced;
   if(index<0){
    const hits=topics27.map(([,re])=>key.search(re)).slice(0,-1).map(n=>n<0?Infinity:n);
    index=Math.min(...hits)===Infinity?4:hits.indexOf(Math.min(...hits));
    if(prev>=0&&/^(ΚΑΙ ΜΕΤΑ|ΜΕΤΑ |ΕΠΕΙΤΑ |ΣΤΗ ΣΥΝΕΧΕΙΑ|ΚΑΤΟΠΙΝ|ΑΦΟΥ |ΘΑ ΣΥΝΕΧΙΣ|ΑΥΤΟΙ )/.test(key))index=prev;
   }
   bins[index].push(part);prev=index;
  }
 }
 return bins.map((b,i)=>b.length?topics27[i][0]+'\n'+b.join('\n'):'').filter(Boolean).join('\n\n')||text;
}
function organize27(){
 if(!box.value.trim()||pending||audio||rec||unsafe)return;
 const next=structure27(box.value);
 if(next!==box.value){undo=box.value;box.value=next;persist();box.scrollTop=0}
 status('Μία σημείωση ανά ημέρα. Έλεγξε τις ενότητες πριν την κοινοποίηση.');
}
q('group27').onclick=organize27;
let keyboard27=false;
window.planKeyboard27=()=>{keyboard27=true};
box.addEventListener('blur',()=>{if(keyboard27){keyboard27=false;organize27()}});
function paragraph(s){
 const cleaned=s.trim().replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\s*\n+\s*/g,'\n\n')
 .replace(/(^|\s)(?:νέα παράγραφος|αλλαγή παραγράφου)[.,;:]?\s*/giu,'\n\n')
 .replace(/([.!;]) +(?=(?:Μετά |Στη συνέχεια |Επίσης |Τέλος, |Έπειτα ))/gu,'$1\n\n').trim();
 return (cleaned||s.trim()).split(/\n{2,}/).map(t=>t.charAt(0).toLocaleUpperCase('el')+t.slice(1)).join('\n\n')
}
const frame=make('iframe');frame.name='planFrame';frame.title='Απάντηση απομαγνητοφώνησης';frame.hidden=true;frame.referrerPolicy='no-referrer';document.body.append(frame);
function status(s,bad=false){q('planStatus').textContent=s;q('planStatus').dataset.error=String(bad);}
function fail(msg){if(pending)clearTimeout(pending.timer);pending=null;controls();status(msg,true);}
function request(action,fields,context){
 const key=q('key').value.trim();if(pending)return false;
 if(!navigator.onLine||!(/^[a-f0-9]{64}$/i.test(key))){status('Χρειάζεται Internet και έγκυρο κλειδί εφαρμογής. Το κείμενο ή ο ήχος διατηρείται.',true);return false;}
 const nonce=crypto.randomUUID();pending={nonce,action,context,timer:setTimeout(()=>fail('Δεν ήρθε απάντηση AI. Δοκίμασε ξανά.'),90000)};controls();status('AI: απομαγνητοφώνηση τεχνικής σημείωσης…');
 const f=make('form');f.method='POST';f.action=q('entry').action;f.target='planFrame';f.hidden=true;
 try{for(const [k,v] of Object.entries({action,drNonce:nonce,key,voiceOptIn:window.voiceFlag26(),...fields})){const i=make('input');i.type='hidden';i.name=k;i.value=v;f.append(i);}document.body.append(f);f.submit();return true;}catch(_){fail('Η αποστολή απέτυχε. Δοκίμασε ξανά.');return false;}finally{f.remove();}
}
function send(){if(!audio||pending)return;request('daily-transcribe-v1',{audio:audio.base64,mime:audio.mime,planContext:'1'},{date:audio.date});}
window.addEventListener('message',e=>{if(!pending)return;const d=e.data;try{const u=new URL(e.origin);if(u.protocol!=='https:'||!(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com')))return;let source=e.source,ok=false;for(let i=0;i<8&&source;i++){if(source===frame.contentWindow){ok=true;break;}const par=source.parent;if(par===source)break;source=par;}if(!ok)return;}catch(_){return;}
 if(!d||d.type!=='field-engineer-daily-v1'||d.action!==pending.action||d.nonce!==pending.nonce)return;
 if(!d.ok)return fail(d.message||'Η ανάλυση απέτυχε.');const {action,context}=pending;
 if(action==='daily-transcribe-v1'&&(typeof d.transcript!=='string'||!d.transcript.trim()||d.transcript.length>6500))return fail('Μη έγκυρη απομαγνητοφώνηση.');
 clearTimeout(pending.timer);pending=null;
 if(context.date!==date){fail('Η ημερομηνία άλλαξε. Έλεγξε τη σημείωση.');return}
 audio=null;undo=box.value;
 box.value=structure27((undo.trim()?undo.trimEnd()+'\n\n':'')+paragraph(d.transcript));
 persist();status('');box.scrollTop=box.scrollHeight;
 box.scrollIntoView({block:'nearest'});
});
q('planRetry').onclick=send;q('planDiscard').onclick=()=>{if(!confirm('Να απορριφθεί η εκκρεμής ηχογράφηση;'))return;audio=null;controls();status('Η ηχογράφηση απορρίφθηκε.');};
q('planMic').onclick=async()=>{if(rec){if(typeof rec.stop==='function'&&rec.state==='recording'){q('planMic').disabled=true;rec.stop();}return;}if(pending||audio)return;if(!navigator.onLine||!(/^[a-f0-9]{64}$/i.test(q('key').value.trim())))return status('Χρειάζεται Internet και έγκυρο κλειδί εφαρμογής για φωνή. Μπορείς να πληκτρολογήσεις.',true);if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return status('Το μικρόφωνο δεν υποστηρίζεται. Χρησιμοποίησε το πληκτρολόγιο.',true);changeDay();const date=q('planDate').value;if(!validDate(date))return status('Επίλεξε ημερομηνία.',true);rec={};controls();let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});const preferred=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));const opts={audioBitsPerSecond:32000};if(preferred)opts.mimeType=preferred;const r=new MediaRecorder(stream,opts);rec=r;let parts=[],failed=false;const cleanup=()=>{clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());};r.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};r.onerror=()=>{failed=true;cleanup();rec=null;controls();status('Η ηχογράφηση απέτυχε.',true);};r.onstop=async()=>{cleanup();if(failed)return;const mime=(r.mimeType||parts[0]?.type||'').split(';')[0];const blob=new Blob(parts,{type:mime});if(!blob.size||blob.size>2000000||!['audio/webm','audio/ogg','audio/mp4','audio/wav'].includes(mime)){rec=null;controls();return status('Κενή ή μη συμβατή ηχογράφηση. Δοκίμασε ξανά.',true);}try{const base64=await new Promise((ok,no)=>{const rd=new FileReader();rd.onload=()=>ok(String(rd.result).split(',')[1]);rd.onerror=no;rd.readAsDataURL(blob);});audio={base64,mime,date};rec=null;controls();send();}catch(_){rec=null;controls();status('Αδυναμία ανάγνωσης ήχου.',true);}};r.start();controls();status('Σε ακούω… Πάτησε Τέλος όταν ολοκληρώσεις.');timer=setTimeout(()=>{if(r.state==='recording')r.stop();},90000);}catch(_){if(stream)stream.getTracks().forEach(t=>t.stop());rec=null;controls();status('Δεν άνοιξε το μικρόφωνο. Έλεγξε την άδεια πρόσβασης.',true);}};
window.FEPlan={recording:()=>!!rec,notes:asNotes,show:visible=>{
 panel.hidden=!visible;
 if(visible){changeDay();if(!date)choose(next(),true);else controls()}
}};
window.addEventListener('storage',e=>{if(date&&!unsafe&&!rec&&!pending&&!audio&&(e.key===NOTES+date||e.key===STORE))choose(date,auto)});
window.addEventListener('beforeunload',e=>{if(unsafe||rec||pending||audio){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)changeDay()});
setInterval(changeDay,60000);
})();

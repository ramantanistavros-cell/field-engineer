(()=>{'use strict';
const q=id=>document.getElementById(id),make=(tag,txt)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;return a};
const root=make('div');root.id='stock';root.hidden=true;q('officePanels').append(root);
root.innerHTML=`
<div class="summary"><small id="sMode"></small><h2>Αποθήκη υλικών</h2><p id="sStats"></p></div>
<div class="line" id="sNav"><button>Υπόλοιπα</button><button>Κίνηση</button><button>Ιστορικό</button></div>
<output role="status" id="sMsg"></output>
<div id="sList">
<div class="line"><input class="wide" type="search" id="sSearch" placeholder="Υλικό ή διάμετρος" aria-label="Αναζήτηση"><button id="sReload">Ανανέωση</button></div>
<div class="line"><button class="primary" id="sCount">＋ Απογραφή</button><button id="sLow">Ελλείψεις</button></div>
<div class="row labels"><b>Υλικό</b><b>Υπόλοιπο</b><b>Έλλειψη</b></div><div id="sRows"></div>
<small>Πάτησε υλικό για καταχώριση. Η έλλειψη υπολογίζεται με βάση το ελάχιστο που ορίζεις από την Κίνηση → Όριο.</small>
<div class="line"><button id="sCSV">Excel · CSV</button><button id="sOrder">Αντιγραφή ελλείψεων</button></div></div>
<div id="sEdit" hidden>
<label>Εργασία<select id="sType"><option>Κατανάλωση</option><option>Παραλαβή</option><option>Απογραφή</option><option>Επιστροφή</option><option>Διόρθωση</option><option>Όριο</option></select></label>
<p id="sHelp" class="hint"></p>
<div id="sAI">
<textarea id="sText" rows="3" maxlength="6500" placeholder="Χρησιμοποίησα 5 μούφες Φ63 και 2 σέλες Φ160 × Φ63…" aria-label="Περιγραφή"></textarea>
<div class="line"><button id="sMic">Μικρόφωνο</button><button id="sAnalyze">Ανάλυση AI</button></div>
<div id="sReceipt" hidden><label>Φωτογραφία δελτίου αποστολής<input id="sPhoto" type="file" accept="image/*"></label><img hidden id="sImg" alt="Δελτίο"><button hidden id="sClear">Αφαίρεση φωτογραφίας</button>
<label>Προμηθευτής και αριθμός δελτίου<input id="sDoc" maxlength="90"></label></div>
<small>Η φωνή και η ανάλυση χρησιμοποιούν OpenAI. Έλεγξε όλες τις γραμμές και τις διαμέτρους. Η φωτογραφία αποστέλλεται μόνο με την Ανάλυση AI.</small></div>
<div id="sLines"></div><button id="sAdd">＋ Άλλη γραμμή</button>
<label>Κόμβος, συνεργείο ή αιτιολογία<input id="sNote" maxlength="180" placeholder="π.χ. J20 · Γιάννης"></label>
<button id="sSave" class="primary">Έλεγχος και καταχώριση</button>
<button id="sReset" style="margin-top:8px">Καθαρισμός φόρμας</button></div>
<div id="sHistory" hidden><input id="sFind" type="search" placeholder="Αναζήτηση στις τελευταίες 200 γραμμές" aria-label="Ιστορικό"><div id="sLog"></div></div>`;
const frame=make('iframe');frame.name='stockFrame';frame.hidden=true;frame.referrerPolicy='no-referrer';document.body.append(frame);
let state=null,mode='',waiting=null,rec=null,timer=null,photo='',page=0,low=false,processing=false;
const fmt=n=>n.toLocaleString('el-GR'),kind=()=>q('sType').value,test=()=>q('demoMode').getAttribute('aria-pressed')==='true'?'1':'0',busy=()=>!!(rec||waiting||processing);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,'').replace(/Ø/g,'Φ');
const status=(s='',bad=false)=>{q('sMsg').textContent=s;q('sMsg').className=bad?'bad':''};
function controls(){
 root.querySelectorAll('button,input,textarea,select').forEach(b=>b.disabled=busy()&&!(b.id==='sMic'&&rec?.state==='recording'));
 q('sMic').textContent=rec?'Τέλος':'Μικρόφωνο';
 q('sSave').disabled=busy()||!state||mode!==test();
}
function request(action,fields={}){
 return new Promise((resolve,reject)=>{
 const key=q('key').value.trim(),nonce=crypto.randomUUID();
 if(waiting||!navigator.onLine||!/^[a-f0-9]{64}$/i.test(key))return reject(Error('Χρειάζεται σύνδεση και έγκυρο κλειδί στις Ρυθμίσεις.'));
 const form=make('form');form.method='POST';form.target=frame.name;form.action=q('entry').action;form.hidden=true;
 waiting={action,nonce,resolve,reject,timeout:setTimeout(()=>{waiting=null;reject(Error('Χωρίς επιβεβαίωση. Έλεγξε το ιστορικό με Ανανέωση πριν ξαναστείλεις.'))},100000)};
 try{for(const [name,value] of Object.entries({action,drNonce:nonce,key,test:mode,...fields})){const i=make('input');i.type='hidden';i.name=name;i.value=value;form.append(i)}document.body.append(form);form.submit()}
 catch(e){clearTimeout(waiting.timeout);waiting=null;reject(e)}finally{form.remove()}
 })
}
window.addEventListener('message',e=>{
 if(!waiting)return;
 const d=e.data;
 try{const u=new URL(e.origin);if(u.protocol!=='https:'||!(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com')))return;
 let source=e.source,ok=false;for(let i=0;i<8&&source;i++){if(source===frame.contentWindow){ok=true;break}if(source.parent===source)break;source=source.parent}if(!ok)return}catch{return}
 if(d?.type!=='field-engineer-daily-v1'||d.nonce!==waiting.nonce||d.action!==waiting.action)return;
 const w=waiting;waiting=null;clearTimeout(w.timeout);d.ok?w.resolve(d):w.reject(Error(d.message||'Σφάλμα σύνδεσης'))
});
async function run(label,fn){
 if(busy())return;processing=true;controls();status(label);
 try{await fn()}catch(e){status(e.message,true)}finally{processing=false;controls()}
}
const items=()=>state?.items||[],find=name=>items().find(i=>norm(i.name)===norm(name));
function list(){
 const missing=items().filter(i=>i.qty<i.min);
 q('sStats').textContent=state?items().length+' είδη · '+missing.length+' κάτω από το όριο':'Χωρίς ενημέρωση';
 const box=q('sRows');box.replaceChildren();
 for(const i of items().slice().sort((a,b)=>a.name.localeCompare(b.name,'el',{numeric:true}))){
 if(!norm(i.name).includes(norm(q('sSearch').value))||low&&i.qty>=i.min)continue;
 const r=make('button');r.className='row';const a=make('span',i.name);a.append(make('small','Όριο '+fmt(i.min)+' '+i.unit));const diff=make('b',i.min>i.qty?fmt(Math.round((i.min-i.qty)*1000)/1000):'—');if(i.min>i.qty)diff.className='warn';
 r.append(a,make('b',fmt(i.qty)+' '+i.unit),diff);r.onclick=()=>begin('Κατανάλωση',i.name);box.append(r)}
 if(!box.children.length)box.textContent=!state?'':!items().length?'Ξεκίνα με την απογραφή των υλικών σου.':'Δεν βρέθηκαν υλικά.';
 const log=q('sLog');log.replaceChildren();
 for(const [date,type,name,unit,n,qty,min,note,doc] of state?.history||[]){
 const a=make('article');a.append(make('small',new Date(date).toLocaleString('el-GR',{timeZone:'Europe/Athens'})+' · '+type),make('b',name+' · '+fmt(n)+' '+unit),make('div','Υπόλοιπο '+fmt(qty)+' '+unit),make('small',[note,doc].filter(Boolean).join(' · ')));
 if(norm(a.textContent).includes(norm(q('sFind').value)))log.append(a)}
 if(!log.children.length)log.textContent='Δεν βρέθηκαν κινήσεις.'
}
function open(p){page=p;['sList','sEdit','sHistory'].forEach((id,j)=>{q(id).hidden=p!==j;q('sNav').children[j].classList.toggle('on',p===j)});status();list();controls()}
function add(x={}){
 const row=make('fieldset'),count=kind()==='Απογραφή';
 row.innerHTML='<small></small><div class="line"><div class="wide"></div><button class="remove" aria-label="Αφαίρεση">×</button></div><div class="line"><input inputmode="decimal" placeholder="Ποσότητα" aria-label="Ποσότητα"><select aria-label="Μονάδα"><option>τεμ.</option><option>m</option></select></div><small></small>';
 const label=row.firstChild,qty=row.querySelector('input'),unit=row.querySelector('select'),preview=row.lastChild,field=make(count?'input':'select');
 field.setAttribute('aria-label','Υλικό');
 if(count){field.placeholder='π.χ. Σέλα Φ160 × Φ63';field.maxLength=100;field.value=x.name||''}
 else{field.append(new Option('Επίλεξε υλικό',''));for(const i of items())field.append(new Option(i.name,i.name));field.value=find(x.name||'')?.name||'';unit.hidden=true}
 row.querySelector('.wide').append(field);qty.value=x.n??'';unit.value=x.unit||'τεμ.';
 if(x.source){label.textContent=x.source;if(x.uncertain||!field.value)label.className='warn'}
 function read(){
 const name=field.value.trim(),i=find(name),u=count?unit.value:i?.unit,n=Number(qty.value.replace(',','.'));
 if(!name||(!count&&!i))throw Error('Επίλεξε υλικό. Για νέο είδος χρειάζεται πρώτα απογραφή.');
 if(count&&i)throw Error('Υπάρχει ήδη. Χρησιμοποίησε Διόρθωση.');
 if(!/^\d+([.,]\d{1,3})?$/.test(qty.value)||n>1e9||(u==='τεμ.'&&!Number.isInteger(n))||(!n&&['Κατανάλωση','Παραλαβή','Επιστροφή'].includes(kind())))throw Error('Έλεγξε την ποσότητα. Τα τεμάχια είναι ακέραια.');
 const old=i?.qty||0,next=count||kind()==='Διόρθωση'?n:kind()==='Όριο'?old:Math.round((old+(kind()==='Κατανάλωση'?-n:n))*1000)/1000;
 if(next<0)throw Error('Διαθέσιμα μόνο '+fmt(old)+' '+u);
 const info=kind()==='Όριο'?'Όριο '+fmt(i.min)+' → '+fmt(n)+' '+u:fmt(old)+' → '+fmt(next)+' '+u;
 return {name,unit:u,n,info}
 }
 row.read=read;row.refresh=()=>{try{preview.textContent=read().info}catch(e){const i=find(field.value);preview.textContent=(i?'Διαθέσιμα '+fmt(i.qty)+' '+i.unit+' · ':'')+(qty.value?e.message:'')}};
 row.oninput=row.refresh;row.querySelector('button').onclick=()=>row.remove();row.refresh();q('sLines').append(row)
}
const lines=()=>Array.from(q('sLines').children);
function clearPhoto(){photo='';q('sPhoto').value='';q('sImg').removeAttribute('src');q('sImg').hidden=q('sClear').hidden=true}
function reset(type='Κατανάλωση',name=''){
 q('sType').value=type;q('sType').dataset.last=type;
 for(const id of ['sNote','sDoc','sText'])q(id).value='';
 clearPhoto();q('sAI').hidden=!['Παραλαβή','Κατανάλωση','Απογραφή'].includes(type);q('sReceipt').hidden=type!=='Παραλαβή';
 q('sHelp').textContent=({'Απογραφή':'Νέο είδος και πραγματικό αρχικό υπόλοιπο. Γράψε όλες τις διαμέτρους.','Διόρθωση':'Γράψε το νέο συνολικό υπόλοιπο και την αιτιολογία.','Όριο':'Γράψε το ελάχιστο επιθυμητό απόθεμα.','Παραλαβή':'Προσθήκη στο υπόλοιπο. Φωτογράφισε το δελτίο και πάτησε Ανάλυση AI ή συμπλήρωσε χειροκίνητα.','Κατανάλωση':'Αφαίρεση από το υπόλοιπο. Υπαγόρευσε όσα χρησιμοποίησες ή επίλεξε υλικά.','Επιστροφή':'Προσθήκη των αχρησιμοποίητων υλικών που επέστρεψαν.'})[type];
 q('sLines').replaceChildren();add({name})
}
function dirty(){return photo||['sNote','sDoc','sText'].some(id=>q(id).value)||lines().some(r=>r.querySelector('.wide>*').value||r.querySelector('input[inputmode]').value)}
function begin(t,name=''){if(dirty()&&!confirm('Να καθαριστεί η προηγούμενη φόρμα;')){q('sType').value=q('sType').dataset.last;return}reset(t,name);open(1)}
function refresh(){run('Ενημέρωση από Google Sheets…',async()=>{
 state=null;list();const saved=lines().map(r=>[r.querySelector('.wide>*').value,r.querySelector('input[inputmode]').value,r.querySelector('select').value,r.firstChild.textContent]);
 state=(await request('stock-get-v1')).stock;list();
 if(!dirty())reset(items().length?'Κατανάλωση':'Απογραφή');
 else{q('sLines').replaceChildren();saved.forEach(([name,n,unit,source])=>add({name,n,unit,source}))}
 status('Ενημερώθηκε από το Sheet.')
 })}
q('sType').onchange=()=>begin(kind());q('sReload').onclick=refresh;q('sCount').onclick=()=>begin('Απογραφή');
q('sReset').onclick=()=>begin(kind());q('sAdd').onclick=()=>add();
q('sLow').onclick=()=>{low=!low;q('sLow').classList.toggle('on',low);list()};
q('sSearch').oninput=q('sFind').oninput=list;
Array.from(q('sNav').children).forEach((b,j)=>b.onclick=()=>open(j));
q('sSave').onclick=()=>{
 try{
 const rows=lines().map(r=>r.read()),note=q('sNote').value.trim(),doc=q('sDoc').value.trim();
 if(!rows.length||new Set(rows.map(i=>norm(i.name))).size!==rows.length)throw Error('Χρειάζεται μία γραμμή ανά είδος.');
 if(kind()==='Διόρθωση'&&!note)throw Error('Χρειάζεται αιτιολογία.');
 if(mode!==test()||!state)throw Error('Άνοιξε ξανά την Αποθήκη.');
 if(!confirm((mode==='1'?'ΔΟΚΙΜΗ · ':'')+kind()+'\n'+rows.map(i=>i.name+' · '+i.info).join('\n')+'\n'+doc+'\nΚαταχώριση;'))return;
 const payload=JSON.stringify({type:kind(),version:state.version,note,doc,lines:rows.map(({name,unit,n})=>({name,unit,n}))});
 run('Αποθήκευση…',async()=>{state=(await request('stock-save-v1',{batch:crypto.randomUUID(),payload})).stock;reset();open(0);status('Καταχωρίστηκαν '+rows.length+' είδη στο Sheet.')})
 }catch(e){status(e.message,true)}
};
q('sPhoto').onchange=()=>{const file=q('sPhoto').files[0];if(!file)return;run('Προετοιμασία φωτογραφίας…',async()=>{
 clearPhoto();const bitmap=await createImageBitmap(file),canvas=make('canvas'),scale=Math.min(1,2200/Math.max(bitmap.width,bitmap.height));
 canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 const url=canvas.toDataURL('image/jpeg',.84);if(url.length>3600000)throw Error('Πολύ μεγάλη εικόνα. Φωτογράφισε μόνο τις γραμμές.');
 photo=url.split(',')[1];q('sImg').src=url;q('sImg').hidden=q('sClear').hidden=false;status('Έλεγξε την εικόνα και πάτησε Ανάλυση AI.')
 })};
q('sClear').onclick=clearPhoto;
async function analyze(){
 const text=q('sText').value.trim();if(!text&&!photo)throw Error('Δώσε κείμενο ή φωτογραφία.');
 status('Αναγνώριση υλικών…');
 const d=(await request('stock-ai-v1',{operation:kind(),photo,text,catalog:JSON.stringify(items().map(i=>[i.name,i.unit]))})).stock;
 if(!d.lines.length)throw Error('Δεν αναγνωρίστηκαν υλικά. Συμπλήρωσε χειροκίνητα.');
 if(lines().some(r=>r.querySelector('.wide>*').value||r.querySelector('input[inputmode]').value)&&!confirm('Αντικατάσταση των γραμμών της φόρμας με τις προτάσεις AI;')){status('Οι γραμμές διατηρήθηκαν.');return}
 q('sLines').replaceChildren();
 for(const x of d.lines){const i=find(x.name);if(x.uncertain||!x.unit||(i&&i.unit!==x.unit)){x.uncertain=true;x.n=null;if(kind()!=='Απογραφή')x.name=''}add(x)}
 if(kind()==='Παραλαβή'&&d.doc&&!q('sDoc').value)q('sDoc').value=d.doc;
 status('Πρόταση AI · '+d.lines.length+' γραμμές. Έλεγξε είδη, διαμέτρους και ποσότητες πριν την καταχώριση.')
}
q('sAnalyze').onclick=()=>run('Ανάλυση…',analyze);
q('sMic').onclick=async()=>{if(rec){if(typeof rec.stop==='function'&&rec.state==='recording'){q('sMic').disabled=true;rec.stop();}return;}if(busy())return;if(!navigator.onLine||!(/^[a-f0-9]{64}$/i.test(q('key').value.trim())))return status('Χρειάζεται Internet και έγκυρο κλειδί εφαρμογής για φωνή. Μπορείς να πληκτρολογήσεις.',true);if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return status('Το μικρόφωνο δεν υποστηρίζεται. Χρησιμοποίησε το πληκτρολόγιο.',true);rec={};controls();let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});const preferred=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));const opts={audioBitsPerSecond:32000};if(preferred)opts.mimeType=preferred;const r=new MediaRecorder(stream,opts);rec=r;let parts=[],failed=false;const cleanup=()=>{clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());};r.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};r.onerror=()=>{failed=true;cleanup();rec=null;controls();status('Η ηχογράφηση απέτυχε.',true);};r.onstop=async()=>{cleanup();if(failed)return;const mime=(r.mimeType||parts[0]?.type||'').split(';')[0];const blob=new Blob(parts,{type:mime});if(!blob.size||blob.size>2000000||!['audio/webm','audio/ogg','audio/mp4','audio/wav'].includes(mime)){rec=null;controls();return status('Κενή ή μη συμβατή ηχογράφηση. Δοκίμασε ξανά.',true);}try{const base64=await new Promise((ok,no)=>{const rd=new FileReader();rd.onload=()=>ok(String(rd.result).split(',')[1]);rd.onerror=no;rd.readAsDataURL(blob);});rec=null;run('Απομαγνητοφώνηση…',async()=>{const d=await request('daily-transcribe-v1',{audio:base64,mime});q('sText').value=(q('sText').value+' '+d.transcript).trim();if(photo)status('Έλεγξε το κείμενο και πάτησε Ανάλυση AI για αποστολή της εικόνας.');else await analyze()});}catch(_){rec=null;controls();status('Αδυναμία ανάγνωσης ήχου.',true);}};r.start();controls();status('Σε ακούω… Πάτησε Τέλος όταν ολοκληρώσεις.');timer=setTimeout(()=>{if(r.state==='recording')r.stop();},90000);}catch(_){if(stream)stream.getTracks().forEach(t=>t.stop());rec=null;controls();status('Δεν άνοιξε το μικρόφωνο. Έλεγξε την άδεια πρόσβασης.',true);}};
q('sCSV').onclick=()=>{
 if(!state)return;
 const rows=[['Υλικό','Μονάδα','Υπόλοιπο','Όριο','Έλλειψη'],...items().map(i=>[i.name,i.unit,String(i.qty).replace('.',','),String(i.min).replace('.',','),String(Math.max(0,Math.round((i.min-i.qty)*1000)/1000)).replace('.',',')])];
 const a=make('a');a.download=(mode==='1'?'TEST_':'')+'Stock.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(v=>'"'+v.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
};
q('sOrder').onclick=async()=>{const t=items().filter(i=>i.qty<i.min).map(i=>i.name+' · '+fmt(Math.round((i.min-i.qty)*1000)/1000)+' '+i.unit).join('\n');if(!t)return status('Δεν υπάρχουν καταγεγραμμένες ελλείψεις.');try{await navigator.clipboard.writeText('Ελλείψεις · Νέοι Επιβάτες\n'+t);status('Αντιγράφηκαν οι ελλείψεις.')}catch{status(t)}};
q('stockOpen').onclick=()=>{if(root.hidden)window.FEAttendance.tab('stock')};
window.FEStock={busy,show:visible=>{
 root.hidden=!visible;if(!visible)return;
 if(mode!==test()){mode=test();state=null;reset();q('sSearch').value='';low=false;q('sLow').classList.remove('on')}
 q('sMode').textContent=mode==='1'?'ΔΟΚΙΜΗ · STOCK_TEST':'ΝΕΟΙ ΕΠΙΒΑΤΕΣ · STOCK';
 open(0);refresh()
}};
new MutationObserver(()=>{if(!root.hidden&&mode!==test()){q('sSave').disabled=true;status('Η λειτουργία άλλαξε. Επίλεξε Πεδίο και άνοιξε ξανά την Αποθήκη.',true)}}).observe(q('demoMode'),{attributes:true,attributeFilter:['aria-pressed']});
})();

(()=>{'use strict';
const q=id=>document.getElementById(id),make=(tag,txt)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;return a};
const mic='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8"/></svg>';
document.querySelector('.hero').insertAdjacentHTML('afterend','<div id="mpDock"><button id="pcOpen" aria-haspopup="dialog"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3Q10 12 1 13Q10 14 10 23Q11 14 20 13Q11 12 10 3ZM19 1V7M16 4H22"/></svg>Ρώτησε για το έργο</button><button type="button" id="mpVoice" aria-label="Φωνητική ερώτηση στον βοηθό">'+mic+'</button></div>');
const d=make('dialog');d.id='pc';document.body.append(d);
d.setAttribute('aria-labelledby','pcTitle');
d.innerHTML=`<div class="pcBar"><div><strong id="pcTitle">Βοηθός έργου</strong><small id="pcMode"></small></div><button id="pcNew">Νέα συζήτηση</button><button id="pcClose" aria-label="Κλείσιμο" autofocus>×</button></div>
<div id="pcFeed" role="log"><div id="pcIntro"><h2>Τι θέλεις να ελέγξεις;</h2><p>Γράψε ή μίλησε. Οι απαντήσεις δεν αλλάζουν τις καταχωρίσεις σου.</p>
<button>Ποια υλικά τελειώνουν;</button><button>Πόσες μούφες Φ63 έχω;</button><button>Πόσα μεροκάματα καταγράφηκαν αυτόν τον μήνα;</button><button>Τι δείχνει το σχέδιο του εκκενωτή;</button></div><div id="pcLog"></div></div>
<div id="pcPanel" hidden><div class="pcBar"><b>Αρχεία έργου</b><button id="pcRefresh">Ανανέωση</button><button id="pcDone">Έτοιμο</button></div><div id="pcFiles"></div></div>
<div id="pcFooter"><div id="pcStatus" role="status"></div><div class="pcBar"><button id="pcPick">Αρχεία · Αυτόματα</button><button id="pcCancel" hidden>Ακύρωση</button></div>
<div id="pcWrite"><textarea rows="1" id="pcText" maxlength="1600" aria-label="Ερώτηση" placeholder="Γράψε μια ερώτηση…"></textarea><button id="pcTalk" aria-label="Μίλησε">${mic}</button><button id="pcSend" aria-label="Αποστολή" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></div>
<small>Στην OpenAI στέλνονται η ερώτηση, τυχόν ήχος, πρόσφατα μηνύματα, ονόματα αρχείων και σχετικές πηγές.</small></div>`;
const test=()=>q('demoMode').getAttribute('aria-pressed')==='true'?'1':'0';
let mode='',waiting=null,history=[],selected=[],busy=false,rec=null,timer,token=0;
const frame=make('iframe');frame.name='projectFrame';frame.hidden=true;frame.referrerPolicy='no-referrer';document.body.append(frame);
function request(action,fields={}){
 return new Promise((resolve,reject)=>{
 const key=q('key').value.trim(),nonce=crypto.randomUUID();
 if(waiting||!navigator.onLine||!/^[a-f0-9]{64}$/i.test(key))return reject(Error('Χρειάζεται σύνδεση και έγκυρο κλειδί στις Ρυθμίσεις.'));
 const form=make('form');form.method='POST';form.target=frame.name;form.action=q('entry').action;form.hidden=true;
 waiting={action,nonce,resolve,reject,timeout:setTimeout(()=>{waiting=null;reject(Error('Η απάντηση καθυστέρησε. Δοκίμασε με μικρότερη περίοδο ή ένα αρχείο.'))},220000)};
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
 const w=waiting;waiting=null;clearTimeout(w.timeout);d.ok?w.resolve(d):w.reject(Object.assign(Error(d.message||'Σφάλμα σύνδεσης'),{code:d.code}))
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
 for(const el of d.querySelectorAll('button:not(#pcClose,#pcTalk,#pcCancel)'))el.disabled=busy||!!rec;
 q('pcPick').textContent='Αρχεία · '+(selected.length||'Αυτόματα');q('pcPick').hidden=mode==='1'||!!rec;
 q('pcNew').hidden=!history.length;
 box.style.height='auto';box.style.height=Math.min(110,box.scrollHeight+2)+'px'
}
function reset(){log.replaceChildren();q('pcIntro').hidden=false;history=[];selected=[];box.value='';panel.hidden=true;q('pcFiles').replaceChildren();status('');update()}
q('pcOpen').onclick=()=>{if(mode!==test()){if(busy)return alert('Περίμενε την προηγούμενη απάντηση.');mode=test();reset()}
 q('pcMode').textContent=mode==='1'?'Δοκιμή · Χωρίς τεύχη':'Βοηθός ύδρευσης · OpenAI';
 d.showModal();fit();update();feed.scrollTop=feed.scrollHeight};
q('mpVoice').onclick=()=>{
 q('pcOpen').click();
 if(!d.open||busy||rec)return;
 if(box.value.trim()){status('Έχεις ήδη γράψει ερώτηση. Στείλε τη ή καθάρισέ τη για να μιλήσεις.');return}
 talk.click()
};
q('pcClose').onclick=()=>{cancel();d.close()};d.oncancel=()=>cancel();
q('pcNew').onclick=()=>{if(confirm('Να καθαριστεί η τρέχουσα συνομιλία;'))reset()};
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
 area.replaceChildren();panel.hidden=false;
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
function local(key,fn){try{const v=JSON.parse(localStorage.getItem(key)||'null');return JSON.stringify(v?fn(v):[])}catch(_){return 'unavailable'}}
async function ask(blob){
 const question=blob?'':box.value.trim();if(busy||rec||(!question&&!blob))return;
 busy=true;panel.hidden=true;update();status(blob?'Ακούω την ερώτηση…':'Ελέγχω τα στοιχεία του έργου…');
 try{
 const args={question,history:JSON.stringify(history.slice(-10)),files:JSON.stringify(selected)};
 if(blob)args.audio=await stockWav(blob);
 if(mode==='0'){
 try{args.tasks=JSON.stringify(window.FEPlan.notes())}catch(_){args.tasks='unavailable'}
 args.routes=local('field-engineer.private.network.v1',v=>v.routes.map(({id,name,area})=>({id,name,area})))
 }
 const {chat:r}=await request('project-chat-v1',args);
 if(!r?.answer)throw Error('Χρειάζεται ενημέρωση Apps Script.');
 q('pcIntro').hidden=true;const u=make('div',r.question),a=make('div',r.answer);u.className='pcMe';a.className='pcAnswer';log.append(u,a);
 for(const w of r.warnings)a.append(make('aside',w));
 if(r.sources.length||r.links.length){
 const refs=make('details');refs.append(make('summary','Πηγές που ελέγχθηκαν'));
 for(const t of r.sources)refs.append(make('p',t));
 for(const f of r.links)refs.append(link(f.name,f.url));a.append(refs)}
 history.push({role:'user',text:r.question},{role:'assistant',text:r.answer.slice(0,2000),files:r.links.map(x=>x.name)});
 history=history.slice(-10);box.value='';selected=[];status('');u.scrollIntoView({block:'start'})
 }catch(e){status(e.message||'Δεν πήρα απάντηση. Δοκίμασε ξανά.')}finally{busy=false;update()}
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
 r.start();timer=setTimeout(()=>{if(r.state==='recording')r.stop()},60000);talk.textContent='Τέλος';talk.setAttribute('aria-label','Τέλος και αποστολή');status('Μίλησε τώρα · Με το Τέλος ή στα 60″ γίνεται αποστολή.')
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

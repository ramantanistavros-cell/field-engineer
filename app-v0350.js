
'use strict';
const $=id=>document.getElementById(id);
const PRIVATE_API="https://script.google.com/macros/s/AKfycbwrMF-Heb-SXuIy0JskmQwZznpdFJXgeWO9Tzo5w5u6ODNygwffx3SCU621fh2HcvPL/exec";
const validPrivateKey=s=>/^[a-f0-9]{64}$/i.test(s);
let lockedLocation=null, routeUncertain=false, demoMode=false;
const IC={"pin": "<svg viewBox=\"0 0 24 24\"><path d=\"M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/></svg>", "node": "<svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"5\" r=\"3\"/><circle cx=\"5\" cy=\"19\" r=\"3\"/><circle cx=\"19\" cy=\"19\" r=\"3\"/><path d=\"m10 8-4 8m8-8 4 8M8 19h8\"/></svg>", "mic": "<svg viewBox=\"0 0 24 24\"><rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\"/><path d=\"M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8\"/></svg>", "work": "<svg viewBox=\"0 0 24 24\"><rect x=\"5\" y=\"4\" width=\"14\" height=\"18\" rx=\"2\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"5\" rx=\"1\"/><path d=\"m9 14 2 2 4-5\"/></svg>", "camera": "<svg viewBox=\"0 0 24 24\"><path d=\"M3 7h4l2-3h6l2 3h4v13H3z\"/><circle cx=\"12\" cy=\"13\" r=\"4\"/></svg>", "gallery": "<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3\"/><circle cx=\"8\" cy=\"8\" r=\"2\"/><path d=\"m3 17 6-6 4 4 3-3 5 5\"/></svg>", "settings": "<svg viewBox=\"0 0 24 24\"><path d=\"M10 3h4l1 3 3 1 3 2-1 3 1 3-3 2-3 1-1 3h-4l-1-3-3-1-3-2 1-3-1-3 3-2 3-1z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>", "refresh": "<svg viewBox=\"0 0 24 24\"><path d=\"M20 8a8 8 0 0 0-14-2L3 9m0-5v5h5m-4 7a8 8 0 0 0 14 2l3-3m0 5v-5h-5\"/></svg>", "layers": "<svg viewBox=\"0 0 24 24\"><path d=\"m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5\"/></svg>", "save": "<svg viewBox=\"0 0 24 24\"><path d=\"M4 3h13l4 4v14H3V3Zm3 0v7h10V3M7 21v-7h10v7\"/></svg>", "water": "<svg viewBox=\"0 0 24 24\"><path d=\"M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-13Z\"/></svg>"};
const categories=['ΠΑΡΟΧΗ','ΟΚΩ ΚΑΘΕΤΑ','ΟΚΩ ΠΑΡΑΛΛΗΛΑ','ΒΑΝΑ','ΕΚΚΕΝΩΤΗΣ','ΑΕΡΕΞΑΓΩΓΟΣ','ΕΞΑΡΤΗΜΑ','ΤΑΦ','ΜΠΕΤΟΝ','ΔΕΞΑΜΕΝΗ','ΠΡΟΓΡΑΜΜΑ','ΑΣΦΑΛΤΙΚΑ'];
const colors=['#42a5f5','#d32f2f','#d32f2f','#7b1fa2','#7b1fa2','#ab47bc','#1976d2','#1976d2','#757575','#1976d2','#ffa726','#465969'];
function norm(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();}
function hints(t){const s=norm(t),found=[];
 if(/ΠΑΡΟΧ/.test(s))found.push('ΠΑΡΟΧΗ');
 if(/ΠΑΡΑΛΛΗΛ/.test(s))found.push('ΟΚΩ ΠΑΡΑΛΛΗΛΑ');
 if(/ΚΑΘΕΤ|ΔΙΑΓΩΝ/.test(s))found.push('ΟΚΩ ΚΑΘΕΤΑ');
 if(/ΕΚΚΕΝΩΤ/.test(s))found.push('ΕΚΚΕΝΩΤΗΣ');
 if(/ΑΕΡΕΞΑΓ|ΑΕΡΑΓΩΓ|ΑΕΡΟΕΞΑΓ/.test(s))found.push('ΑΕΡΕΞΑΓΩΓΟΣ');
 if(/ΒΑΝ[ΑΕΩ]|ΔΙΚΛΕΙΔ/.test(s))found.push('ΒΑΝΑ');
 if(/(?:^|[^Α-Ω])ΤΑΦ(?:$|[^Α-Ω])/.test(s))found.push('ΤΑΦ');
 if(/ΜΟΥΦ|ΕΞΑΡΤΗΜ|ΣΕΛΛ|ΣΕΛΑ|ΓΩΝΙ/.test(s))found.push('ΕΞΑΡΤΗΜΑ');
 if(/ΜΠΕΤΟΝ|ΤΣΙΜΕΝΤ|ΒΡΑΧ|ΣΚΥΡΟΔΕΜ|ΣΚΛΗΡ[ΟΑ] ΕΔΑΦ/.test(s))found.push('ΜΠΕΤΟΝ');
 if(/ΔΕΞΑΜΕΝ/.test(s))found.push('ΔΕΞΑΜΕΝΗ');
 if(/ΠΡΟΓΡΑΜΜ/.test(s))found.push('ΠΡΟΓΡΑΜΜΑ');
 if(/ΑΣΦΑΛΤ/.test(s))found.push('ΑΣΦΑΛΤΙΚΑ');
 return [...new Set(found)];}
function clean(t){return t.trim().replace(/^(?:και|επίσης|συναντήσαμε|βρήκαμε|βάλαμε|τοποθετήσαμε|βγάλαμε|έγιναν)\s+/iu,'').trim();}
function qualifier(t){return /^(?:(?:Η|ΟΙ|ΤΟ|ΤΑ)\s+)?(?:ΜΙΑ|ΜΙΑΣ|ΕΝΑ|ΕΝΑΣ|ΔΥΟ|ΤΡΕΙΣ|ΤΡΙΑ|ΤΕΣΣΕΡΙΣ|\d+)\s+(?:ΠΑΝΩ|ΚΑΤΩ|ΜΕΓΑΛΥΤ|ΜΙΚΡΟΤ|ΕΙΝΑΙ|ΜΗΚΟΥΣ)|^(?:ΠΑΝΩ|ΚΑΤΩ|ΜΗΚΟΥΣ|ΜΕΓΑΛΥΤ|ΜΙΚΡΟΤ)/.test(norm(t));}
function waterTitle(t){const m=t.match(/^(\d+|μία|μια|ένα|δύο|δυο|τρεις|τρείς|τέσσερις|πέντε|έξι|επτά|εφτά|οκτώ|οχτώ|εννέα|εννιά|δέκα)\s+(παροχ(?:ή|ές|ης|ων))(?=$|[\s,])/iu);if(!m)return t;const n={'ΜΙΑ':1,'ΕΝΑ':1,'ΔΥΟ':2,'ΤΡΕΙΣ':3,'ΤΕΣΣΕΡΙΣ':4,'ΠΕΝΤΕ':5,'ΕΞΙ':6,'ΕΠΤΑ':7,'ΕΦΤΑ':7,'ΟΚΤΩ':8,'ΟΧΤΩ':8,'ΕΝΝΕΑ':9,'ΕΝΝΙΑ':9,'ΔΕΚΑ':10}[norm(m[1])]||Number(m[1]);return n>0?`${n}* Παροχές${t.slice(m[0].length)}`:t;}
function parseWork(text){const chunks=String(text).split(/[,.](?!\d)|(?<!\d)[,.]|[;!\n]+|\s+(?:και|επίσης)\s+/iu).map(clean).filter(Boolean);const rows=[];
 for(const c of chunks){const hs=hints(c),prev=rows.at(-1);if(!hs.length&&prev&&prev.category==='ΠΑΡΟΧΗ'&&qualifier(c)){prev.title+=', '+c;continue;}
 const ambiguous=hs.length!==1||/(?:^|[^Α-Ω])(?:ΔΕΝ|ΟΧΙ|ΙΣΩΣ|ΜΗΠΩΣ)(?:$|[^Α-Ω])/u.test(norm(c));
 const cat=ambiguous?'':hs[0];rows.push({title:cat==='ΠΑΡΟΧΗ'?waterTitle(c):c,category:cat,uncertain:ambiguous});}
 return rows;}
let rec=null,rows=[],submitted=false,dirty=false,photoBusy=false;
let aiPending=null,fieldAudio=null,fieldTimer=0;const AI_PREF='field-engineer.ai.enabled.v1';try{$('aiEnabled').checked=localStorage.getItem(AI_PREF)!=='0';}catch(_){}
let saveState='idle', receiptTimer=0, pendingNonce='', pendingRequest='', pendingCounts=null, lastSaved=null;
function groupLabel(total,photoCount){return total+' '+(total===1?'εργασία':'εργασίες')+' · '+photoCount+' '+(photoCount===1?'φωτογραφία':'φωτογραφίες');}
function validRows(){return rows.length>0&&rows.length<=20&&!dirty&&rows.every(r=>r.category&&r.title.trim()&&r.title.trim().length<=120&&!/^[=+\-@]/.test(r.title.trim())&&!/[\x00-\x1f\x7f]/.test(r.title.trim()));}
function update(){
 window.Atlas?.update();
 $('count').textContent=rows.length+' '+(rows.length===1?'εργασία':'εργασίες');
 $('photoCount').textContent=photoTotal()+' / 6';
 $('saveCount').textContent=saveState==='saving'?'Αποστολή σε εξέλιξη…':saveState==='queued'?'Εκκρεμεί αποστολή':saveState==='uncertain'||saveState==='error'?'Εκκρεμεί επιβεβαίωση':groupLabel(rows.length,photoTotal());
 $('emptyWork').hidden=rows.length>0;
 $('save').disabled=saveState!=='success'&&(photoBusy||!!rec||submitted||!validRows());
 $('save').textContent=saveState==='saving'?'Αποθήκευση…':saveState==='success'?'＋ Νέα εργασία':navigator.onLine?'Αποθήκευση':'Αποθήκευση στη συσκευή';
 $('add').disabled=photoBusy||submitted||rows.length>=20;
 $('parse').disabled=photoBusy||submitted||!!fieldAudio||!!rec||!$('transcript').value.trim();
 $('mic').disabled=submitted||(!rec&&(photoBusy||!!fieldAudio||!!$('transcript').value.trim()||rows.length>=20))||(!!rec&&typeof rec.stop!=='function');
 $('fieldRetryAudio').hidden=!fieldAudio;$('fieldDiscardAudio').hidden=!fieldAudio;$('fieldRetryAudio').disabled=photoBusy||submitted;$('fieldDiscardAudio').disabled=photoBusy||submitted;$('drOpen').disabled=!!rec||photoBusy||!!aiPending;$('attOpen').disabled=!!rec||photoBusy||!!aiPending;$('stockOpen').disabled=$('planOpen').disabled=!!rec||photoBusy||!!aiPending; 
 $('transcript').disabled=photoBusy||submitted||!!rec||!!fieldAudio;
 $('parseLocal').disabled=photoBusy||submitted||!!fieldAudio||!!rec||!$('transcript').value.trim();$('aiEnabled').disabled=photoBusy||submitted;
 $('parse').textContent=$('aiEnabled').checked&&navigator.onLine?'Αναγνώριση με AI':'Προσθήκη από κείμενο';$('aiModeLabel').textContent=$('aiEnabled').checked?(navigator.onLine?'AI ενεργό':'Offline · τοπικοί κανόνες'):'Τοπική αναγνώριση · ενεργοποίησε AI στις ρυθμίσεις';
 $('reset').disabled=photoBusy||!!rec||!!fieldAudio||saveState==='saving';
 for(const b of document.querySelectorAll('[data-quick]'))b.disabled=photoBusy||submitted||rows.length>=20;
 $('retry').hidden=!['queued','uncertain','error'].includes(saveState);$('retry').disabled=!navigator.onLine;$('retry').textContent=saveState==='queued'?'Αποστολή εκκρεμότητας':'Έλεγχος / επανάληψη';
 $('fallback').hidden=!navigator.onLine||(saveState!=='uncertain'&&saveState!=='error');
 $('reset').hidden=!rows.length; $('reset').textContent=saveState==='success'?'＋ Νέα εργασία':'Νέα ομάδα εργασιών';
 $('editKeyButton').disabled=saveState==='saving';
}
function changed(){if(submitted)return;lockedLocation=null;$('requestId').value='';saveState='idle';lastSaved=null;update();}
function render(){const root=$('items');root.replaceChildren();rows.forEach((r,i)=>{const div=document.createElement('div');div.className='item';div.style.borderLeftColor=colors[categories.indexOf(r.category)]||'#be8500';const head=document.createElement('div');head.className='itemhead';const txt=document.createElement('span');txt.textContent='Εργασία '+(i+1);const rm=document.createElement('button');rm.type='button';rm.className='remove';rm.textContent='Αφαίρεση';rm.disabled=submitted||photoBusy;rm.onclick=()=>{rows.splice(i,1);changed();render();};head.append(txt,rm);div.append(head);
 const l=document.createElement('label');l.textContent='Τίτλος';const input=document.createElement('input');input.value=r.title;input.disabled=submitted||photoBusy;input.oninput=()=>{r.title=input.value;changed();};l.append(input);div.append(l);
 const lc=document.createElement('label');lc.textContent='Κατηγορία';const sel=document.createElement('select');for(const c of ['',...categories]){const opt=document.createElement('option');opt.value=c;opt.textContent=c||'— επίλεξε κατηγορία —';sel.append(opt);}sel.value=r.category;sel.disabled=submitted||photoBusy;sel.onchange=()=>{r.category=sel.value;div.style.borderLeftColor=colors[categories.indexOf(r.category)]||'#be8500';changed();};lc.append(sel);div.append(lc);
 if(r.uncertain){const w=document.createElement('small');w.className='warning';w.textContent='Έλεγξε την κατηγορία και την περιγραφή.';div.append(w);}div.append(photoPanel(r));root.append(div);});update();}

const MAX_PHOTOS=6, MAX_PER_WORK=3, MAX_JPEG=220000;
function photoTotal(){return rows.reduce((n,r)=>n+(r.photos?.length||0),0);}
async function compressPhoto(file){
 if(!file.type.startsWith('image/')||file.size>25000000)throw Error('Επίλεξε εικόνα έως 25 MB.');
 const url=URL.createObjectURL(file), image=new Image();
 try{await new Promise((ok,no)=>{image.onload=ok;image.onerror=()=>no(Error('Η εικόνα δεν ανοίγει.'));image.src=url;});
 const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
 if(!ctx||!image.naturalWidth||!image.naturalHeight)throw Error('Αδυναμία επεξεργασίας εικόνας.');
 for(const max of [1600,1200,900,640]){const ratio=Math.min(1,max/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
 for(const q of [.8,.65,.5]){const data=canvas.toDataURL('image/jpeg',q);if(data.startsWith('data:image/jpeg;base64,')&&data.length<=Math.floor(MAX_JPEG/3)*4+23)return data;}}
 throw Error('Η φωτογραφία δεν συμπιέστηκε αρκετά.');
 }finally{URL.revokeObjectURL(url);}
}
function photoPanel(r){
 const box=document.createElement('div');box.className='photoPanel';
 const head=document.createElement('div');head.className='photoHead';
 const title=document.createElement('strong');title.textContent='Φωτογραφίες';
 const badge=document.createElement('span');badge.className='counter';badge.textContent=(r.photos?.length||0)+'/3';head.append(title,badge);box.append(head);
 const grid=document.createElement('div');grid.className='photoGrid';
 (r.photos||[]).forEach((data,i)=>{const wrap=document.createElement('div');wrap.className='thumb';const im=document.createElement('img');im.src=data;im.alt='Φωτογραφία '+(i+1);wrap.append(im);const rm=document.createElement('button');rm.type='button';rm.className='thumbRemove';rm.textContent='×';rm.setAttribute('aria-label','Διαγραφή φωτογραφίας '+(i+1));rm.disabled=submitted||photoBusy;rm.onclick=()=>{r.photos.splice(i,1);changed();render();};wrap.append(rm);grid.append(wrap);});
 const picks=document.createElement('div');picks.className='photoActions';
 for(const camera of [true,false]){const lab=document.createElement('label');lab.className='photoPick';const icon=document.createElement('span');icon.className='photoIcon';icon.innerHTML=camera?IC.camera:IC.gallery;const text=document.createElement('span');text.textContent=camera?'Κάμερα':'Συλλογή';lab.append(icon,text);const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.setAttribute('aria-label',camera?'Λήψη φωτογραφίας':'Επιλογή φωτογραφιών');if(camera)inp.setAttribute('capture','environment');else inp.multiple=true;inp.disabled=submitted||photoBusy||(r.photos?.length||0)>=MAX_PER_WORK||photoTotal()>=MAX_PHOTOS;lab.classList.toggle('disabled',inp.disabled);lab.append(inp);picks.append(lab);
 inp.onchange=async()=>{if(photoBusy||submitted)return;const files=Array.from(inp.files||[]);if(!files.length)return;photoBusy=true;changed();render();setMessage('Επεξεργασία φωτογραφιών…','busy');try{r.photos=r.photos||[];for(const f of files){if(r.photos.length>=MAX_PER_WORK||photoTotal()>=MAX_PHOTOS){setMessage('Όριο: 3 ανά εργασία, 6 ανά ομάδα.','warn');break;}r.photos.push(await compressPhoto(f));}if($('result').dataset.state==='busy')setMessage('Οι φωτογραφίες είναι έτοιμες. Αποθήκευσε την ομάδα.','neutral');}catch(err){setMessage(err.message,'warn');}finally{photoBusy=false;changed();render();}};
 }box.append(grid,picks);return box;}

function appendSuggestions(next,label){
 if(!Array.isArray(next)||!next.length){$('parseWarning').textContent='Δεν αναγνωρίστηκε εργασία. Έλεγξε το κείμενο ή πρόσθεσε χειροκίνητα.';dirty=!!$('transcript').value.trim();update();return;}
 if(rows.length+next.length>20){$('parseWarning').textContent='Μέγιστο 20 εργασίες ανά ομάδα. Χώρισε την καταγραφή.';dirty=true;update();return;}
 window.Atlas?.readied(rows.length);rows.push(...next);$('transcript').value='';dirty=false;changed();$('parseWarning').textContent=next.some(r=>r.uncertain)?'Έλεγξε τις ασαφείς εργασίες πριν αποθηκεύσεις.':'';$('speech').textContent=label+' · '+next.length+' προτάσεις. Έλεγξε τίτλους και ποσότητες.';render();
}
function parseLocal(){if(submitted||photoBusy||rec||fieldAudio)return;const input=$('transcript').value.trim();if(input)appendSuggestions(parseWork(input),'Τοπικοί κανόνες');}
function aiFail(message){if(!aiPending)return;clearTimeout(aiPending.timer);aiPending=null;photoBusy=false;dirty=!!fieldAudio||!!$('transcript').value.trim();$('manualEntry').open=true;$('parseWarning').textContent=message+(fieldAudio?' Ο ήχος διατηρήθηκε όσο η εφαρμογή είναι ανοιχτή. Πάτησε επανάληψη ή απόρριψη.':' Το κείμενο διατηρήθηκε. Δοκίμασε ξανά ή πάτησε Τοπική αναγνώριση.');$('speech').textContent='Η ανάλυση AI δεν ολοκληρώθηκε.';render();}
function parse(){
 if(submitted||photoBusy||rec||fieldAudio)return;const input=$('transcript').value.trim();if(!input)return;dirty=true;
 if(!$('aiEnabled').checked||!navigator.onLine){parseLocal();return;}
 if(!validPrivateKey($('key').value.trim())){$('manualEntry').open=true;$('parseWarning').textContent='Χρειάζεται το υπάρχον FIELD_PRIVATE_KEY. Μπορείς να χρησιμοποιήσεις Τοπική αναγνώριση.';update();return;}
 const nonce=crypto.randomUUID(),workspace=demoMode?'private-test-v1':'private-v1';photoBusy=true;aiPending={nonce,workspace,input,timer:setTimeout(()=>aiFail('Δεν ήρθε απάντηση AI.'),120000)};render();$('speech').textContent='Το AI αναλύει την εργασία…';$('parseWarning').textContent='';
 const form=document.createElement('form');form.method='POST';form.action=PRIVATE_API;form.target='aiFrame';form.hidden=true;
 for(const [name,value] of Object.entries({action:'ai-parse-v1',key:$('key').value.trim(),workspace,aiNonce:nonce,transcript:input})){const el=document.createElement('input');el.type='hidden';el.name=name;el.value=value;form.append(el);}
 document.body.append(form);try{HTMLFormElement.prototype.submit.call(form);}catch(_){aiFail('Αποτυχία αποστολής AI.');}finally{form.remove();}
}
$('parse').onclick=parse;$('parseLocal').onclick=parseLocal;$('aiEnabled').onchange=()=>{try{localStorage.setItem(AI_PREF,$('aiEnabled').checked?'1':'0');}catch(_){}update();};$('transcript').oninput=()=>{dirty=!!$('transcript').value.trim();$('parseWarning').textContent=dirty?'Πρόσθεσε το κείμενο στις εργασίες πριν αποθηκεύσεις.':'';update();};
function isAiFrame(source){try{const frame=$('aiFrame').contentWindow;for(let i=0;i<8&&source;i++){if(source===frame)return true;const parent=source.parent;if(parent===source)break;source=parent;}}catch(_){}return false;}
window.addEventListener('message',e=>{
 const p=aiPending,d=e.data;if(!p||!trustedOrigin(e.origin)||!isAiFrame(e.source)||!d||d.type!=='field-engineer-ai-v1'||d.nonce!==p.nonce||d.workspace!==p.workspace)return;
 if(p.audio){if(d.action!=='field-transcribe-v1')return;if(d.ok!==true){aiFail(String(d.message||'Σφάλμα απομαγνητοφώνησης.').slice(0,200));return;}if(typeof d.transcript!=='string'||!d.transcript.trim()||d.transcript.length>1800){aiFail('Μη έγκυρη απομαγνητοφώνηση.');return;}clearTimeout(p.timer);aiPending=null;photoBusy=false;fieldAudio=null;$('transcript').value=d.transcript.trim();dirty=true;parse();update();return;}
 if(d.ok!==true){aiFail(String(d.message||'Σφάλμα AI.').slice(0,200));return;}
 if(!Array.isArray(d.items)||d.items.length>20||!d.items.every(r=>r&&typeof r.title==='string'&&r.title.trim()&&r.title.length<=120&&!/^[=+\-@]/.test(r.title.trim())&&!/[\x00-\x1f\x7f]/.test(r.title)&&typeof r.uncertain==='boolean'&&(r.category===''||categories.includes(r.category)))){aiFail('Μη έγκυρη απάντηση AI.');return;}
 clearTimeout(p.timer);aiPending=null;photoBusy=false;dirty=true;
 if(!d.items.length||rows.length+d.items.length>20)$('manualEntry').open=true;
 appendSuggestions(d.items.map(r=>({title:r.title.trim(),category:r.uncertain?'':r.category,uncertain:r.uncertain||!r.category})),'AI · OpenAI');render();
});
function addWork(category='',title=''){if(submitted||photoBusy||rows.length>=20)return;rows.push({title,category,uncertain:false});changed();render();const item=$('items').lastElementChild;if(item){item.scrollIntoView({block:'nearest',behavior:'smooth'});item.querySelector('input')?.focus({preventScroll:true});}}
$('add').onclick=()=>addWork();for(const btn of document.querySelectorAll('[data-quick]'))btn.onclick=()=>addWork(btn.dataset.quick,btn.dataset.title);
// Route matching on device. Only the confirmed location and route are sent to the private API.
let routeData=[],position=null,selectedRoute=null,loadSerial=0;
function routeMatch(route,lat,lon){
 const R=6371008.8,k=Math.PI/180,cos=Math.cos(lat*k);
 const xy=p=>[(p[0]-lon)*k*R*cos,(p[1]-lat)*k*R];
 let best=Infinity,station=0,total=0;
 for(let i=1;i<route.coords.length;i++){
  const a=xy(route.coords[i-1]),b=xy(route.coords[i]),dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy,len=Math.sqrt(l2);
  if(!len)continue;
  const t=Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dy)/l2)),distance=Math.hypot(a[0]+t*dx,a[1]+t*dy);
  if(distance<best){best=distance;station=total+t*len;}total+=len;
 }
 return {route,distance:best,station,total};
}
function candidates(routes,lat,lon){return routes.map(r=>routeMatch(r,lat,lon)).filter(r=>Number.isFinite(r.distance)).sort((a,b)=>a.distance-b.distance);}
function validateNetwork(data){
 if(data?.schema!=='field-engineer-routes-v1'||!Array.isArray(data.routes)||!data.routes.length||data.routes.length>2000)throw Error('Μη έγκυρο αρχείο δικτύου.');
 const ids=new Set();let vertices=0;
 for(const r of data.routes){if(!r||typeof r.id!=='string'||ids.has(r.id)||typeof r.name!=='string'||typeof r.area!=='string'||!Array.isArray(r.coords)||r.coords.length<2||r.coords.length>10000||!r.coords.every(p=>Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90))throw Error('Μη έγκυρη γεωμετρία.');ids.add(r.id);vertices+=r.coords.length;if(vertices>100000)throw Error('Υπερβολικά μεγάλο δίκτυο.');}
 return data.routes;
}
let manualRouteId=null,watchId=null,watchGeneration=0;
function showMatches(){
 selectedRoute=null;routeUncertain=false;$('chosen').textContent='';$('matches').replaceChildren();$('nodeLabel').textContent='Πλησιέστερος κόμβος';$('nodeSummary').textContent='—';$('nodeSummary').classList.remove('uncertain');$('nodeMeta').textContent='';$('matchStatus').textContent='';
 $('routeOptions').hidden=true;$('networkSetup').hidden=demoMode||routeData.length>0;
 if(demoMode){$('nodeSummary').textContent='TEST–GPS';$('nodeLabel').textContent='Δοκιμή σε πραγματική θέση';$('nodeMeta').textContent=position?'GPS · Χωρίς όδευση':'Αναμονή GPS…';$('chosen').textContent='Αποθήκευση μόνο στις ΔΟΚΙΜΕΣ, χωρίς έλεγχο απόστασης από δίκτυο.';locationStatus();return;}
 if(!routeData.length){$('nodeMeta').textContent='Χρειάζεται αρχική φόρτωση';locationStatus();return;}
 if(!position){$('nodeMeta').textContent='Αναμονή GPS…';locationStatus();return;}
 const list=candidates(routeData,position.lat,position.lon),best=list[0];if(!best)return;
 $('nodeSummary').textContent=best.route.name;
 if(best.distance>50){$('nodeMeta').textContent='Εκτός δικτύου · ~'+Math.round(best.distance)+' m';$('matchStatus').textContent='Δεν υπάρχει όδευση εντός 50 m. Δεν γίνεται αυτόματη επιλογή.';manualRouteId=null;locationStatus();return;}
 const acc=position.accuracy,uncertain=acc>25||(list[1]&&list[1].distance-best.distance<=Math.max(5,acc));
 const manual=manualRouteId?list.find(x=>x.route.id===manualRouteId&&x.distance<=50):null;
 selectedRoute=manual||best;routeUncertain=!!uncertain&&!manual;const m=selectedRoute; if(manual)$('nodeLabel').textContent='Επιλεγμένη όδευση';
 $('nodeSummary').textContent=m.route.name;
 $('nodeMeta').textContent='~'+Math.round(m.distance)+' m · '+(manual?'Χειροκίνητη επιλογή':uncertain?'Έλεγξε την επιλογή':'Αυτόματη πρόταση');
 $('nodeSummary').classList.toggle('uncertain',uncertain&&!manual);$('chosen').textContent=m.route.area+' · '+(m.route.diameter?'Φ'+m.route.diameter+' · ':'')+'~'+m.station.toFixed(1)+' m από αρχή γραμμής';
 $('routeOptions').hidden=false;
 $('matchStatus').textContent=uncertain?'Κοντινές οδεύσεις ή αβέβαιο GPS — επίλεξε αν χρειάζεται.':'Οι αποστάσεις είναι προσεγγιστικές. Η πρόταση είναι τοπική.';
 for(const c of list.filter(x=>x.distance<=50).slice(0,5)){
 const btn=document.createElement('button');btn.type='button';btn.className='routeChoice';btn.textContent=c.route.name+' · '+Math.round(c.distance)+' m'+(c.route.id===m.route.id?' ✓':'');btn.onclick=()=>{manualRouteId=c.route.id;showMatches();$('routeOptions').open=false;};$('matches').append(btn);}
 locationStatus();
}
const NETWORK_KEY='field-engineer.private.network.v1';
function forgetNetwork(){try{localStorage.removeItem(NETWORK_KEY);return true;}catch(e){return false;}}
function persistNetwork(){try{localStorage.setItem(NETWORK_KEY,JSON.stringify({schema:'field-engineer-routes-v1',routes:routeData}));$('netStatus').textContent='Αποθηκεύτηκαν '+routeData.length+' οδεύσεις στη συσκευή.';return true;}catch(e){$('netStatus').textContent='Φορτώθηκε προσωρινά. Η μόνιμη αποθήκευση απέτυχε.';return false;}}
function networkReady(){ $('clearNetwork').disabled=!routeData.length;showMatches();}
$('network').onchange=async()=>{const file=$('network').files[0];if(!file)return;const serial=++loadSerial;try{if(file.size>3000000)throw Error('Το αρχείο είναι πολύ μεγάλο.');const data=validateNetwork(JSON.parse(await file.text()));if(serial!==loadSerial)return;routeData=data;manualRouteId=null;persistNetwork();networkReady();}catch(e){$('netStatus').textContent='Αποτυχία φόρτωσης: '+e.message;}finally{if(serial===loadSerial)$('network').value='';}};
$('clearNetwork').onclick=()=>{if(!window.confirm('Να αφαιρεθεί το ιδιωτικό δίκτυο από αυτή τη συσκευή;'))return;if(!forgetNetwork()){alert('Η τοπική διαγραφή απέτυχε.');return;}loadSerial++;routeData=[];manualRouteId=null;$('netStatus').textContent='Το δίκτυο αφαιρέθηκε.';networkReady();};
try{const cached=localStorage.getItem(NETWORK_KEY);if(cached){routeData=validateNetwork(JSON.parse(cached));$('netStatus').textContent='Αποθηκευμένο δίκτυο · '+routeData.length+' οδεύσεις.';}}catch(e){forgetNetwork();$('netStatus').textContent='Επίλεξε ξανά το αρχείο δικτύου.';}networkReady();
function stopGps(){watchGeneration++;if(watchId!==null){navigator.geolocation?.clearWatch(watchId);watchId=null;}}
function gpsError(e){$('gps').textContent=e.code===1?'Χρειάζεται άδεια τοποθεσίας':e.code===3?'Αναμονή σήματος GPS':'GPS μη διαθέσιμο';$('gpsAccuracy').textContent='—';position=null;showMatches();}
function startGps(force=false){if(!navigator.geolocation){$('gps').textContent='GPS μη διαθέσιμο';return;}if(watchId!==null&&!force)return;stopGps();if(force){position=null;manualRouteId=null;showMatches();}$('gps').textContent='Εντοπισμός…';$('gpsAccuracy').textContent='—';const generation=watchGeneration;watchId=navigator.geolocation.watchPosition(p=>{if(generation!==watchGeneration)return;position={lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy,demo:false,time:p.timestamp};$('gps').textContent=p.coords.latitude.toFixed(6)+', '+p.coords.longitude.toFixed(6);$('gpsAccuracy').textContent='± '+Math.round(p.coords.accuracy)+' m';$('gpsAccuracy').classList.toggle('uncertain',p.coords.accuracy>(demoMode?100:25));showMatches();},e=>{if(generation!==watchGeneration)return;gpsError(e);if(e.code===1)stopGps();},{enableHighAccuracy:true,timeout:20000,maximumAge:5000});}
$('loc').onclick=()=>startGps(true);$('autoRoute').onclick=()=>{manualRouteId=null;showMatches();$('routeOptions').open=false;};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGps();else if(!position?.demo)startGps();});
window.addEventListener('pagehide',stopGps); window.addEventListener('beforeunload',e=>{if((rows.length||dirty||aiPending||rec||fieldAudio)&&saveState!=='success'){e.preventDefault();e.returnValue='';}});window.addEventListener('pageshow',()=>{if(!document.hidden&&!position?.demo)startGps();});
// Auto-start when opened. Browser permission is still required on the first visit.
if(!document.hidden)startGps();
function browserFieldSpeech(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('speech').textContent='Χρησιμοποίησε το μικρόφωνο του πληκτρολογίου.';return;}if(rec){rec.stop();return;}try{rec=new SR();rec.lang='el-GR';rec.interimResults=false;rec.continuous=false;rec.onstart=()=>{$('speech').textContent='Σε ακούω…';$('micTitle').textContent='Σε ακούω…';$('micSub').textContent='Πάτησε για διακοπή';$('mic').classList.add('listening');update();};rec.onresult=e=>{$('transcript').value=Array.from(e.results).map(r=>r[0].transcript).join(' ').slice(0,1800);$('speech').textContent='Έλεγξε το κείμενο και τις προτεινόμενες εργασίες.';dirty=true;};rec.onerror=e=>{$('speech').textContent='Μικρόφωνο: '+e.error+'. Δοκίμασε το πληκτρολόγιο.';};rec.onend=()=>{rec=null;$('micTitle').textContent='Υπαγόρευση';$('micSub').textContent='Πάτησε ξανά για τέλος';$('mic').classList.remove('listening');update();if($('transcript').value.trim())parse();};rec.start();}catch(e){rec=null;$('speech').textContent='Δεν ξεκίνησε η υπαγόρευση.';}}

function fieldMicReset(){ $('micTitle').textContent='Υπαγόρευση';$('micSub').textContent='Πάτησε ξανά για τέλος';$('mic').classList.remove('listening'); }
function fieldSendAudio(){
 if(!fieldAudio||photoBusy||rec||submitted)return;
 if(!navigator.onLine||!validPrivateKey($('key').value.trim())){$('speech').textContent='Χρειάζεται σύνδεση και το κλειδί εφαρμογής. Ο ήχος παραμένει μέχρι να κλείσεις.';update();return;}
 const nonce=crypto.randomUUID(),workspace=demoMode?'private-test-v1':'private-v1';photoBusy=true;dirty=true;aiPending={nonce,workspace,audio:true,timer:setTimeout(()=>aiFail('Δεν ήρθε απάντηση απομαγνητοφώνησης.'),90000)};render();$('speech').textContent='AI: απομαγνητοφώνηση με λεξιλόγιο έργου…';
 const form=document.createElement('form');form.method='POST';form.action=PRIVATE_API;form.target='aiFrame';form.hidden=true;
 for(const [name,value] of Object.entries({action:'field-transcribe-v1',voiceOptIn:window.voiceFlag26(),key:$('key').value.trim(),workspace,aiNonce:nonce,...fieldAudio})){const el=document.createElement('input');el.type='hidden';el.name=name;el.value=value;form.append(el);}
 document.body.append(form);try{HTMLFormElement.prototype.submit.call(form);}catch(_){aiFail('Αποτυχία αποστολής ήχου.');}finally{form.remove();}
}
$('fieldRetryAudio').onclick=fieldSendAudio;
$('fieldDiscardAudio').onclick=()=>{if(photoBusy)return;fieldAudio=null;dirty=!!$('transcript').value.trim();$('parseWarning').textContent='';$('speech').textContent='Ο εκκρεμής ήχος απορρίφθηκε.';update();};
$('mic').onclick=async()=>{
 if(rec){if(typeof rec.stop==='function'&&rec.state!=='inactive')rec.stop();return;}
 if(submitted||photoBusy||fieldAudio||$('transcript').value.trim()||rows.length>=20)return;
 if(!$('aiEnabled').checked||!navigator.onLine||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return browserFieldSpeech();
 if(!validPrivateKey($('key').value.trim())){$('speech').textContent='Συμπλήρωσε το κλειδί εφαρμογής στις ρυθμίσεις.';return;}
 let stream;rec={};photoBusy=true;render();$('speech').textContent='Ενεργοποίηση μικροφώνου…';
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});
 const type=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));const opts={audioBitsPerSecond:32000};if(type)opts.mimeType=type;
 const r=new MediaRecorder(stream,opts);rec=r;let parts=[],failed=false;const cleanup=()=>{clearTimeout(fieldTimer);stream.getTracks().forEach(t=>t.stop());fieldMicReset();};
 r.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
 r.onerror=()=>{failed=true;cleanup();rec=null;photoBusy=false;render();$('speech').textContent='Η ηχογράφηση απέτυχε. Δοκίμασε ξανά.';};
 r.onstop=async()=>{cleanup();if(failed)return;rec={};update();try{const mime=(r.mimeType||parts[0]?.type||'').split(';')[0];const blob=new Blob(parts,{type:mime});if(!blob.size||blob.size>2000000||!['audio/webm','audio/ogg','audio/mp4','audio/wav'].includes(mime))throw Error('Η ηχογράφηση είναι κενή, μεγάλη ή μη συμβατή.');const audio=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(String(reader.result).split(',')[1]);reader.onerror=no;reader.readAsDataURL(blob);});fieldAudio={audio,mime};dirty=true;rec=null;photoBusy=false;fieldSendAudio();update();}catch(e){rec=null;photoBusy=false;render();$('speech').textContent=e.message||'Αδυναμία ανάγνωσης ήχου.';}};
 r.start();window.feVoice31?.(r,'mic');fieldTimer=setTimeout(()=>{if(r.state==='recording')r.stop();},90000);$('micTitle').textContent='Σε ακούω…';$('micSub').textContent='Πάτησε για τέλος υπαγόρευσης';$('mic').classList.add('listening');$('speech').textContent='Μίλησε φυσικά. Η ανάλυση ξεκινά αυτόματα όταν σταματήσεις.';update();
 }catch(_){if(stream)stream.getTracks().forEach(t=>t.stop());rec=null;photoBusy=false;fieldMicReset();render();$('speech').textContent='Δεν άνοιξε το μικρόφωνο. Έλεγξε την άδεια ή χρησιμοποίησε πληκτρολόγηση.';}
};
const STORAGE_KEY='field-engineer.private.key.v1';
function keyFeedback(message,state='neutral'){const box=$('keyStatus');box.textContent=message;box.dataset.state=state;box.hidden=!message;}
function updateKeyCount(){const k=$('key').value.trim();$('keyCount').textContent=k.length+' / 64 χαρακτήρες'+(validPrivateKey(k)?' · σωστή μορφή':'');$('keyCount').dataset.state=validPrivateKey(k)?'success':'neutral';return k;}
function showStored(saved){$('keyEdit').hidden=saved;$('keyStored').hidden=!saved;$('storePrivateKey').hidden=saved;}
try{const saved=localStorage.getItem(STORAGE_KEY);if(saved&&validPrivateKey(saved)){$('key').value=saved;$('rememberKey').checked=true;showStored(true);keyFeedback('Το κλειδί είναι αποθηκευμένο σε αυτή τη συσκευή. Η εγκυρότητά του ελέγχεται στην πρώτη υποβολή.','success');$('keyDone').hidden=false;}}catch(e){keyFeedback('Μη διαθέσιμη τοπική αποθήκευση κλειδιού.','warn');}
updateKeyCount();
$('key').addEventListener('input',()=>{updateKeyCount();keyFeedback('');$('keyDone').hidden=true;});
$('forgetKey').onclick=()=>{if(submitted&&saveState==='saving')return;try{localStorage.removeItem(STORAGE_KEY);}catch(e){keyFeedback('Καθάρισε τα δεδομένα ιστοτόπου για διαγραφή.','warn');return;}$('key').value='';$('rememberKey').checked=true;showStored(false);$('keyDone').hidden=true;keyFeedback('');updateKeyCount();$('key').focus();};
$('rememberKey').onchange=()=>{if(!$('rememberKey').checked)try{localStorage.removeItem(STORAGE_KEY);}catch(e){keyFeedback('Η διαγραφή απέτυχε.','warn');}};
$('storePrivateKey').onclick=()=>{
 const k=updateKeyCount();
 if(!validPrivateKey(k)){keyFeedback(k.length!==64?'Το κλειδί έχει '+k.length+' χαρακτήρες αντί για 64. Αντέγραψε ολόκληρη την τιμή FIELD_PRIVATE_KEY από τα Script Properties του νέου Apps Script.':'Το κλειδί πρέπει να περιέχει μόνο 0–9 και A–F. Αντέγραψε μόνο την τιμή FIELD_PRIVATE_KEY.','error');$('keyDone').hidden=true;$('keyStatus').scrollIntoView({block:'nearest',behavior:'smooth'});return;}
 $('key').value=k;
 try{if($('rememberKey').checked){localStorage.setItem(STORAGE_KEY,k);if(localStorage.getItem(STORAGE_KEY)!==k)throw Error('storage');showStored(true);keyFeedback('✓ Το κλειδί αποθηκεύτηκε στη συσκευή. Θα ελεγχθεί στην πρώτη υποβολή.','success');}else{localStorage.removeItem(STORAGE_KEY);keyFeedback('✓ Το κλειδί είναι διαθέσιμο για αυτή τη συνεδρία. Θα ελεγχθεί στην πρώτη υποβολή.','success');}}
 catch(e){keyFeedback('Το κλειδί είναι διαθέσιμο μόνο σε αυτή τη συνεδρία. Η μόνιμη αποθήκευση απέτυχε.','warn');}
 $('keyDone').hidden=false;$('keyStatus').scrollIntoView({block:'nearest',behavior:'smooth'});
};
$('keyDone').onclick=()=>$('settings').close();
const openSettings=()=>{if(!$('settings').open)$('settings').showModal();};$('settingsBtn').onclick=openSettings;$('networkSetup').onclick=openSettings;$('editKeyButton').onclick=openSettings;$('closeSettings').onclick=()=>$('settings').close();
function setMessage(text,state='neutral'){window.Atlas?.update();$('result').textContent=text;$('result').dataset.state=state;$('result').hidden=!text;}
function setSync(title,detail,kind='neutral'){$('syncTitle').textContent=title;$('syncDetail').textContent=detail;$('syncTitle').dataset.state=kind;}
function changeMode(wantDemo){
 if(wantDemo===demoMode)return;
 if(rows.length||$('transcript').value.trim()||submitted||photoBusy||rec||fieldAudio){$('modeFeedback').textContent='Ολοκλήρωσε ή καθάρισε την τρέχουσα ομάδα πριν αλλάξεις λειτουργία.';return;}
 demoMode=wantDemo;lockedLocation=null;manualRouteId=null;position=null;
 $('realMode').setAttribute('aria-pressed',String(!demoMode));$('demoMode').setAttribute('aria-pressed',String(demoMode));
 $('modeBanner').classList.toggle('demoMode',demoMode);$('modeText').textContent=demoMode?'ΔΟΚΙΜΗ · Πραγματικό GPS':'Ιδιωτικός χώρος · Εγγραφή πραγματικής θέσης';
 $('modeTag').textContent='v0.35.0 Atlas · '+(demoMode?'TEST':'PRIVATE');$('saveModeTag').textContent=demoMode?'TEST':'PRIVATE';$('workspaceMode').value=demoMode?'private-test-v1':'private-v1';
 $('modeFooter').textContent=demoMode?'Field Engineer · Ιδιωτικές δοκιμές · KML μέσω Earth Web':'Field Engineer · Αποθήκευση σε ιδιωτικό χώρο · KML μέσω Earth Web';
 $('modeFeedback').textContent=demoMode?'Πραγματικό GPS · ΔΟΚΙΜΕΣ · Χωρίς όδευση':'Πραγματικό GPS · ΕΡΓΑΣΙΕΣ';
 setMessage('');setSync('Έτοιμο για καταγραφή',demoMode?'Αποθήκευση μόνο στο φύλλο ΔΟΚΙΜΕΣ.':'Η επιβεβαίωση έρχεται από το ιδιωτικό Sheet.');
 showMatches();startGps(true);
 $('settings').close();update();
}
$('realMode').onclick=()=>changeMode(false);$('demoMode').onclick=()=>changeMode(true);
function locationProblem(){
 if(!position||position.demo!==false||!Number.isFinite(position.time)||Date.now()-position.time>60000)return 'Απαιτείται πρόσφατο σήμα GPS.';
 if(!Number.isFinite(position.lat)||Math.abs(position.lat)>90||!Number.isFinite(position.lon)||Math.abs(position.lon)>180)return 'Μη έγκυρη θέση GPS.';
 if(!Number.isFinite(position.accuracy)||position.accuracy<0||position.accuracy>(demoMode?100:25))return 'Η ακρίβεια GPS πρέπει να είναι έως '+(demoMode?100:25)+' m.';
 if(demoMode)return '';
 if(!selectedRoute||selectedRoute.distance>50)return 'Χρειάζεται όδευση εντός 50 m.';
 if(routeUncertain)return 'Επίλεξε τη σωστή όδευση από τις κοντινές επιλογές.';
 return '';
}
function locationStatus(){window.Atlas?.gps();const notice=$('locationNotice');if(!notice)return;notice.textContent=lockedLocation?'Η θέση της υποβολής έχει κλειδωθεί: '+lockedLocation.route:(locationProblem()||(demoMode?'GPS έτοιμο · Δοκιμή χωρίς όδευση. Αν είναι ενεργό το Live TEST, όσοι έχουν τον σύνδεσμο μπορούν να δουν τη θέση και τις φωτογραφίες.':'Θέση έτοιμη για ιδιωτική καταχώριση.'));}
function prepare(){
 if(!validRows()||photoBusy||rec)return false;
 const k=$('key').value.trim();
 if(!validPrivateKey(k)){showStored(false);keyFeedback('Χρειάζεται το FIELD_PRIVATE_KEY (64 χαρακτήρες).','error');updateKeyCount();$('keyDone').hidden=true;openSettings();$('key').focus();return false;}
 $('key').value=k;
 if(!lockedLocation){const problem=locationProblem();if(problem){setMessage(problem,'warn');$('locationNotice').scrollIntoView({block:'center',behavior:'smooth'});return false;}
 const m=selectedRoute;const loc=demoMode?{demo:true,lat:position.lat,lon:position.lon,accuracy:position.accuracy,route:'TEST–GPS',station:0,distance:0}:{demo:false,lat:position.lat,lon:position.lon,accuracy:position.accuracy,route:m.route.name,station:Number(m.station.toFixed(2)),distance:Number(m.distance.toFixed(2))};
 lockedLocation=loc;
 }
 if(!$('requestId').value)$('requestId').value=crypto.randomUUID();
 $('entry').action=PRIVATE_API;$('workspaceMode').value=lockedLocation.demo?'private-test-v1':'private-v1';
 $('locationPayload').value=JSON.stringify(lockedLocation);
 $('batch').value=JSON.stringify(rows.map(r=>({title:r.title.trim(),category:r.category})));
 $('photoBatch').value=JSON.stringify(rows.map(r=>(r.photos||[]).map(x=>x.split(',')[1])));
 if($('rememberKey').checked){try{localStorage.setItem(STORAGE_KEY,k);showStored(true);}catch(e){keyFeedback('Το κλειδί δεν αποθηκεύτηκε τοπικά.','warn');}}
 pendingRequest=$('requestId').value;pendingNonce=crypto.randomUUID();$('receiptNonce').value=pendingNonce;pendingCounts={total:rows.length,photoCount:photoTotal()};locationStatus();return true;
}
// One durable pending group. The credentials are never included in the group.
const QUEUE_KEY='field-engineer.pending.v1', HISTORY_KEY='field-engineer.history.v1';
let capturedAt=0;
function keepPending(){
 if(!capturedAt)capturedAt=Date.now();
 const value=JSON.stringify({id:$('requestId').value,location:lockedLocation,rows:rows.map(r=>({title:r.title.trim(),category:r.category,photos:r.photos||[]})),capturedAt});
 try{const old=localStorage.getItem(QUEUE_KEY);if(old&&JSON.parse(old).id!==$('requestId').value)return false;localStorage.setItem(QUEUE_KEY,value);return localStorage.getItem(QUEUE_KEY)===value;}catch(e){return false;}
}
function clearPending(){try{const raw=localStorage.getItem(QUEUE_KEY);if(raw&&JSON.parse(raw).id===$('requestId').value)localStorage.removeItem(QUEUE_KEY);}catch(e){console.warn('Pending group could not be removed');}}
function readHistory(){try{const a=JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function rememberReceipt(){
 try{let a=readHistory().filter(r=>r.id!==pendingRequest);a.unshift({id:pendingRequest,mode:lockedLocation.demo?'TEST':'PRIVATE',route:lockedLocation.route,capturedAt,confirmedAt:Date.now(),items:rows.map(r=>({title:r.title,category:r.category,photoCount:(r.photos||[]).length}))});localStorage.setItem(HISTORY_KEY,JSON.stringify(a.slice(0,100)));window.Atlas?.history();}catch(e){console.warn('Local receipt history unavailable');}
}
function renderHistory(){
 const root=$('historyItems');root.replaceChildren();const a=readHistory().filter(r=>r.mode===(demoMode?'TEST':'PRIVATE'));const search=$('historySearch').value.trim().toLowerCase();
 for(const r of a){if(!r.items||!r.items.some(i=>(i.title+' '+i.category+' '+r.route).toLowerCase().includes(search)))continue;const div=document.createElement('article');div.className='historyEntry';const h=document.createElement('strong');h.textContent=r.route+' · '+new Date(r.confirmedAt).toLocaleString('el-GR');div.append(h);for(const i of r.items){const t=document.createElement('p');t.textContent=i.title+' · '+i.category+' · '+i.photoCount+' φωτογρ.';div.append(t);}root.append(div);}
 if(!root.childElementCount)root.textContent='Δεν υπάρχουν επιβεβαιωμένες εργασίες σε αυτό το ιστορικό.';
}
$('historyBtn').onclick=()=>{$('historySearch').value='';$('historyMode').textContent=demoMode?'Δοκιμές':'Εργοτάξιο';renderHistory();$('historyDialog').showModal();};$('closeHistory').onclick=()=>$('historyDialog').close();$('historySearch').oninput=renderHistory;
function restorePending(){
 try{const raw=localStorage.getItem(QUEUE_KEY);if(!raw)return;const q=JSON.parse(raw);if(!q||!q.location||typeof q.location.demo!=='boolean'||!Array.isArray(q.rows)||!q.rows.length||q.rows.length>20||!/^[a-zA-Z0-9-]{12,60}$/.test(q.id)||!q.rows.every(r=>typeof r.title==='string'&&categories.includes(r.category)&&Array.isArray(r.photos)&&r.photos.length<=3&&r.photos.every(x=>typeof x==='string'&&x.startsWith('data:image/jpeg;base64,'))))throw Error('invalid pending');
 if(q.location.demo)changeMode(true);rows=q.rows;lockedLocation=q.location;capturedAt=q.capturedAt||Date.now();$('requestId').value=q.id;submitted=true;saveState='queued';setMessage('Βρέθηκε εκκρεμής ομάδα με την αρχική θέση. Αποστολή με το ίδιο ID.','warn');setSync('Εκκρεμεί αποστολή','Η ομάδα είναι αποθηκευμένη σε αυτή τη συσκευή.','warn');locationStatus();render();
 }catch(e){setMessage('Δεν ανακτήθηκε η αποθηκευμένη ομάδα. Έλεγξε τα δεδομένα πριν δημιουργήσεις νέα.','warn');}
}
function submitBatch(fallback=false){
 if(saveState==='saving'||saveState==='success'||!prepare())return;
 if(!keepPending()){setMessage('Δεν αποθηκεύτηκε τοπικά η ομάδα. Έλεγξε αν υπάρχει άλλη εκκρεμότητα σε διαφορετική καρτέλα ή ελευθέρωσε χώρο στον browser.','warn');return;}
 if(!navigator.onLine){submitted=true;saveState='queued';render();setMessage('Αποθηκεύτηκε στη συσκευή, όχι ακόμη στο Sheet.','warn');setSync('Εκκρεμεί αποστολή','Η θέση και οι φωτογραφίες διατηρούνται.','warn');update();return;}

 submitted=true;saveState='saving';render();setMessage('Αποθήκευση εργασιών και φωτογραφιών…','busy');setSync('Αποστολή σε εξέλιξη','Μην κλείσεις την εφαρμογή.','busy');
 $('entry').target=fallback?'_blank':'receiptFrame'; if(fallback)$('entry').setAttribute('rel','noopener noreferrer');else $('entry').removeAttribute('rel');$('receiptMode').value=fallback?'page':'inline';
 // Standard form POST; the receipt is checked via a scoped postMessage, never inferred from loading an iframe.
 HTMLFormElement.prototype.submit.call($('entry'));
 clearTimeout(receiptTimer);receiptTimer=setTimeout(()=>{if(saveState!=='saving')return;saveState='uncertain';setMessage(fallback?'Έλεγξε την απόδειξη στη νέα καρτέλα. Μην υποβάλεις νέα ομάδα πριν επιβεβαιώσεις.':'Δεν ήρθε επιβεβαίωση. Έλεγξε το Sheet ή επανάλαβε την ίδια ομάδα με το ίδιο ID.','warn');setSync('Εκκρεμεί επιβεβαίωση','Δεν θεωρείται αποθηκευμένη ακόμη.','warn');update();$('result').scrollIntoView({block:'center',behavior:'smooth'});},fallback?1500:45000);
}
$('entry').onsubmit=e=>{e.preventDefault();if(saveState==='success')resetBatch(true);else if(!submitted)submitBatch(false);};
$('retry').onclick=()=>submitBatch(false);$('fallback').onclick=()=>submitBatch(true);
function isReceiptFrame(source){try{const frame=$('receiptFrame').contentWindow;for(let i=0;i<8&&source;i++){if(source===frame)return true;const parent=source.parent;if(parent===source)break;source=parent;}}catch(e){}return false;}
function trustedOrigin(origin){try{const u=new URL(origin);return u.protocol==='https:'&&(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com'));}catch(e){return false;}}
window.addEventListener('message',e=>{
 const d=e.data;if(!trustedOrigin(e.origin)||!isReceiptFrame(e.source)||!d||d.type!=='field-engineer-receipt-v1'||d.nonce!==pendingNonce||d.requestId!==pendingRequest||d.workspace!==(lockedLocation?.demo?'private-test-v1':'private-v1')||!submitted||!['saving','uncertain'].includes(saveState))return;
 clearTimeout(receiptTimer);
 if(d.saved===true&&d.total===pendingCounts.total&&d.photoCount===pendingCounts.photoCount){
   rememberReceipt();clearPending();saveState='success';lastSaved={total:d.total,photoCount:d.photoCount,time:Date.now()};setSync(demoMode?'Αποθηκεύτηκε στις ΔΟΚΙΜΕΣ':'Αποθηκεύτηκε στον ιδιωτικό χώρο','Επιβεβαίωση '+new Date().toLocaleTimeString('el-GR',{hour:'2-digit',minute:'2-digit'})+' · Η αποθήκευση επιβεβαιώθηκε.','success');
   $('successDestination').textContent=demoMode?'Επιβεβαιώθηκε στο ιδιωτικό φύλλο ΔΟΚΙΜΕΣ.':'Η καταχώριση επιβεβαιώθηκε από τον διακομιστή.';$('successCounts').textContent=groupLabel(d.total,d.photoCount);$('successDialog').showModal();setMessage('Αποθηκεύτηκε επιτυχώς! '+groupLabel(d.total,d.photoCount)+'.','success');
 }else{saveState='error';setMessage(d.saved===false?String(d.message||'Η αποθήκευση δεν επιβεβαιώθηκε.').slice(0,350):'Η απάντηση δεν συμφωνεί με την ομάδα. Έλεγξε το Sheet.','warn');setSync('Δεν επιβεβαιώθηκε','Έλεγξε την καταχώριση και επανάλαβε με το ίδιο ID.','warn');$('result').scrollIntoView({block:'center',behavior:'smooth'});}
 update();
});
function resetBatch(verified=false){if(!verified&&rows.length&&!window.confirm(submitted?'Διαγραφή της εκκρεμούς ομάδας από τη συσκευή; Αν είχε ήδη αποσταλεί, έλεγξε πρώτα το Sheet.':'Νέα ομάδα; Οι μη αποθηκευμένες εργασίες και φωτογραφίες θα χαθούν.'))return;clearPending();capturedAt=0;clearTimeout(receiptTimer);submitted=false;saveState='idle';pendingNonce='';pendingRequest='';pendingCounts=null;lockedLocation=null;$('locationPayload').value='';dirty=false;rows=[];manualRouteId=null;showMatches();$('transcript').value='';$('batch').value='';$('photoBatch').value='';$('requestId').value='';$('receiptNonce').value='';$('parseWarning').textContent='';$('speech').textContent='Μίλησε φυσικά ή πρόσθεσε χειροκίνητα μια εργασία.';setMessage('','neutral');if($('successDialog').open)$('successDialog').close();render();window.scrollTo({top:0,behavior:'smooth'});}
$('reset').onclick=()=>resetBatch(saveState==='success');$('newWork').onclick=()=>resetBatch(true);$('closeSuccess').onclick=()=>$('successDialog').close();$('successDialog').addEventListener('cancel',e=>e.preventDefault());
render();
// v0.9: installation and static app shell only. No private data is cached by the worker.
let installEvent=null;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
function installState(){if(standalone()){$('installPanel').hidden=true;$('installApp').hidden=true;}else{$('installPanel').hidden=false;$('installApp').hidden=!installEvent;}}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event;installState();});
$('installApp').onclick=async()=>{if(!installEvent)return;const event=installEvent;installEvent=null;installState();try{await event.prompt();await event.userChoice;}catch(e){$('installStatus').textContent='Χρησιμοποίησε το μενού Chrome για την εγκατάσταση.';}};
window.addEventListener('appinstalled',()=>{installEvent=null;$('installApp').hidden=true;$('installStatus').textContent='Η εγκατάσταση ολοκληρώθηκε. Άνοιξε το Field Engineer από το εικονίδιό του.';});
function connectivity(){$('offlineNotice').hidden=navigator.onLine;$('onlinePill').textContent=navigator.onLine?'Online':'Offline';$('onlinePill').classList.toggle('off',!navigator.onLine);update();}
window.addEventListener('online',()=>{connectivity();if(saveState==='queued'&&validPrivateKey($('key').value.trim()))submitBatch(false);});window.addEventListener('offline',connectivity);connectivity();installState();restorePending();

if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{console.warn('Field Engineer: service worker registration failed');});});}

const voiceSwitch26=document.getElementById('voice26');
try{voiceSwitch26.checked=localStorage.getItem('fe26.voice')==='1'}catch(_){}
voiceSwitch26.onchange=()=>{try{localStorage.setItem('fe26.voice',voiceSwitch26.checked?'1':'0')}catch(_){}};
window.voiceFlag26=()=>voiceSwitch26.checked?'1':'0';
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button||voiceSwitch26.checked)return;
 const target={mic:'transcript',drMic:'drTranscript',planMic:'planText',sVoice:'sQuestion',sMic:'sText',pcTalk:'pcText'}[button.id];
 if(!target||typeof target!=='string')return;
 if(target==='planText')window.planKeyboard27?.();
 const box=document.getElementById(target);
 if(!box)return;
 e.preventDefault();e.stopImmediatePropagation();
 for(let node=box.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
 box.focus();
 box.scrollIntoView({block:'center'});
 const note=document.createElement('div');
 note.textContent='Πάτησε το μικρόφωνο στο πληκτρολόγιο για υπαγόρευση. Για μεταγραφή OpenAI πήγαινε στις Ρυθμίσεις.';
 note.setAttribute('role','status');
 note.style.cssText='position:fixed;top:10%;left:5%;width:90%;z-index:2147483647;background:#173963;color:#fff;border-radius:14px;padding:12px;box-sizing:border-box;font:15px/1.4 system-ui;pointer-events:none';
 (box.closest('dialog[open]')||document.body).append(note);setTimeout(()=>note.remove(),3800);
},true);

// Use the active recorder's stream only. No second capture and no audio output.
window.feVoice31=function(recorder,micId){
 let undoPosition=()=>{};
 let ctx,frame,bar,source,clock,disposed=false;
 function clean(){
  if(disposed)return;disposed=true;undoPosition();
  cancelAnimationFrame(frame);clearInterval(clock);bar?.remove();source?.disconnect();
  if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
  window.removeEventListener('pagehide',clean);
 }
 try{
  const stream=recorder.stream;
  recorder.addEventListener('stop',clean,{once:true});recorder.addEventListener('error',clean,{once:true});
  window.addEventListener('pagehide',clean,{once:true});
  bar=document.createElement('div');bar.className='voice31';bar.setAttribute('role','status');
  bar.innerHTML='<span class="vInfo"><b>Σε ακούω</b><time>00:00</time></span><canvas aria-hidden="true"></canvas><button type="button" aria-label="Τέλος υπαγόρευσης">Τέλος</button>';
  const host=document.querySelector('dialog[open]')||document.body;
  host.append(bar);
  if(bar.showPopover){bar.setAttribute('popover','manual');bar.showPopover()}
  const dock=document.getElementById('mpDock'),mic=document.getElementById(micId);
  const positionBar=()=>{
   if(disposed)return;
   const vp=window.visualViewport,x=vp?.offsetLeft||0,y=vp?.offsetTop||0,w=vp?.width||innerWidth,h=vp?.height||innerHeight;
   const fixed=el=>el&&getComputedStyle(el).position==='fixed'&&el.getBoundingClientRect().height>0;
   const rect=dock?.getBoundingClientRect(),nav=document.querySelector('.fe-tabs'),button=mic?.getBoundingClientRect();
   const chat=host.id==='pc',useDock=!chat&&fixed(dock)&&rect.height>=64&&rect.bottom<=y+h+1&&rect.top>=y;
   dock?.classList.toggle('vRecording',!!useDock);
   const maxTop=y+h-74,limit=!chat&&fixed(nav)?Math.min(maxTop,nav.getBoundingClientRect().top-72):maxTop;
   let top=limit,center=x+w/2;
   if(useDock){top=rect.top+(rect.height-64)/2;center=rect.left+rect.width/2}
   else if(button?.height){
    const above=button.top-74,below=button.bottom+10;
    if(chat||below>limit)top=above>=y+8?above:limit;
    else top=Math.max(below,limit-82);
    if(w>700)center=button.left+button.width/2;
   }
   const width=Math.min(490,w-24),left=Math.max(x+12,Math.min(x+w-width-12,center-width/2));
   bar.style.setProperty('--vleft',Math.round(left)+'px');
   bar.style.setProperty('--vtop',Math.round(Math.max(y+6,Math.min(limit,top)))+'px');
   bar.style.setProperty('--vwidth',width+'px');
  };
  const views=[window,window.visualViewport].filter(Boolean);
  for(const view of views)for(const ev of ['resize','scroll'])view.addEventListener(ev,positionBar,{passive:true});
  undoPosition=()=>{dock?.classList.remove('vRecording');for(const view of views)for(const ev of ['resize','scroll'])view.removeEventListener(ev,positionBar)};
  positionBar();requestAnimationFrame(positionBar);
  const start=performance.now(),time=bar.querySelector('time'),canvas=bar.querySelector('canvas');
  bar.querySelector('button').onclick=()=>{if(recorder.state==='recording')recorder.stop();clean()};
  clock=setInterval(()=>{
   if(recorder.state==='inactive'||!stream.active)return clean();
   const s=Math.floor((performance.now()-start)/1000);time.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
  },200);
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  const analyser=ctx.createAnalyser();analyser.fftSize=1024;
  source=ctx.createMediaStreamSource(stream);source.connect(analyser);
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const data=new Float32Array(analyser.fftSize),g=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const levels=new Float32Array(120);let prev=0,level=0;
  function draw(now){
   if(disposed)return;
   if(recorder.state==='inactive')return clean();
   frame=requestAnimationFrame(draw);
   if(now-prev<(reduced?150:32))return;prev=now;
   analyser.getFloatTimeDomainData(data);
   let sum=0;for(const x of data)sum+=x*x;
   const amp=Math.min(1,Math.pow(Math.max(0,Math.sqrt(sum/data.length)-0.005)*5,.7));
   level+= (amp-level)*(amp>level?.84:.38);
   levels.copyWithin(0,1);levels[levels.length-1]=level;
   const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,3);
   if(!w||!h)return;
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
   g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineCap='round';g.lineWidth=2.6;
   const count=Math.max(1,Math.min(levels.length,Math.floor(w/4.2))),pitch=w/count;
   const fill=g.createLinearGradient(0,0,w,0);
   fill.addColorStop(0,'#9088ff');fill.addColorStop(.4,'#649dff');fill.addColorStop(.78,'#44e9ff');fill.addColorStop(1,'#e1fdff');
   g.strokeStyle=fill;g.lineWidth=2.65;
   for(let j=0;j<count;j++){
    const x=(j+.5)*pitch,v=reduced?level:levels[levels.length-count+j],a=.24+v*(h*.44);
    g.globalAlpha=(.28+.72*Math.min(1,(j+1)/9))*(.6+.4*Math.min(1,v*6));
    g.beginPath();g.moveTo(x,h*.5-a);g.lineTo(x,h*.5+a);g.stroke();
   }
   g.globalAlpha=1;
  }
  frame=requestAnimationFrame(draw)
 }catch(_){if(!clock)clean();else bar.querySelector('canvas').hidden=true}
};

window.applyEarth31=routes=>{
 if(lockedLocation||rows.length||rec)throw Error('Ολοκλήρωσε πρώτα την καταγραφή πεδίου.');
 const prev=routeData;routeData=validateNetwork({schema:'field-engineer-routes-v1',routes});
 if(!persistNetwork()){routeData=prev;throw Error('Δεν αποθηκεύτηκε το δίκτυο.')}
 manualRouteId=null;networkReady();
};

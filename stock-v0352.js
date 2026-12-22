(()=>{'use strict';
const q=id=>document.getElementById(id),make=(tag,txt)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;return a};
const root=make('div');root.id='stock';root.hidden=true;q('officePanels').append(root);
root.innerHTML=`
<div class="summary"><small id="sMode"></small><div class="mpHeading"><h2>Αποθήκη</h2><button id="mpHistory" aria-label="Ιστορικό κινήσεων"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12A9 9 0 1 0 6 5L3 8M3 3V8H8M12 7V12L16 14"/></svg></button></div><p id="sStats"></p></div>
<div class="line" id="sNav"><button>Υπόλοιπα</button><button>Κίνηση</button><button>Ιστορικό</button></div>
<output role="status" id="sMsg"></output><div id="sPending" hidden><p class="hint">Εκκρεμεί επιβεβαίωση. Έλεγξε το Sheet πριν συνεχίσεις.</p><button id="sCheck">Έλεγχος καταχώρισης</button></div><button hidden id="sReturn">Συνέχεια πρόχειρης κίνησης</button>
<div id="sList">
<div id="mpStats"><button id="mpAll"><b>—</b>Υλικά</button><button id="mpLow"><b>—</b>Χαμηλά</button><button id="mpZero"><b>—</b>Εξαντλημένα</button></div>
<div class="line" id="mpFinder"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21"/></svg><input class="wide" type="search" id="sSearch" placeholder="Αναζήτηση υλικού ή Φ" aria-label="Αναζήτηση"><button id="sReload" title="Ανανέωση" aria-label="Ανανέωση υπολοίπων"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 8A9 9 0 1 0 21 14M20 3V9H14"/></svg></button></div>
<div class="line" id="mpOps"><button id="sIn"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2V15M6 9L12 15L18 9M3 15V21H21V15"/></svg>Παραλαβή</button><button class="primary" id="mpOut"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V2M6 8L12 2L18 8M3 15V21H21V15"/></svg>Κατανάλωση</button><button id="sCount"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5H4V22H20V5H16M8 3H16V7H8ZM8 12H16M8 17H13"/></svg>Απογραφή</button></div>
<div id="sRows"></div>
<div class="line"><button id="sLow">Ελλείψεις</button><button id="mpMore">Άλλες κινήσεις</button></div>
<div id="sAssistant"><div class="line"><button id="sVoice" class="primary">Ρώτησε</button><button id="sRisk">Έλεγχος ορίων</button></div>
<details class="askMore"><summary>Γραπτή ερώτηση και εκφώνηση</summary><div class="line"><input id="sQuestion" class="wide" type="search" maxlength="240" aria-label="Ερώτηση" placeholder="Πόσες μούφες Φ63 έχω;"><button id="sAsk">Απάντηση</button></div>

<label><input id="sSpeak" type="checkbox"> Αυτόματη εκφώνηση</label><small>Προειδοποίηση έως 20% πάνω από το ελάχιστο. Ορίζεις ελάχιστο από Κίνηση → Όριο.</small></details>
<div id="sAnswer" hidden><div id="sAnswerText" aria-live="polite"></div><small id="sTime"></small><div class="line"><button id="sRead">Άκουσε</button><button id="sClose">Κλείσιμο</button></div></div>
</div>
<div class="line"><button id="sCSV">Εξαγωγή CSV</button><button id="sOrder">Αντιγραφή ελλείψεων</button></div></div>
<div id="sEdit" hidden>
<label>Είδος κίνησης<select id="sType"><option>Κατανάλωση</option><option>Παραλαβή</option><option>Απογραφή</option><option>Επιστροφή</option><option>Διόρθωση</option><option>Όριο</option></select></label>
<p id="sHelp" class="hint"></p>
<div id="sAI">
<textarea id="sText" rows="3" placeholder="Χρησιμοποίησα 5 μούφες Φ63 και 2 σέλες Φ160 × Φ63…" aria-label="Περιγραφή"></textarea>
<div class="line"><button id="sMic">Ρώτησε</button><button id="sAnalyze">Ανάλυση AI</button></div>
<div id="sReceipt" hidden><label>Φωτογραφία δελτίου αποστολής<input id="sPhoto" type="file" accept="image/*"></label><label class="check27"><input type="checkbox" id="double27" checked> Διπλή ανάγνωση Luna · 2 κλήσεις API</label><small>Μία καθαρή φωτογραφία με όλες τις γραμμές, τον προμηθευτή και τον αριθμό. Πάτησε την εικόνα για μεγέθυνση.</small><img hidden id="sImg" alt="Δελτίο"><button hidden id="sClear">Αφαίρεση φωτογραφίας</button>
<label>Προμηθευτής και αριθμός δελτίου<input id="sDoc" maxlength="90"></label><label id="countLabel27" hidden>Γραμμές υλικών στο πρωτότυπο<input id="count27" inputmode="numeric" placeholder="Μέτρησε τις γραμμές, όχι τα τεμάχια"></label><div id="audit27" role="status"></div></div>
<small>Ήχος στην OpenAI μόνο με ενεργή μεταγραφή. Η φωτογραφία στέλνεται με την Ανάλυση AI.</small></div>
<datalist id="sChoices"></datalist><button id="sJump" hidden>Μετάβαση στον έλεγχο</button><div id="sLines"></div><button id="sAdd">＋ Άλλη γραμμή</button>
<label>Κόμβος, συνεργείο ή αιτιολογία<input id="sNote" maxlength="180" placeholder="π.χ. J20 · Γιάννης"></label>
<button id="sSave" class="primary">Έλεγχος καταχώρισης</button>
<details id="sExtra" hidden><summary>Υπαγόρευση ή κείμενο</summary></details><button id="sReset" style="margin-top:8px">Καθαρισμός φόρμας</button></div>
<div id="sHistory" hidden><input id="sFind" type="search" placeholder="Αναζήτηση στις τελευταίες 200 γραμμές" aria-label="Ιστορικό"><details id="sAdmin"><summary>Διαχείριση αποθήκης</summary><button id="sErase">Εκκαθάριση αποθήκης</button></details><div id="sLog"></div></div>`;
const frame=make('iframe');frame.name='stockFrame';frame.hidden=true;frame.referrerPolicy='no-referrer';document.body.append(frame);
let state=null,mode='',waiting=null,rec=null,timer=null,photo='',page=0,low=false,processing=false;
const fmt=n=>n.toLocaleString('el-GR'),kind=()=>q('sType').value,test=()=>q('demoMode').getAttribute('aria-pressed')==='true'?'1':'0',busy=()=>!!(rec||waiting||processing);
// Shared by Apps Script and browser. Only compact recognized PE catalogue descriptions.
function part30_(s){
 let t=peTerms_(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
 .replace(/^\s*\d{4,9}\s+(?=[PΡ][EΕ]\s*100|ΗΛΕΚΤΡΟ|ΛΑΙΜ|ΣΥΣΤΟΛ)/,'')
 .replace(/\s+\d+(?:[.,]\d+)?\s*(?:ΤΕΜ(?:ΑΧΙ[ΑΟ])?|ΤΜΧ|PCS)\.?\s*$/,'')
 .replace(/(?:^|\s)(?:HD)?[ΡP][ΕE]\s*100(?=\s|$)/g,' ')
 .replace(/(?:^|\s)(?:16\s*(?:[ΑA][ΤT][ΜM]|BAR)|[ΡP][ΝN]\s*16)(?=\s|$)/g,' ')
 .replace(/(?:^|\s)(?:ΕΥΘΕΩΝ ΑΚΡΩΝ|[ΕE]\.?\s*[ΑA]\.?)(?=\s|$)/g,' EA ')
 .replace(/\s+/g,' ').trim();
 const ea=/(^| )EA( |$)/.test(t);
 t=t.replace(/(^| )EA(?= |$)/g,' ').trim().replace(/ +(?:HD)?[ΡP][ΕE]$/,'').replace(/ΗΛΕΚΤΡΟ[ -]*Φ?ΜΟΥΦ/g,'ΗΛΕΚΤΡΟΜΟΥΦ').replace(/ΣΕΛΛ/g,'ΣΕΛ');
 const m=t.match(/^(ΗΛΕΚΤΡΟ)?(ΜΟΥΦ(?:Α|ΕΣ)|ΣΕΛ(?:Α|ΕΣ)|ΣΥΣΤΟΛ(?:Η|ΕΣ)|ΛΑΙΜ(?:ΟΣ|ΟΙ|ΟΥΣ|Ο|ΩΝ)(?: (?:ΦΛΑΝΤΖΑΣ|ΦΛΑΝΤΖΩΝ|ΓΙΑ ΒΑΝΕΣ(?: ΠΕΤΑΛΟΥΔΑΣ)?|ΒΑΝΑΣ(?: ΠΕΤΑΛΟΥΔΑΣ)?))?|ΤΑΠ(?:Α|ΕΣ)|ΤΑΥ|ΓΩΝΙ(?:Α|ΕΣ))\s*(.*)$/);
 if(!m||m[1]&&ea)return '';
 const label=({ΜΟΥ:'Μούφα',ΣΕΛ:'Σέλα',ΣΥΣ:'Συστολή',ΛΑΙ:'Λαιμός',ΤΑΠ:'Τάπα',ΤΑΥ:'Ταυ',ΓΩΝ:'Γωνία'})[m[2].slice(0,3)];
 let dims=m[3].trim(),angle='';
 if(label==='Γωνία'||label==='Ταυ'){
  const a=dims.match(/^(45|90)(?:\s*(?:°|ΜΟΙΡΕΣ))?\s+(?=Φ?\d)/);
  if(a){dims=dims.slice(a[0].length);if(label==='Γωνία'||a[1]!=='90')angle=' '+a[1]+'°'}
  else if(label==='Γωνία')return '';
 }
 if(!/^Φ?\d{1,4}(?:\s*[-–×ΧX]\s*Φ?\d{1,4}){0,2}$/.test(dims))return '';
 const ds=dims.match(/\d+/g).map(Number);
 if(ds.some(d=>!d)||(['Σέλα','Συστολή'].includes(label)?ds.length!==2:label!=='Ταυ'&&ds.length!==1))return '';
 return label+angle+' Φ'+ds.join('×')+(ea?' ευθέων άκρων':'');
}
function peTerms_(s){
 return String(s||'').normalize('NFC')
 .replace(/(^|[^\p{L}])(?:ελευθ[εέ]ρ[ωο]ν|ευθ[εέ][ωο]ν)\s+[αά]κρων(?=$|[^\p{L}])/giu,'$1ευθέων άκρων')
 .replace(/(^|[^\p{L}])(?:ηλεκτρ[οό][ -]*)?[τt][αάa][φfυύy](?=$|[^\p{L}])/giu,(m,p)=>p+(/ηλεκτρ/iu.test(m)?'Ηλεκτροταυ':'Ταυ'))
 .replace(/(^|[^\p{L}])ηλεκτρ[οό][ -]+(?=μο[υύ]φ|σ[εέ]λ|συστολ|γων[ιί]|καμπ[υύ]λ|τ[αά]π)/giu,'$1Ηλεκτρο')
 .replace(/(^|[^\p{L}])(?:φι|φη|ø|φ)\s*(?=\d)/giu,'$1Φ')
 .replace(/(\d)\s*[xχ×]\s*Φ?\s*(?=\d)/giu,'$1×')
 .replace(/[ \t]+/g,' ').trim()
}
const norm=s=>peTerms_(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,'').replace(/Ø/g,'Φ');
const status=(s='',bad=false)=>{q('sMsg').textContent=s;q('sMsg').className=bad?'bad':'';if(bad&&q('sMsg').getBoundingClientRect().top>innerHeight-100)q('sMsg').scrollIntoView({block:'center'})};
let lastAnalyzed='',scan27=false,ready27=false;
let uncertainSave=null,storeKey='',baseline=null,conflict=false,unloaded=false;
const cacheName=()=> 'fe.stock.187.'+location.pathname.replace(/(?:index|luna)\.html$/,'')+'.'+mode;
function snapshot(){
 return {scan27,ready27,count27:q('count27').value,audit27:q('audit27').textContent,analyzed:lastAnalyzed,type:kind(),text:q('sText').value,note:q('sNote').value,doc:q('sDoc').value,
 lines:lines().map(r=>({name:r.querySelector('.wide>*').value,n:r.querySelector('input[inputmode]').value,unit:r.querySelector('select[aria-label="Μονάδα"]').value,source:r.firstChild.textContent,review:!!r.dataset.review,uncertain:r.firstChild.classList.contains('warn')}))}
}
function persist(){
 if(!storeKey||unloaded)return false;
 try{
 if(localStorage.getItem(storeKey)!==baseline)throw Error('Άλλη καρτέλα άλλαξε το πρόχειρο. Κράτησε αντίγραφο και άνοιξε ξανά την εφαρμογή.');
 const next=uncertainSave||dirty()?JSON.stringify({draft:snapshot(),pending:uncertainSave}):null;
 if(next!==baseline){if(next)localStorage.setItem(storeKey,next);else localStorage.removeItem(storeKey);baseline=next}
 conflict=false;return true
 }catch(e){conflict=true;status(e.message||'Δεν αποθηκεύτηκε το πρόχειρο στη συσκευή.',true);return false}
}
function rebuild(saved){
 reset(saved.type);scan27=!!saved.scan27;ready27=!!saved.ready27;q('countLabel27').hidden=!scan27;q('count27').value=saved.count27||'';q('audit27').textContent=saved.audit27||'';lastAnalyzed=saved.analyzed||'';q('sText').value=saved.text;q('sNote').value=saved.note;q('sDoc').value=saved.doc;
 q('sLines').replaceChildren();saved.lines.forEach(add);if(!saved.lines.length)add()
}
function restoreDraft(){
 const raw=localStorage.getItem(storeKey);baseline=raw;
 if(!raw)return null;
 const obj=JSON.parse(raw);
 if(!obj.draft||!Array.isArray(obj.draft.lines)||!Array.from(q('sType').options).some(o=>o.value===obj.draft.type))throw Error('Δεν διαβάζεται το πρόχειρο της αποθήκης.');
 uncertainSave=obj.pending||null;return obj.draft
}
function showPending(){
 q('sPending').hidden=!uncertainSave;
 q('sReturn').hidden=!!uncertainSave||!baseline||page===1;
 q('sErase').disabled=busy()||!!uncertainSave||unloaded||mode!==test()||!items().length||conflict;
 q('sCheck').disabled=busy()||mode!==test();
 if(uncertainSave)root.querySelectorAll('#sEdit input,#sEdit textarea,#sEdit button,#sEdit select,#sCount,#sIn,#mpOut,#mpMore,#sRows button,#sVoice,#sAsk,#sRisk').forEach(b=>b.disabled=true);
}
function inputChanged(){if(!unloaded&&!busy()){persist();showPending()}}
q('sEdit').addEventListener('input',e=>{if(e.target!==q('sType')&&e.target!==q('sPhoto'))inputChanged()});
q('sEdit').addEventListener('change',e=>{if(e.target!==q('sPhoto'))inputChanged()});
q('sEdit').addEventListener('click',e=>{if(e.target.closest('button'))queueMicrotask(inputChanged)});
q('sReturn').onclick=()=>open(1);
q('sCheck').onclick=()=>refresh();
window.addEventListener('pagehide',()=>{if(!unloaded&&storeKey&&!conflict)persist()});

function controls(){
 root.querySelectorAll('button,input,textarea,select').forEach(b=>b.disabled=busy()&&!(b.id===(asking?'sVoice':'sMic')&&rec?.state==='recording'));
 q('sVoice').classList.toggle('listening',!!rec&&asking);q('sMic').classList.toggle('listening',!!rec&&!asking);q('sVoice').textContent=rec&&asking?'Τέλος':'Ρώτησε';q('sMic').textContent=rec&&!asking?'Τέλος':'Υπαγόρευση AI';
 q('sMic').classList.add('primary');
 q('sJump').hidden=!['Απογραφή','Παραλαβή'].includes(kind())||lines().length<3;q('sAnalyze').hidden=kind()==='Απογραφή'&&!q('sText').value.trim();
 q('sAnalyze').textContent=photo?'Ανάγνωση δελτίου':kind()==='Απογραφή'?'Ανάλυση κειμένου':'Ανάλυση AI';
 q('sSave').disabled=busy()||!state||mode!==test()||conflict||unloaded;
 if(unloaded||mode!==test())root.querySelectorAll('button,input,textarea,select').forEach(b=>b.disabled=busy()||!['sReload','sCheck','aTBtn'].includes(b.id));
 showPending();
}
function request(action,fields={}){
 if(mode==='0'&&['stock-ai-v1','stock-voice-v1'].includes(action))fields.memory=window.feMemory25?.()||'';
 return new Promise((resolve,reject)=>{
 const key=q('key').value.trim(),nonce=crypto.randomUUID();
 if(waiting||!navigator.onLine||!/^[a-f0-9]{64}$/i.test(key))return reject(Error('Χρειάζεται σύνδεση και έγκυρο κλειδί στις Ρυθμίσεις.'));
 const form=make('form');form.method='POST';form.target=frame.name;form.action=q('entry').action;form.hidden=true;
 waiting={action,nonce,resolve,reject,timeout:setTimeout(()=>{waiting=null;reject(Error('Χωρίς επιβεβαίωση. Έλεγξε το ιστορικό με Ανανέωση πριν ξαναστείλεις.'))},fields.photo?300000:action==='stock-ai-v1'?160000:100000)};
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
 const w=waiting;waiting=null;clearTimeout(w.timeout);d.ok?w.resolve(d):w.reject(Object.assign(Error(d.message||'Σφάλμα σύνδεσης'),{code:d.code}))
});
async function run(label,fn){
 if(busy())return;processing=true;controls();status(label);
 try{await fn()}catch(e){status(e.message,true)}finally{processing=false;if(!unloaded&&!conflict)persist();controls()}
}
const items=()=>state?.items||[],sizeKey=s=>norm(part30_(s)||s).replace(/(\d)[ΧX×]Φ?(?=\d)/g,'$1×');
const collate27=new Intl.Collator('el',{numeric:true});
let prevState27,sorted27=[],byName27,bySize27,log27;
function index27(){
 if(prevState27===state&&byName27)return;
 prevState27=state;byName27=new Map();bySize27=new Map();log27=[];
 sorted27=items().slice().sort((a,b)=>collate27.compare(a.name,b.name));
 for(const i of sorted27){const k=sizeKey(i.name);byName27.set(norm(i.name),i);bySize27.set(k,bySize27.has(k)?null:i)}
 q('sChoices').replaceChildren(...sorted27.map(i=>new Option(i.name,i.name)));
}
function receipt30(name){
   index27();
   const key=sizeKey(name);
   if(bySize27.get(key)===null)return {ambiguous:true,name:'',reason:'Υπάρχουν πολλαπλές εγγραφές. Διάλεξε το ακριβές όνομα του καταλόγου.'};
   const hit=find(name);
   return {hit,name:hit?.name||part30_(name)||name};
  }
function find(name){index27();return byName27.get(norm(name))||bySize27.get(sizeKey(name))}
const drawings=["<svg width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.35\" stroke-linejoin=\"round\"><path d=\"M6 10L20 4Q27 3 29 13L28 18L14 26M6 10C-2 15 6 30 14 26C22 22 14 6 6 10ZM8 13C3 16 9 26 13 23C17 20 12 11 8 13ZM16 6Q26 7 25 19\"/></svg>", "<svg width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.35\" stroke-linejoin=\"round\"><path d=\"M4 10L16 5Q24 4 28 14L28 20L14 26L14 19Q9 12 5 18V22L2 20ZM4 10Q14 9 18 19L18 24M11 8V3L18 1L22 3V8L16 11V6L11 3M16 6L22 3\"/></svg>", "<svg width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.35\" stroke-linejoin=\"round\"><path d=\"M5 9L11 6Q21 3 22 15L28 13M5 9C-2 14 5 28 12 25C21 22 12 5 5 9ZM7 12C3 15 8 25 12 21C15 17 11 11 7 12ZM12 25L24 19L29 16Q31 10 26 8L20 9\"/></svg>", "<svg width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.35\" stroke-linejoin=\"round\"><path d=\"M4 11L17 4Q24 3 29 11L25 16L17 20V26L11 29L6 26V20M4 11Q12 10 15 18L11 22L4 18ZM11 22V29M16 5L22 13L29 11\"/></svg>", "<svg width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"1.35\" stroke-linejoin=\"round\"><path d=\"M5 12L21 5Q28 4 29 12L12 23M5 12C-2 15 6 28 12 23C17 19 10 9 5 12ZM8 11Q18 11 16 20\"/></svg>", "<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2.5 7L12 2L21.5 7V17L12 22L2.5 17ZM2.5 7L12 12L21.5 7M12 12V22M7 4.5L16.5 9.5\"/></svg>"];
const parts27={
 cap:'<path d="M6 9 17 4C26 1 34 19 25 24L14 29M12 6C21 3 30 21 21 26"/><ellipse cx="10" cy="19" rx="7" ry="11" transform="rotate(-24 10 19)"/><ellipse cx="10" cy="19" rx="4" ry="8" transform="rotate(-24 10 19)"/>',
 neck:'<g transform="rotate(-28 16 16)"><ellipse cx="8" cy="16" rx="5.6" ry="13"/><ellipse cx="8" cy="16" rx="3" ry="6"/><path d="M8 3H12Q16 3 17 9H27Q33 16 27 23H17Q16 29 12 29H8M17 9Q22 16 17 23M24 9Q29 16 24 23"/></g>',
 bend90:'<path d="M3 16H11Q16 16 16 11V4H28V12Q28 28 11 28H3ZM3 16Q8 22 3 28M8 16Q13 22 8 28M16 4Q22 9 28 4M16 9Q22 14 28 9"/><path opacity=".6" d="M11 22Q22 22 22 12"/>',
 bend45:'<path d="M3 16H10Q12 16 14 14L23 5L31 13L22 22Q17 28 10 28H3ZM3 16Q8 22 3 28M8 16Q13 22 8 28M23 5Q24 12 31 13M19 9Q20 16 27 17"/><path opacity=".6" d="M11 22Q15 22 21 15"/>',
 butterfly:'<path d="M13.5 9V4.5H18.5V9M12 4.5V2H29L30 4.5ZM3 16H1.5V23H4M29 16H30.5V23H28"/><circle cx="16" cy="19.3" r="11.3" fill="currentColor" fill-opacity=".08"/><circle cx="16" cy="19.3" r="8.5"/><path d="M10 14Q16 10 16 19Q16 28 22 24M16 10.8V27.8" opacity=".8"/><ellipse cx="16" cy="19.3" rx="4.3" ry="8" transform="rotate(-24 16 19.3)" stroke="#65e4ff" fill="#33ccff" fill-opacity=".35"/><path d="m12.8 12 6.4 14.6" stroke="#adf5ff"/>'
};
function part27(name){
 const n=norm(name);
 // Display only. Never change catalog text, stock identities or movement matching.
 if(/^(?:ΛΑΙΜ|ΦΛΑΝΤΖ|ΜΠΟΥΛΟΝ|ΠΑΡΕΜΒΥΣΜ|ΛΑΣΤΙΧ|ΚΙΤ|ΑΝΤΑΛΛΑΚΤ|ΧΕΙΡΙΣΤ|ΑΞΟΝ)/.test(n))return /^ΛΑΙΜ/.test(n)?'neck':undefined;
 if(/ΠΕΤΑΛΟΥΔ|BUTTERFLY/.test(n))return 'butterfly';
 if(/^(?:ΒΑΝ(?:Α|ΕΣ)|ΔΙΚΛ(?:ΕΙ|Ι)Δ(?:Α|ΕΣ))(?=DN|PN|GGG|Φ|[0-9]|$)/.test(n)&&!/ΣΦΑΙΡ|ΣΥΡΤ|ΑΝΤΕΠΙΣΤΡ|ΜΑΧΑΙΡ|ΜΕΜΒΡΑΝ|BALL|GATE|CHECK/.test(n))return 'butterfly';
 if(/ΛΑΙΜ|STUBEND|FLANGEADAPT/.test(n))return 'neck';
 if(/ΤΑΠ[ΑΕΩ]|ENDCAP/.test(n))return 'cap';
 if(/ΓΩΝΙ|ΚΑΜΠΥΛ|ELBOW/.test(n)){
  const a=n.match(/(45|90)(?:°|ΜΟΙΡ|DEG)/)||n.replace(/(?:Φ|DN)\d+/g,'').match(/(?:ΓΩΝΙ(?:Α|ΕΣ)|ΚΑΜΠΥΛ(?:Η|ΕΣ)|ELBOW)(45|90)(?!\d)/);
  if(a)return 'bend'+a[1]
 }
}
function fitting(name){
 const n=norm(name),el=make('i');el.setAttribute('aria-hidden','true');
 const id=part27(name);
 const pic=window.Atlas?.partFor(n,id);if(pic){el.dataset.part=id||'fitting';el.innerHTML=pic;return el}
 if(id){el.dataset.part=id;el.innerHTML='<svg width="32" height="32" viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+parts27[id]+'</svg>';return el}
 el.innerHTML=drawings[/ΣΥΣΤΟΛ/.test(n)?2:/ΣΕΛ/.test(n)?1:/ΜΟΥΦ/.test(n)?0:/ΤΑΥ/.test(n)?3:/ΣΩΛΗΝ|ΑΓΩΓ/.test(n)?4:5];return el
}
const lowStock=i=>i.qty>0&&i.min>0&&i.qty<=i.min*1.2;
for(const [id,k] of [['mpAll',false],['mpLow','near'],['mpZero','zero']]){
 q(id).onclick=()=>{low=low===k?false:k;q('sSearch').value='';list()}
}
q('mpOut').onclick=()=>begin('Κατανάλωση');
q('mpMore').onclick=()=>open(1);
q('mpHistory').onclick=()=>open(2);
function list(){
 for(const [id,k,n] of [['mpAll',false,items().length],['mpLow','near',items().filter(lowStock).length],['mpZero','zero',items().filter(i=>i.qty===0).length]]){
 q(id).firstChild.textContent=state?fmt(n):'—';q(id).setAttribute('aria-pressed',String(low===k))
 }
 q('sLow').setAttribute('aria-pressed',String(low===true));q('sLow').classList.toggle('on',low===true);

 index27();
 const missing=items().filter(i=>i.qty===0||i.qty<i.min);
 q('sStats').textContent=state?(items().length===1?'1 είδος':items().length+' είδη')+' · '+missing.length+' σε έλλειψη':'Χωρίς ενημέρωση';
 if(page===1)return;
 if(page===0){const box=q('sRows'),term=norm(part30_(q('sSearch').value)||q('sSearch').value).replace(/^ΛΑΙΜΟ(?:ΥΣ|Ι|Σ)?$/,'ΛΑΙΜ').replace(/^ΗΛΕΚΤΡΟΦ?ΜΟΥΦ/,'ΜΟΥΦ');box.replaceChildren();
 for(const i of sorted27){
 if(!(norm(i.name).includes(term)||norm(part30_(i.name)).includes(term))||(low===true&&i.qty>0&&i.qty>=i.min)||(low==='near'&&!lowStock(i))||(low==='zero'&&i.qty!==0))continue;
 const r=make('button');r.className='row';r.dataset.level=i.qty===0?'empty':i.qty<i.min?'low':i.min&&i.qty<=1.2*i.min?'near':'ok';const a=make('span',i.name);
 const label={empty:'Εξαντλήθηκε',near:'Κοντά στο όριο',low:'Χαμηλό',ok:'Σε απόθεμα'}[r.dataset.level];
 const desc=make('small',label+(i.min?' · Όριο '+fmt(i.min):'')+(i.qty<i.min?' · Λείπουν '+fmt(Math.round((i.min-i.qty)*1000)/1000):''));
 a.append(desc);const qty=make('b',fmt(i.qty)+' ');qty.append(make('sub',i.unit));
 window.Atlas?.stockLine(r,i,a,qty,desc);
 r.append(fitting(i.name),a,qty);r.onclick=()=>begin('Κατανάλωση',i.name);box.append(r)}
 if(!box.children.length)box.textContent=!state?'':!items().length?'Ξεκίνα με απογραφή ή με δελτίο παραλαβής.':'Δεν βρέθηκαν υλικά.';
 return}
 const log=q('sLog'),termLog=norm(q('sFind').value);log.replaceChildren();if(!log27.length){
 for(const [date,type,name,unit,n,qty,min,note,doc] of state?.history||[]){
 const a=make('article');a.append(make('small',new Date(date).toLocaleString('el-GR',{timeZone:'Europe/Athens'})+' · '+type),make('b',name+' · '+fmt(n)+' '+unit),make('div','Υπόλοιπο '+fmt(qty)+' '+unit),make('small',[note,doc].filter(Boolean).join(' · ')));
 log27.push([norm(a.textContent),a])}}
 for(const [text,el] of log27)if(text.includes(termLog))log.append(el)
 if(!log.children.length)log.textContent='Δεν βρέθηκαν κινήσεις.'
}
function open(p){root.dataset.page=p;if(!root.hidden)window.scrollTo(0,0);hideAnswer();page=p;['sList','sEdit','sHistory'].forEach((id,j)=>{q(id).hidden=p!==j;q('sNav').children[j].classList.toggle('on',p===j);q('sNav').children[j].setAttribute('aria-pressed',String(p===j))});status();list();controls()}
function add(x={}){
 const row=make('fieldset'),count=kind()==='Απογραφή',receipt=kind()==='Παραλαβή';
 row.innerHTML='<small></small><div class="line"><div class="wide"></div><button class="remove" aria-label="Αφαίρεση">×</button></div><div class="line"><input inputmode="decimal" placeholder="Ποσότητα" aria-label="Ποσότητα"><select aria-label="Μονάδα"><option>τεμ.</option><option>m</option></select></div><small></small>';
 const label=row.firstChild,qty=row.querySelector('input'),unit=row.querySelector('select'),preview=row.lastChild,field=make(count||receipt?'input':'select');
 field.setAttribute('aria-label','Υλικό');
 if(count||receipt){field.addEventListener('change',()=>{field.value=(receipt?receipt30(field.value).name:'')||peTerms_(field.value);row.refresh()});if(receipt)field.setAttribute('list','sChoices');field.placeholder='π.χ. Σέλα Φ160 × Φ63';field.maxLength=100;field.value=peTerms_(x.name)}
 else{field.append(new Option('Επίλεξε υλικό',''));for(const i of items())field.append(new Option(i.name,i.name));field.value=find(x.name||'')?.name||'';unit.hidden=true}
 row.querySelector('.wide').append(field);qty.value=x.n??'';unit.value=x.unit||'τεμ.';if((count||receipt)&&x.uncertain&&!x.unit){unit.prepend(new Option('Μονάδα',''));unit.value=''}
 if(x.source){label.textContent=x.source;if(x.uncertain||!field.value)label.className='warn'}
 if((x.review||x.uncertain)&&(count||receipt)){
 const hint=make('small',x.reason||'Έλεγξε το είδος, τη διάμετρο και την ποσότητα.');
 hint.className='warn';row.append(hint);
 const keep=make('button','Επιβεβαίωση γραμμής');
 const fix=make('button','Διόρθωση σε Φ63');
 const done=()=>{row.dataset.review='';if(receipt){try{read()}catch(e){row.dataset.review='1';hint.textContent=e.message;return}}label.className='';hint.remove();keep.remove();fix.remove();row.refresh();inputChanged();if(lines().length>4)(lines().find(r=>r.dataset.review)||q('sSave')).scrollIntoView({block:'center'})};
 row.dataset.review='1';keep.onclick=done;row.append(keep);
 if(count&&/Φ60(?!\d)/u.test(field.value)){
 fix.onclick=()=>{field.value=field.value.replace(/Φ60(?!\d)(?:\s*ID[O0])?/iu,'Φ63');done()};row.append(fix)
 }
 
 }
 function read(){
 if(row.dataset.review)throw Error('Έλεγξε τη γραμμή και πάτησε Επιβεβαίωση γραμμής.');
 const inputName=peTerms_(field.value);
 const resolved=receipt?receipt30(inputName):null;
 if(resolved?.ambiguous&&!byName27.has(norm(inputName)))throw Error(resolved.reason);
 const name=resolved?.name||inputName,i=find(name),u=count||receipt?unit.value:i?.unit,n=Number(qty.value.replace(',','.'));
 if(!u&&(count||receipt))throw Error('Επίλεξε μονάδα.');
 if(receipt&&i&&u!==i.unit)throw Error('Μονάδα καταλόγου: '+i.unit);
 if(receipt&&part30_(name)&&u!=='τεμ.')throw Error('Επίλεξε τεμάχια για το εξάρτημα.');
 if(receipt&&!name)throw Error('Γράψε την περιγραφή του νέου είδους.');
 if(!name||(!count&&!receipt&&!i))throw Error('Επίλεξε υλικό. Για νέο είδος χρειάζεται πρώτα απογραφή.');
 if(count&&i)throw Error('Υπάρχει ήδη. Χρησιμοποίησε Διόρθωση.');
 if(!/^\d+([.,]\d{1,3})?$/.test(qty.value)||n>1e9||(u==='τεμ.'&&!Number.isInteger(n))||(!n&&['Κατανάλωση','Παραλαβή','Επιστροφή'].includes(kind())))throw Error('Έλεγξε την ποσότητα. Τα τεμάχια είναι ακέραια.');
 const old=i?.qty||0,next=count||kind()==='Διόρθωση'?n:kind()==='Όριο'?old:Math.round((old+(kind()==='Κατανάλωση'?-n:n))*1000)/1000;
 if(next<0)throw Error('Διαθέσιμα μόνο '+fmt(old)+' '+u);
 const info=kind()==='Όριο'?'Όριο '+fmt(i.min)+' → '+fmt(n)+' '+u:fmt(old)+' → '+fmt(next)+' '+u;
 return {name:i?.name||name,unit:u,n,info:receipt?(i?'Υπάρχον · ':'Νέο είδος · ')+info:info}
 }
 row.read=read;row.refresh=()=>{try{preview.textContent=read().info}catch(e){const i=find(field.value);preview.textContent=(i?'Διαθέσιμα '+fmt(i.qty)+' '+i.unit+' · ':'')+(qty.value?e.message:'')}};
 qty.placeholder='Ποσότητα';
 qty.setAttribute('aria-label',kind()==='Όριο'?'Ελάχιστο απόθεμα':kind()==='Διόρθωση'?'Νέο υπόλοιπο':'Ποσότητα');
 if(kind()==='Όριο')qty.placeholder='Ελάχιστο';
 if(kind()==='Διόρθωση')qty.placeholder='Νέο υπόλοιπο';
 row.oninput=e=>{if(receipt&&e.target===field&&find(field.value))unit.value=find(field.value).unit;row.refresh()};row.querySelector('button').onclick=()=>{if((qty.value||field.value)&&!confirm('Αφαίρεση της γραμμής από τη φόρμα;'))return;row.remove();if(!lines().length)add();inputChanged()};row.refresh();q('sLines').append(row)
}
const lines=()=>Array.from(q('sLines').children);
function clearPhoto(){photo='';q('sPhoto').value='';q('sImg').removeAttribute('src');q('sImg').hidden=q('sClear').hidden=true}
function reset(type='Κατανάλωση',name=''){
 scan27=ready27=false;q('countLabel27').hidden=true;q('count27').value=q('audit27').textContent='';lastAnalyzed='';q('sText').rows=type==='Απογραφή'?5:2;q('sText').placeholder=type==='Απογραφή'?'Ταφ ευθέων άκρων Φ110 4 τεμ.\nΣέλα Φ160×63 12 τεμ.':'π.χ. 5 μούφες Φ63 και 2 σέλες Φ160 × Φ63';q('sType').value=type;q('sAI').prepend(type==='Παραλαβή'?q('sReceipt'):q('sText'));q('sType').dataset.last=type;
 for(const id of ['sNote','sDoc','sText'])q(id).value='';
 clearPhoto();q('sAI').hidden=!['Παραλαβή','Κατανάλωση','Απογραφή'].includes(type);q('sReceipt').hidden=type!=='Παραλαβή';
 q('sHelp').textContent=({'Απογραφή':'Επικόλλησε όλη τη λίστα. Γράψε «Σέλες:» και από κάτω «160-63 (21)». Η παρένθεση δείχνει τεμάχια. Έως 300 γραμμές υλικών και 30.000 χαρακτήρες. Οι τίτλοι δεν μετρούν ως υλικά.','Διόρθωση':'Γράψε το νέο συνολικό υπόλοιπο και την αιτιολογία.','Όριο':'Γράψε το ελάχιστο επιθυμητό απόθεμα.','Παραλαβή':'Τα νέα είδη δημιουργούνται με την παραλαβή. Έλεγξε ότι κανένα δεν υπάρχει με άλλη ονομασία.','Κατανάλωση':'Αφαίρεση από το υπόλοιπο. Υπαγόρευσε όσα χρησιμοποίησες ή επίλεξε υλικά.','Επιστροφή':'Προσθήκη των αχρησιμοποίητων υλικών που επέστρεψαν.'})[type];
 q('sLines').replaceChildren();add({name});
 const direct=type==='Κατανάλωση'&&!!name;
 q('sEdit').classList.toggle('direct',direct);
 const extra=q('sExtra');
 if(direct){extra.hidden=false;extra.open=false;extra.append(q('sAI'));q('sHelp').textContent='Συμπλήρωσε την ποσότητα που χρησιμοποιήθηκε.'}
 else{q('sHelp').after(q('sAI'));extra.hidden=true}
}
function dirty(){return photo||['sNote','sDoc','sText'].some(id=>q(id).value)||lines().some(r=>r.querySelector('.wide>*').value||r.querySelector('input[inputmode]').value)}
function begin(t,name=''){if(uncertainSave||unloaded)return;if(dirty()&&!confirm('Να καθαριστεί η προηγούμενη φόρμα;')){q('sType').value=q('sType').dataset.last;return}reset(t,name);persist();open(1)}
function refresh(){hideAnswer();run('Ενημέρωση από Google Sheets…',async()=>{
 const initial=unloaded;
 const saved=initial?restoreDraft():dirty()||uncertainSave?snapshot():null;
 const check=uncertainSave?.batch||'';
 const latest=(await request('stock-get-v1',{checkBatch:check})).stock;
 if(latest?.protocol!==230)throw Error('Ασυμφωνία εκδόσεων · εφαρμογή 0.35.2, πρωτόκολλο διακομιστή '+(latest?.protocol??'άγνωστο')+'. Άνοιξε ξανά την εφαρμογή online και έλεγξε την υπάρχουσα ανάπτυξη Apps Script. Διατήρησε τα δεδομένα σου.');
 if(mode!==test())throw Error('Άνοιξε ξανά την Αποθήκη.');
 state=latest;unloaded=false;list();
 if(check&&latest.checked===true){
 uncertainSave=null;reset();open(0);persist();status('Η κίνηση είχε ήδη καταχωριστεί. Επιβεβαιώθηκε χωρίς νέα εγγραφή.');return
 }
 if(check&&latest.checked!==false)throw Error('Δεν επιβεβαιώθηκε η κατάσταση της κίνησης.');
 uncertainSave=null;
 if(!saved)reset(items().length?'Κατανάλωση':'Απογραφή');
 else{
 const img=photo;rebuild(saved);
 if(img&&saved.type==='Παραλαβή'){photo=img;q('sImg').src='data:image/jpeg;base64,'+img;q('sImg').hidden=q('sClear').hidden=false}
 }
 if(check){open(1);status('Η κίνηση δεν βρέθηκε. Έλεγξε το πρόχειρο και επιβεβαίωσε ξανά.',true)}
 else if(initial&&saved){open(1);status('Ανακτήθηκε πρόχειρο από αυτή τη συσκευή. Έλεγξε τις ποσότητες πριν αποθηκεύσεις.')}
 else status(saved?'Ενημερώθηκαν τα υπόλοιπα. Έλεγξε τις γραμμές.':'')
 })}
q('sType').onchange=()=>begin(kind());q('sReload').onclick=refresh;q('sIn').onclick=()=>begin('Παραλαβή');q('sCount').onclick=()=>begin('Απογραφή');
q('sReset').onclick=()=>begin(kind());q('sAdd').onclick=()=>{add();const last=q('sLines').lastElementChild;last.scrollIntoView({block:'center'});last.querySelector('.wide>*').focus({preventScroll:true})};
q('sLow').onclick=()=>{low=low!==true;q('sLow').setAttribute('aria-pressed',String(low));q('sLow').classList.toggle('on',low);list()};
q('sSearch').oninput=q('sFind').oninput=()=>{cancelAnimationFrame(list.frame);list.frame=requestAnimationFrame(list)};
Array.from(q('sNav').children).forEach((b,j)=>b.onclick=()=>open(j));
function reviewStock(rows,note,doc){
 const dialog=make('dialog');dialog.id='stockReview';dialog.setAttribute('aria-labelledby','stockReviewTitle');
 const header=make('div'),title=make('h2',kind()),body=make('div'),actions=make('div');
 title.id='stockReviewTitle';header.append(make('small',(mode==='1'?'ΔΟΚΙΜΗ':'ΝΕΟΙ ΕΠΙΒΑΤΕΣ')+'  ·  '+rows.length+(rows.length===1?' είδος':' είδη')),title);
 if(kind()==='Απογραφή'){
 header.append(make('p',lines().length+' γραμμές → '+rows.length+' είδη. '+(lines().length>rows.length?'Έλεγξε τις επαναλήψεις.':'')));
 }
 if(doc||note)header.append(make('p',[doc,note].filter(Boolean).join(' · ')));
 const total=make('p'),pending=new Set();
 const update=()=>{
  save.disabled=!!pending.size;
  total.textContent=pending.size?'Επιβεβαίωσε τον έλεγχο και τις επαναλήψεις.':rows.every(i=>i.unit==='τεμ.')?'Σύνολο · '+fmt(rows.reduce((a,i)=>a+i.n,0))+' τεμ.':'';
 };
 if(kind()==='Απογραφή'||kind()==='Παραλαβή')header.append(total);
 if(kind()==='Παραλαβή'&&scan27){
 const check=make('input'),label=make('label');check.type='checkbox';label.className='check27';pending.add(check);
 check.onchange=()=>{if(check.checked)pending.delete(check);else pending.add(check);update()};
 label.append(check,document.createTextNode('Σύγκρινα τις '+lines().length+' γραμμές με το δελτίο, μαζί με τις επαναλήψεις και τον αριθμό.'));body.append(label);
 }
 for(const i of rows){
  const row=make('div'),detail=make('span',i.info);row.append(make('strong',i.name),detail);
  if(kind()==='Παραλαβή'&&i.parts.length>1&&(i.parts.length>2||i.parts[0]!==i.parts[1])){
   const ack=make('input'),label=make('label');ack.type='checkbox';pending.add(ack);label.className='check27';label.append(ack,document.createTextNode('Σωστό άθροισμα'));
   ack.onchange=()=>{if(ack.checked)pending.delete(ack);else pending.add(ack);update()};row.style.gridTemplateColumns='1fr';row.append(label);body.prepend(row)
  }else if(['Απογραφή','Παραλαβή'].includes(kind())&&i.parts.length===2&&i.parts[0]===i.parts[1]&&i.n){
   pending.add(i);
   const choice=make('select'),both=i.n;
   choice.setAttribute('aria-label',i.name);
   choice.add(new Option('Διπλή γραμμή · επίλεξε',''));
   choice.add(new Option('Μία φορά · '+fmt(i.parts[0])+' '+i.unit,'one'));
   choice.add(new Option('Και οι δύο · '+fmt(both)+' '+i.unit,'both'));
   choice.onchange=()=>{
    if(choice.value)pending.delete(i);else pending.add(i);
    i.n=choice.value==='one'?i.parts[0]:both;
    detail.textContent=choice.value?fmt(i.n)+' '+i.unit:i.info;update()
   };
   row.style.display='grid';row.style.gridTemplateColumns='1fr';row.append(choice);body.prepend(row)
  }else body.append(row)
 }
 const edit=make('button','Επιστροφή'),save=make('button','Καταχώριση');
 update();edit.className='alt';edit.autofocus=true;edit.onclick=()=>dialog.close('edit');save.onclick=()=>dialog.close('save');
 actions.append(edit,save);dialog.append(header,body,actions);document.body.append(dialog);
 return new Promise(resolve=>{dialog.onclose=()=>{const ok=dialog.returnValue==='save';dialog.remove();resolve(ok)};dialog.showModal()})
}

q('sJump').onclick=()=>{const r=lines().find(r=>r.dataset.review);if(r)r.scrollIntoView({block:'center'});else q('sSave').click()};
q('sSave').onclick=async()=>{
 try{
 if(kind()==='Παραλαβή'&&scan27){
 if(!ready27)throw Error('Ανάλυσε πρώτα τη φωτογραφία. Αν χάθηκε στο πρόχειρο, πρόσθεσέ την ξανά.');
 if(!/\d/.test(q('sDoc').value)||!/[\p{L}]/u.test(q('sDoc').value)||q('sDoc').value.trim().length>90)throw Error('Συμπλήρωσε προμηθευτή και αριθμό δελτίου (έως 90 χαρακτήρες).');
 if(!/^\d+$/.test(q('count27').value.trim())||Number(q('count27').value)!==lines().length)throw Error('Σύγκρινε το πρωτότυπο με τις '+lines().length+' γραμμές της φόρμας. Πρόσθεσε ή διόρθωσε ό,τι λείπει.');
 }
 if(kind()==='Απογραφή'&&q('sText').value.trim()&&q('sText').value.trim()!==lastAnalyzed)throw Error('Το γραπτό κείμενο δεν έχει αναλυθεί. Πάτησε Ανάλυση κειμένου πρώτα.');
 const rows=[],parts=new Map();
 for(const row of lines()){
 let x;try{x=row.read()}catch(e){row.scrollIntoView({block:'center'});throw e}
 const k=kind()==='Απογραφή'?sizeKey(x.name):norm(x.name);
 if(kind()==='Παραλαβή'&&parts.has(k)){
 const prev=parts.get(k);
 if(prev.unit!==x.unit)throw Error('Διαφορετικές μονάδες για '+x.name);
 prev.parts.push(x.n);prev.n=Math.round((prev.n+x.n)*1000)/1000;
 prev.info=prev.parts.map(fmt).join(' + ')+' = '+fmt(prev.n)+' '+prev.unit+' · Έλεγξε όλες τις εμφανίσεις';
 continue
 }
 if(kind()==='Απογραφή'&&parts.has(k)){
 const prev=parts.get(k);
 if(prev.unit!==x.unit)throw Error('Διαφορετικές μονάδες για '+x.name);
 prev.parts.push(x.n);prev.n=Math.round((prev.n+x.n)*1000)/1000;
 prev.info=prev.parts.map(fmt).join(' + ')+' = '+fmt(prev.n)+' '+prev.unit;
 }else{rows.push(x);parts.set(k,x);x.parts=[x.n]}
 }
 const note=q('sNote').value.trim(),doc=q('sDoc').value.trim();
 if(!rows.length||new Set(rows.map(i=>norm(i.name))).size!==rows.length)throw Error('Χρειάζεται μία γραμμή ανά είδος.');
 if(kind()==='Διόρθωση'&&!note)throw Error('Χρειάζεται αιτιολογία.');
 if(mode!==test()||!state)throw Error('Άνοιξε ξανά την Αποθήκη.');
 if(rows.length>300)throw Error('Μέχρι 300 διαφορετικά είδη ανά καταχώριση.');
 if(uncertainSave||unloaded||!persist())return;
 if(!await reviewStock(rows,note,doc))return;
 if(mode!==test()||!navigator.onLine)throw Error('Έλεγξε τη σύνδεση και τη λειτουργία της εφαρμογής.');
 const payload=JSON.stringify({type:kind(),version:state.version,note,doc,lines:rows.map(({name,unit,n})=>({name,unit,n}))});
 if(payload.length>=120000)throw Error('Χώρισε την καταχώριση σε μικρότερες ομάδες.');
 const batch=crypto.randomUUID();uncertainSave={batch};
 if(!persist()){uncertainSave=null;return}
 run('Αποθήκευση…',async()=>{
 try{state=(await request('stock-save-v1',{batch,payload})).stock}
 catch(e){if(e.code&&e.code!=='ST_ID'){uncertainSave=null;persist()}throw e}
 uncertainSave=null;reset();persist();open(0);status(rows.length===1?'Το υλικό καταχωρίστηκε.':'Καταχωρίστηκαν '+rows.length+' είδη.')})
 }catch(e){status(e.message,true)}
};
q('sPhoto').onchange=()=>{const file=q('sPhoto').files[0];if(!file)return;
 if(lines().some(r=>r.querySelector('.wide>*').value||r.querySelector('input[inputmode]').value)&&!confirm('Νέα φωτογραφία; Θα αντικατασταθούν οι γραμμές της φόρμας.')){q('sPhoto').value='';return}
 run('Προετοιμασία φωτογραφίας…',async()=>{
 if(photo)ready27=false;
 const bitmap=await createImageBitmap(file),canvas=make('canvas'),scale=Math.min(1,2800/Math.max(bitmap.width,bitmap.height));
 canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 let url;for(const quality of [.94,.87,.79,.7]){url=canvas.toDataURL('image/jpeg',quality);if(url.length<=3600000)break}if(url.length>3600000)throw Error('Πολύ μεγάλη εικόνα. Μείωσε το περιθώριο γύρω από τη σελίδα.');
 q('sLines').replaceChildren();add();q('count27').value=q('audit27').textContent=q('sDoc').value='';scan27=true;ready27=false;q('countLabel27').hidden=false;
 photo=url.split(',')[1];q('sImg').src=url;q('sImg').hidden=q('sClear').hidden=false;status('Έλεγξε την εικόνα και πάτησε Ανάλυση AI.')
 })};
q('sClear').onclick=()=>{clearPhoto();if(!ready27){scan27=false;q('countLabel27').hidden=true}inputChanged()};
q('sImg').onclick=()=>{
 const d=make('dialog'),close=make('button','Κλείσιμο'),pic=make('img');pic.src=q('sImg').src;d.id='img27';pic.alt='Δελτίο αποστολής';close.onclick=()=>d.close();pic.onclick=()=>pic.classList.toggle('zoom');d.onclose=()=>d.remove();d.append(close,pic);document.body.append(d);d.showModal()
};
function peLine(s){
 const raw=peTerms_(s).replace(/^[•*–-]\s*/u,'');
 const end=raw.match(/^(.+?)(?:\s+|\s*[:=;–]\s*)(\d+(?:[.,]\d+)?)\s*(τεμ(?:[αά]χι[αο])?|τμχ|m|μ|μ[εέ]τρ[αο])\.?$/iu);
 const start=raw.match(/^(\d+(?:[.,]\d+)?)\s*(τεμ(?:[αά]χι[αο])?|τμχ|m|μ|μ[εέ]τρ[αο])\.?\s+(.+)$/iu);
 if(!end&&!start)return null;
 const [name,n,u]=end?[end[1],end[2],end[3]]:[start[3],start[1],start[2]];
 if(/(?:^|\s)(?:Φ|φι|DN|PN|PE|SDR|×|x|χ)$/iu.test(name)||/(?:^|\s)\d+(?:[,.]\d+)?\s*(?:τεμ|τμχ|μ\.|m\.)/iu.test(name)||!/\p{L}/u.test(name)||name.length>100||/\b\d+[.,]\d{3}$/.test(n)||/τεμ|τμχ|μέτρα|\sκαι\s|[;=]|\d\s*m(?:\s|$)|^\d+[.)]/iu.test(name)||/^(\d+\s+)|[+?]/.test(name))return null;
 const unit=/^[μm]/iu.test(u)?'m':'τεμ.',qty=Number(n.replace(',','.'));
 if(unit==='τεμ.'&&!Number.isInteger(qty))return null;
 return {source:s,name:peTerms_(stDiam_(name)),n:qty,unit,uncertain:false,review:!/(?:ΜΟΥΦ|ΣΕΛ|ΤΑΥ|ΓΩΝΙ|ΤΑΠ|ΣΥΣΤΟΛ|ΒΑΝ|ΣΩΛΗΝ|ΣΤΑΥΡ|ΦΛΑΝΤΖ|ΛΑΙΜ|ΚΑΜΠΥΛ|ΡΑΚΟΡ|ΔΙΚΛΕΙΔ|ΠΑΡΟΧ|ΚΡΟΥΝ|ΣΥΝΔΕΣΜ|ΚΟΛΑΡ|ΦΡΕΑΤ|ΠΡΟΣΑΡΜΟΓ|ΜΑΣΤ|ΒΑΛΒΙΔ)/.test(norm(name))||/(?:ΑΛΛ|ΠΕΡΙΠΟΥ|ΜΕΙΟΝ|ΧΩΡΙΣ|ΣΥΝΟΛ)/.test(norm(name))}
}
function section(s){
 const key=norm(s.replace(/[:：]\s*$/u,'')).replace(/ΣΕΛΛ/g,'ΣΕΛ');
 const m=key.match(/^(ΗΛΕΚΤΡΟ)?(ΣΕΛΑ|ΣΕΛΕΣ|ΜΟΥΦΑ|ΜΟΥΦΕΣ|ΤΑΠΑ|ΤΑΠΕΣ|ΤΑΥ|ΣΥΣΤΟΛΗ|ΣΥΣΤΟΛΕΣ|ΛΑΙΜΟΙ|ΛΑΙΜΟΥΣ|ΛΑΙΜΟΣ|ΓΩΝΙ(?:Α|ΕΣ)(?:90|45|30|60|22[.,]5|11[.,]25)(?:°|ΜΟΙΡΕΣ)?)(ΕΥΘΕΩΝΑΚΡΩΝ)?$/u);
 if(!m)return null;
 const t=m[2],a=t.match(/[\d.,]+/);
 const name=a?'Γωνία '+a[0].replace('.',',')+'°':t.startsWith('ΣΕΛ')?'Σέλα':t.startsWith('ΜΟΥΦ')?'Μούφα':t.startsWith('ΤΑΠ')?'Τάπα':t.startsWith('ΛΑΙΜ')?'Λαιμός':t==='ΤΑΥ'?'Ταυ':'Συστολή';
 return {name:m[1]?'Ηλεκτρο'+name.toLowerCase():name,ends:!!m[3],count:name==='Ταυ'?0:['Σέλα','Συστολή'].includes(name)?2:1,source:s.replace(/[:：]\s*$/,'')};
}
function groupedItem(h,s){
 const v=peTerms_(s).replace(/^[•*]\s*/,'');
 const ends=v.includes('ευθέων άκρων');
 const m=v.replace('ευθέων άκρων','').trim().match(/^(Φ?\d{1,4}(?:\s*[-–—×χx/]\s*Φ?\d{1,4}){0,2})\s*\(\s*(\d{1,9})\s*(\))?\s*(?:τεμ\.?|τμχ\.?)?$/iu);
 if(!m)return null;
 const dims=m[1].match(/\d+/g).map(Number);
 if(dims.includes(0)||(h.count&&dims.length!==h.count))return null;
 return {name:h.name+' Φ'+dims.join('×')+(ends||h.ends?' ευθέων άκρων':''),unit:'τεμ.',n:Number(m[2]),review:!m[3],reason:m[3]?'':'Λείπει η δεξιά παρένθεση. Επιβεβαίωσε την ποσότητα.'};
}
function splitCount(text){
 const raw=[],out=[];let h=null,headers=0;
 for(const s of text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)){
  const next=section(s);
  if(next){h=next;headers++;continue}
  if(/[:：]$/.test(s))h=null;
  const scoped=h&&/^[•*]?\s*(?:Φ|φι|ø)?\s*\d/iu.test(s);
  const source=scoped?h.source+' '+s:s;
  raw.push(source);
  out.push(scoped?groupedItem(h,s):peLine(s));
 }
 return {raw,out,headers}
}
async function writtenCount(text){
 const {raw,out,headers}=splitCount(text);
 if(raw.length>300||text.length>30000)throw Error('Όριο απογραφής 300 γραμμές υλικών και 30.000 χαρακτήρες. Το κείμενο διατηρείται.');
 const missing=raw.map((source,index)=>({source,index})).filter(t=>!out[t.index]);
 let failed=false;
 for(let j=0;j<missing.length;j+=20){
  const block=missing.slice(j,j+20);
  if(failed)break;
  status('Έλεγχος απογραφής · '+raw.length+' γραμμές. Ανάλυση ασαφών εγγραφών…');
  try{
   const data=(await request('stock-ai-v1',{operation:'Απογραφή',text:block.map(x=>x.source).join('\n'),catalog:'[]',numbered:'1'})).stock;
   for(const [k,v] of block.entries()){
    const hits=data.lines.filter(x=>x.line===k+1);
    if(raw.length===1&&hits.length>1&&hits.length===data.lines.length){
     return {lines:hits.map(x=>({...x,source:x.source||v.source,review:true})),original:1}
    }
    if(hits.length!==1)continue;
    const x=hits[0],name=peTerms_(x.name);
    const numbers=t=>Array.from(t.matchAll(/\d+(?:[.,]\d+)?/g),m=>Number(m[0].replace(',','.')));
    const src=numbers(stDiam_(v.source)),dst=numbers(name);
    if(typeof x.n==='number'&&src.includes(x.n))src.splice(src.lastIndexOf(x.n),1);
    const changed=src.join('|')!==dst.join('|');
    out[v.index]={...x,name,source:v.source,review:true,uncertain:changed||x.uncertain}
   }
  }catch(_){failed=true}
 }
 return {headers,original:raw.length,failed,lines:raw.map((source,i)=>({...out[i]||{name:'',n:null,unit:'',uncertain:true,review:true},source:(i+1)+'. '+source}))}
}
async function analyze(){
 const text=q('sText').value.trim();if(!text&&!photo)throw Error('Δώσε κείμενο ή φωτογραφία.');
 status('Αναγνώριση υλικών…');
 if(kind()!=='Απογραφή'&&text.length>6500)throw Error('Το κείμενο ξεπερνά τους 6.500 χαρακτήρες. Χώρισέ το σε ομάδες.');
 if(scan27&&!photo)throw Error('Για νέα ανάλυση φόρτωσε ξανά τη φωτογραφία.');
 if(photo)ready27=false;
 if(photo&&text)throw Error('Κράτησε μόνο τη φωτογραφία για την ανάλυση. Βάλε τυχόν σχόλια στη σημείωση.');
 const d=kind()==='Απογραφή'?await writtenCount(text):(await request('stock-ai-v1',{operation:kind(),verify:photo&&q('double27').checked?'1':'0',photo,text,catalog:JSON.stringify(items().map(i=>[i.name,i.unit]))})).stock;
 if(!d.lines.length)throw Error('Δεν αναγνωρίστηκαν υλικά. Συμπλήρωσε χειροκίνητα.');
 if(lines().some(r=>r.querySelector('.wide>*').value||r.querySelector('input[inputmode]').value)&&!confirm('Αντικατάσταση των γραμμών της φόρμας με τις προτάσεις AI;')){status('Οι γραμμές διατηρήθηκαν.');return}
 q('sLines').replaceChildren();
 for(const x of d.lines){
 if(kind()==='Παραλαβή'){
 const raw=(x.name||'').trim()||String(x.source||'').replace(/\s+\d+(?:[.,]\d+)?\s*(?:τεμ(?:άχια)?|m|μ)\.?\s*$/iu,'').trim();
 const match=receipt30(raw),hit=match.hit;
 x.name=match.name;
 if(match.ambiguous){x.review=true;x.reason=match.reason}
 if(part30_(raw)&&x.unit!=='τεμ.'){x.review=true;x.uncertain=true;x.n=null;x.reason='Έλεγξε τη μονάδα του εξαρτήματος.'}
 if(photo&&(!hit||!x.source||x.uncertain||x.n==null||x.n<=0||x.name.length>100)){
 x.review=true;x.reason=x.reason||(!hit?'Νέο είδος. Έλεγξε μήπως υπάρχει ήδη με άλλη περιγραφή.':'Έλεγξε όνομα, διάμετρο, μονάδα και ποσότητα.')
 }
 if(!['τεμ.','m'].includes(x.unit)||(hit&&x.unit!==hit.unit)){x.n=null;x.uncertain=true;x.unit=hit?.unit||''}
 add(x);continue
 }
 const i=find(x.name);if(x.uncertain||!x.unit||(i&&i.unit!==x.unit)){x.uncertain=true;x.n=null;if(kind()!=='Απογραφή')x.name=''}add(x)}
 if(kind()==='Απογραφή'){
 lastAnalyzed=text;const reviews=lines().filter(r=>r.dataset.review).length;
 status((d.headers?d.headers+(d.headers===1?' κατηγορία · ':' κατηγορίες · '):'')+d.lines.length+' γραμμές υλικών'+' · Για έλεγχο '+reviews+'. '+(d.failed?'Δεν ολοκληρώθηκε το AI. Συμπλήρωσε τις εκκρεμότητες από το αρχικό κείμενο.':'Έλεγξε κάθε ποσότητα πριν την αποθήκευση.'),!!reviews);
 return
 }
 if(kind()==='Παραλαβή'&&photo){
 ready27=true;q('sDoc').value=d.doc||'';
 const n=lines().filter(r=>r.dataset.review).length;
 q('audit27').textContent=(d.audit||'Μία ανάγνωση')+' · '+d.lines.length+' γραμμές · '+n+' για έλεγχο';
 status(q('audit27').textContent+' · Έλεγξε και το πλήθος στο πρωτότυπο.',!!n);return
 }
 if(kind()==='Παραλαβή'&&d.doc&&!q('sDoc').value)q('sDoc').value=d.doc;
 status('Πρόταση AI · '+d.lines.length+' γραμμές. Έλεγξε είδη, διαμέτρους και ποσότητες πριν την καταχώριση.')
}
q('sAnalyze').onclick=()=>run('Ανάλυση…',analyze);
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
async function countVoice(blob){
 const audio=await stockWav(blob);
 const d=(await request('stock-voice-v1',{audio,lexicon:JSON.stringify([...new Set([...lines().map(r=>r.querySelector('.wide>*').value),...items().map(i=>i.name)].filter(Boolean))].slice(0,120))})).stock;
 if(!d.lines.length)throw Error('Δεν άκουσα υλικά. Δοκίμασε ξανά.');
 if(lines().length===1&&!lines()[0].querySelector('.wide>*').value&&!lines()[0].querySelector('input[inputmode]').value)q('sLines').replaceChildren();
 for(const x of d.lines)add(x);
 status('Γραμμές υπαγόρευσης · '+d.lines.length+'. Έλεγξε τις επαναλήψεις πριν από την καταχώριση.');
 q('sLines').lastChild?.scrollIntoView({block:'center'})
}

q('sText').oninput=()=>{controls();if(kind()==='Απογραφή'){const raw=q('sText').value.trim(),{raw:data,headers}=splitCount(raw);status(raw?headers+(headers===1?' κατηγορία · ':' κατηγορίες · ')+data.length+' γραμμές υλικών · '+raw.length+' χαρακτήρες.':'',data.length>300||raw.length>30000)}};

let asking=false;
q('sVoice').onclick=()=>recordStock(true);
q('sMic').onclick=()=>recordStock(false);
async function recordStock(isQuestion){if(rec){if(typeof rec.stop==='function'&&rec.state==='recording'){q(asking?'sVoice':'sMic').disabled=true;rec.stop();}return;}if(busy())return;if(!isQuestion&&kind()==='Απογραφή'&&q('sText').value.trim()&&lastAnalyzed!==q('sText').value.trim())return status('Πάτησε Ανάλυση κειμένου πριν συνεχίσεις με φωνή.',true);asking=isQuestion;if(asking){hideAnswer();q('sQuestion').value=''}if(!navigator.onLine||!(/^[a-f0-9]{64}$/i.test(q('key').value.trim())))return status('Χρειάζεται Internet και έγκυρο κλειδί εφαρμογής για φωνή. Μπορείς να πληκτρολογήσεις.',true);if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return status('Το μικρόφωνο δεν υποστηρίζεται. Χρησιμοποίησε το πληκτρολόγιο.',true);rec={};controls();let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});const preferred=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));const opts={audioBitsPerSecond:32000};if(preferred)opts.mimeType=preferred;const r=new MediaRecorder(stream,opts);rec=r;let parts=[],failed=false;const cleanup=()=>{clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());};r.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};r.onerror=()=>{failed=true;cleanup();rec=null;controls();status('Η ηχογράφηση απέτυχε.',true);};r.onstop=async()=>{cleanup();if(failed)return;const mime=(r.mimeType||parts[0]?.type||'').split(';')[0];const blob=new Blob(parts,{type:mime});if(!blob.size||blob.size>2000000||!['audio/webm','audio/ogg','audio/mp4','audio/wav'].includes(mime)){rec=null;controls();return status('Κενή ή μη συμβατή ηχογράφηση. Δοκίμασε ξανά.',true);}if(!asking&&kind()==='Απογραφή'){rec=null;return run('Το AI αναγνωρίζει υλικά και ποσότητες…',()=>countVoice(blob))}try{const base64=await new Promise((ok,no)=>{const rd=new FileReader();rd.onload=()=>ok(String(rd.result).split(',')[1]);rd.onerror=no;rd.readAsDataURL(blob);});rec=null;run('Απομαγνητοφώνηση…',async()=>{const d=await request('daily-transcribe-v1',{audio:base64,mime,stockContext:'1'});if(asking){q('sQuestion').value=d.transcript;return answerStock()}q('sText').value=(q('sText').value+' '+d.transcript).trim();if(photo)status('Έλεγξε το κείμενο και πάτησε Ανάλυση AI για αποστολή της εικόνας.');else await analyze()});}catch(_){rec=null;controls();status('Αδυναμία ανάγνωσης ήχου.',true);}};r.start();window.feVoice31?.(r,asking?'sVoice':'sMic');controls();status('Σε ακούω… Πάτησε Τέλος όταν ολοκληρώσεις.');timer=setTimeout(()=>{if(r.state==='recording')r.stop();},90000);}catch(_){if(stream)stream.getTracks().forEach(t=>t.stop());rec=null;controls();status('Δεν άνοιξε το μικρόφωνο. Έλεγξε την άδεια πρόσβασης.',true);}};
q('sErase').onclick=()=>{
 if(!state||busy()||unloaded||uncertainSave||conflict||mode!==test())return;
 if(!items().length)return status('Η αποθήκη είναι ήδη άδεια.');
 if(dirty())return status('Υπάρχει πρόχειρη κίνηση. Άνοιξε τη φόρμα και αποθήκευσέ την ή πάτησε Καθαρισμός φόρμας.',true);
 const chosen=mode,expected=state.version,word=chosen==='1'?'ΔΟΚΙΜΗ':'ΔΙΑΓΡΑΦΗ';
 const dlg=make('dialog');dlg.id='stockErase';dlg.setAttribute('aria-labelledby','eraseTitle');
 const title=make('h2',chosen==='1'?'Δοκιμαστική αποθήκη':'Πραγματική αποθήκη');title.id='eraseTitle';
 const message=make('p','Θα αφαιρεθούν '+items().length+' είδη, τα υπόλοιπα, τα όρια και όλες οι κινήσεις από την ενεργή αποθήκη. Πρώτα θα κρατηθεί αντίγραφο στο ίδιο Google Sheet. Οι άλλες καρτέλες δεν αλλάζουν.');
 const entry=make('input'),label=make('label','Γράψε '+word+' για επιβεβαίωση');label.append(entry);entry.autocomplete='off';
 const cancel=make('button','Ακύρωση'),yes=make('button','Αντίγραφο και εκκαθάριση');cancel.className='alt';cancel.autofocus=true;yes.disabled=true;
 entry.oninput=()=>yes.disabled=entry.value.trim()!==word;cancel.onclick=()=>dlg.close();
 dlg.onclose=()=>dlg.remove();dlg.append(title,message,label,cancel,yes);document.body.append(dlg);dlg.showModal();
 yes.onclick=()=>{
  if(yes.disabled||entry.value.trim()!==word||mode!==chosen||mode!==test()||busy()||expected!==state.version||dirty()||!persist())return;
  yes.disabled=true;dlg.close();
  run('Αντίγραφο ασφαλείας και εκκαθάριση…',async()=>{
   let fresh;
   try{
    fresh=(await request('stock-reset-v1',{expected,confirmReset:word})).stock;
    if(!fresh?.backup||fresh.items.length||fresh.history.length)throw Error()
   }catch(e){
    state=null;unloaded=true;list();throw Error((e.code?e.message:'Δεν επιβεβαιώθηκε το αποτέλεσμα.')+' Πάτησε Ανανέωση πριν συνεχίσεις.')
   }
   state=fresh;low=false;q('sSearch').value='';q('sFind').value='';reset('Απογραφή');persist();open(1);
   status('Η αποθήκη άδειασε. Αντίγραφο στο φύλλο '+fresh.backup+'. Μπορείς να ξεκινήσεις νέα απογραφή.')
  })
 }
};
q('sCSV').onclick=()=>{
 if(!state)return;
 const rows=[['Υλικό','Μονάδα','Υπόλοιπο','Όριο','Έλλειψη'],...items().map(i=>[i.name,i.unit,String(i.qty).replace('.',','),String(i.min).replace('.',','),String(Math.max(0,Math.round((i.min-i.qty)*1000)/1000)).replace('.',',')])];
 const a=make('a');a.download=(mode==='1'?'TEST_':'')+'Stock.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(v=>'"'+v.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
};
q('sOrder').onclick=async()=>{const t=items().filter(i=>i.qty===0||i.qty<i.min).map(i=>!i.min?i.name+' · Εξαντλήθηκε, όρισε ποσότητα':i.name+' · '+fmt(Math.round((i.min-i.qty)*1000)/1000)+' '+i.unit).join('\n');if(!t)return status('Δεν υπάρχουν καταγεγραμμένες ελλείψεις.');try{await navigator.clipboard.writeText('Ελλείψεις · Νέοι Επιβάτες\n'+t);status('Αντιγράφηκαν οι ελλείψεις.')}catch{status(t)}};
q('stockOpen').onclick=()=>{if(root.hidden)window.FEAttendance.tab('stock')};
function stDiam_(text){
 const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const forms={'εκατό':100,'τριακόσια δεκαπέντε':315,'διακόσια ογδόντα':280,'τριακόσια πενήντα πέντε':355,'τετρακόσια':400,'τετρακόσια πενήντα':450,'πεντακόσια':500,'εξακόσια τριάντα':630,'δεκαέξι':16,'εκατόν δέκα':110,'εκατόν είκοσι πέντε':125,'εκατόν σαράντα':140,'εκατόν εξήντα':160,'εκατόν ογδόντα':180,'διακόσια είκοσι πέντε':225,'διακόσια πενήντα':250,'διακόσια':200,'ενενήντα':90,'εβδομήντα πέντε':75,'εξήντα τρία':63,'εξήντα τρεις':63,'πενήντα':50,'σαράντα':40,'τριάντα δύο':32,'είκοσι πέντε':25,'είκοσι':20};
 const nums={};
 for(const [w,n] of Object.entries(forms)){
 const k=plain(w);nums[k]=n;nums[k.replace('εκατον ','εκατο ')]=n;
 }
 const keys=Object.keys(nums).sort((a,b)=>b.length-a.length).join('|');
 const lead='(?:φι|φη|φ|ø|f|p|ρ|π|πι|pe|ρε|πε)';
 const re=new RegExp('(^|[^a-zα-ω0-9])('+lead+'|[xχ×]|επι|σε)\\s*('+keys+'|[0-9]{1,4})(?![0-9α-ωa-z])','gu');
 let s=text.trim().replace(/\s+/g,' '),out='',pos=0;
 const t=plain(s);
 for(const m of t.matchAll(re)){
 const prefix=m[2],number=nums[m[3]]||Number(m[3]),start=m.index+m[1].length;
 const prev=out+s.slice(pos,start);
 if(/^(pe|ρε|πε|p|ρ|π|πι)$/.test(prefix)&&number!==63)continue;
 if(/^(pe|ρε|πε)$/.test(prefix)&&(/(?:φ|ø)\s*\d/.test(t)||/ποιοτητα|πολυαιθυλεν|υλικο|ρητινη/.test(t)))continue;
 if(/^(σε|επι|x|χ|×)$/.test(prefix)){
 if(!/Φ\d+\s*$/u.test(prev))continue;
 out=prev.trimEnd()+' × Φ'+number;
 }else out=prev+'Φ'+number;
 pos=m.index+m[0].length;
 }
 return (out+s.slice(pos)).replace(/(Φ\d+)\s*(?:[xχ×]|επί|σε)\s*Φ?(\d+)/giu,'$1 × Φ$2').replace(/Φ\s+(\d)/g,'Φ$1');
}
// Project stock convention. Quantities only, no transactions or engineering approval.
function valves28(text,items){
 const map={50:40,63:50,75:65,90:80,110:100,125:100,140:125,160:150,180:150,200:200,225:200,250:250,280:250,315:300,355:350,400:400};
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/Ø/g,'Φ').replace(/ΝΤΙ\s*ΕΝ|ΔΝ|DΝ/g,'DN').replace(/(DN|Φ)\s*[-:]?\s*(?=\d)/g,'$1').replace(/\s+/g,' ').trim();
 const q=norm(stDiam_(text));
 const match=/ΑΝΤΙΣΤΟΙΧ|ΤΑΙΡΙΑΖ|ΤΙ DN|ΠΟΙ[ΑΟ] DN|ΤΙ ΒΑΝΑ|ΠΟΙΑ ΒΑΝΑ|ΤΙ ΣΩΛΗΝ|ΠΟΙ[ΑΟ] ΣΩΛΗΝ/.test(q);
 if(!/(^|[^Α-Ω])(ΒΑΝ[ΑΕΩ]|ΔΙΚΛ[ΕΙ]+Δ|DN\s*\d|ΠΕΤΑΛΟΥΔ)/.test(q)||/ΕΙΧΑ|ΙΣΤΟΡΙΚ|ΠΑΡΕΛΑΒ|ΣΧΕΔΙ|ΤΕΥΧ|ΠΡΟΔΙΑΓΡΑΦ|ΚΟΣΤ|ΤΙΜΗ|ΧΘΕΣ/.test(q))return null;
 const build=/ΦΤΙΑ|ΦΤΕΙΑ|ΚΑΤΑΣΚΕΥ|ΣΤΗΣ|ΣΤΗΣΩ|ΒΑΛΩ|ΒΑΛΟΥΜ|ΤΟΠΟΘΕΤ|ΜΟΝΤΑΡ|ΣΥΝΑΡΜΟ|ΒΓΑΖ|ΒΓΑΙΝ|ΣΕΤ|ΕΠΑΡΚ|ΦΤΑΝ|ΕΤΟΙΜ|ΛΕΙΠ|ΧΡΕΙΑΖ|ΜΠΟΡ|ΔΙΑΘΕΤΩ|ΜΕ ΤΑ ΥΛΙΚΑ/.test(q);
 if(!match&&!build)return null;
 if(/ΣΦΑΙΡ|ΜΑΧΑΙΡ|ΑΝΤΕΠΙΣΤΡΟΦ|ΣΥΣΤΟΛ|ΜΕΙΩΤ/.test(q))return ['Ο υπολογισμός καλύπτει βασικά σετ βάνας σε ευθεία γραμμή ίδιας Φ.'];
 const dims=tag=>[...new Set(Array.from(q.matchAll(new RegExp(tag+'(\\d+)','g')),m=>+m[1]))];
 const ds=dims('DN'),fs=dims('Φ');
 const sizes=Object.keys(map).map(Number).filter(f=>(!fs.length||fs.includes(f))&&(!ds.length||ds.includes(map[f])));
 if(!sizes.length||fs.some(f=>!sizes.includes(f))||ds.some(d=>!sizes.some(f=>map[f]===d)))return ['Δεν επιβεβαιώνεται η αντιστοιχία. Έλεγξε το Φ σωλήνα και το DN βάνας.'];
 const recipe='Ανά σετ σε ευθεία γραμμή υπολογίζω 1 βάνα, 2 λαιμούς και 2 μούφες της ίδιας Φ.';
 if(/(?:PN|SDR|BAR|ΑΤΜ|ATM|ΙΝΤΣ)|\d\s*["″]/.test(q))return ['Ο έλεγχος σετ γίνεται με Φ και DN. Δεν μπορώ να επιβεβαιώσω PN, SDR ή διαστάσεις σε ίντσες.'];
 const rest=q.replace(/(?:Φ|DN)\d+/g,'');
 const count=rest.match(/(\d+)\s*(?:ΒΑΝ|ΣΕΤ|ΔΙΚΛ)/);
 if(/\d/.test(count?rest.replace(count[0],''):rest)||count&&(+count[1]<1||+count[1]>10000))return ['Γράψε τη διάμετρο με Φ ή DN, π.χ. «Μπορώ να φτιάξω 2 βάνες Φ90;»'];
 if(!build&&match)return [...sizes.map(f=>'Φ'+f+' → DN'+map[f]),recipe];
 if(items===undefined)return true;
 if(!Array.isArray(items))throw Error('Δεν διαβάστηκαν τα υπόλοιπα.');
 const pool=new Map(),skip=[],butter=q.includes('ΠΕΤΑΛΟΥΔ'),gate=/ΣΥΡΤ|ΕΛΑΣΤΙΚ/.test(q);
 for(const i of items){
  if(i.qty===0)continue;
  const n=norm(part30_(i.name)||i.name);
  const k=/^(ΒΑΝΑ|ΒΑΝΕΣ|ΔΙΚΛ[ΕΙ]+Δ[ΑΕ]|ΠΕΤΑΛΟΥΔ)/.test(n)?'v':/^ΛΑΙΜ/.test(n)?'l':/^(ΗΛΕΚΤΡΟ\s*)?ΜΟΥΦ/.test(n)?'m':'';
  if(!k)continue;
  const clean=n.replace(/(?:PE|ΡΕ)\s*(?:80|100)(?:RC)?|(?:PN|SDR)\s*\d+(?:[.,]\d+)?|\d+\s*(?:ATM|ΑΤΜ|BAR)|GGG[- ]?\d+/g,' ');
  const dn=+(clean.match(/DN(\d+)/)||[])[1],phi=+(clean.match(/Φ(\d+)/)||[])[1];
  const plain=clean.replace(/(?:DN|Φ)\d+/g,'').trim();
  const bare=+(plain.match(/(?:^| )(\d+)$/)||[])[1];
  const size=k==='v'?dn:(phi||bare);
  if((k==='v'&&!Object.values(map).includes(size))||(k!=='v'&&!map[size])||!size||!Number.isInteger(i.qty)||i.qty<0||i.unit!=='τεμ.'||/ΣΥΣΤΟΛ|ΜΕΙΩ|ΑΝΤΕΠΙΣΤΡ|ΣΦΑΙΡ|ΚΟΧΛ|ΡΑΚΟΡ|ΣΠΕΙΡ|ΑΝΤΑΛΛΑΚΤ|ΧΑΛΥΒ|PVC|ΜΗΧΑΝΙΚ|ΧΥΤΟΣΙΔ.*ΜΟΥΦ/.test(n)||
     (clean.match(/\d+/g)||[]).length!==Number(!!dn)+Number(!!phi)+Number(!!bare&&!phi&&k!=='v')||
     (dn&&phi&&map[phi]!==dn)||(k==='v'&&((butter&&!n.includes('ΠΕΤΑΛΟΥΔ'))||(gate&&!/ΣΥΡΤ|ΕΛΑΣΤΙΚ/.test(n))))){skip.push(i.name);continue}
  const key=k+size;
  if(!pool.has(key))pool.set(key,[]);
  pool.get(key).push(i);
 }
 const get=key=>pool.get(key)||[];
 const qty=key=>get(key).reduce((a,b)=>a+b.qty,0);
 if(count&&+count[1]>1&&sizes.length>1)return ['Για συγκεκριμένη ποσότητα δώσε μία Φ σωλήνα, π.χ. «Μπορώ να φτιάξω 3 βάνες Φ110;»'];
 const target=count?+count[1]:1,ready=[],missing=[],notes=[],groups={};
 for(const f of sizes){
  const d=map[f],v=qty('v'+d),l=qty('l'+f),m=qty('m'+f);
  if(!fs.length&&!ds.length&&!v&&!l)continue;
  const tag='Φ'+f+' · DN'+d,cap=Math.min(l>>1,m>>1),sets=Math.min(v,cap);
  const lines=['v'+d,'l'+f,'m'+f].flatMap(get);
  const labels=lines.map(i=>norm(i.name)).join(' ');
  const pn=new Set(Array.from(labels.matchAll(/PN\s*(\d+)|(\d+)\s*(?:ATM|ΑΤΜ|BAR)/g),x=>x[1]||x[2]));
  if(sets&&(pn.size>1||['v'+d,'l'+f,'m'+f].some(key=>get(key).length>1))){
   notes.push(tag+' · Έλεγξε χωριστά τις παραλλαγές πριν τις συνδυάσεις. '+lines.map(i=>i.name+' ×'+i.qty).join(', '));continue;
  }
  if(sets){
   ready.push(tag+' → '+sets+' σετ'+(count&&sets>=target?' · επαρκούν':'')+' (απόθεμα '+v+' / '+l+' / '+m+')');
   const g=groups[d]||={v,sum:0,fs:[]};g.sum+=cap;g.fs.push('Φ'+f);
  }
  if(sets<target){
   const gaps=[['βάνα DN'+d,target-v],['λαιμός Φ'+f,2*target-l],['μούφα Φ'+f,2*target-m]].filter(x=>x[1]>0);
   missing.push(tag+' · Για '+target+' σετ λείπουν '+gaps.map(([name,n])=>name+' ×'+n).join(', '));
  }
 }
 let total=0;
 for(const [d,g] of Object.entries(groups)){
  total+=Math.min(g.sum,g.v);
  if(g.fs.length>1)notes.unshift('Κοινές DN'+d+' για '+g.fs.join(' ή ')+'. Έως '+Math.min(g.sum,g.v)+' σετ συνολικά σε αυτές τις διαμέτρους.');
 }
 if(skip.length)notes.push('Εκτός υπολογισμού · '+skip.slice(0,6).join(', ')+(skip.length>6?' και άλλα '+(skip.length-6):''));
 return [total===1?'Έως 1 βασικό σετ συνολικά.':total?'Έως '+total+' βασικά σετ συνολικά.':'Δεν προκύπτει πλήρες βασικό σετ από τις αναγνωρισμένες καταχωρίσεις.',
 ...notes,...(ready.length?['Ανά διάμετρο (βάνες / λαιμοί / μούφες)',...ready]:[]),...missing,recipe,
 'Έλεγχος ποσοτήτων μόνο. Μη καταχωρισμένα είδη μετράνε ως 0. Επιβεβαίωσε τύπο, PN, φλάντζες και ελεύθερη κίνηση δίσκου πριν την εγκατάσταση.'];
}
window.feValves28=valves28;
function waterQuery(text,items){
 text=text.replace(/ηλεκτρ[όο]\s*φ?μο[ύυ]φ/giu,'μούφ').replace(/ηλεκτρ[όο]\s*σ[έε]λλ?/giu,'σέλ');
 const kits=valves28(text,items);if(kits)return kits;
 const clean=s=>peTerms_(stDiam_(s)).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/(\d+)\s*°/g,'$1 ΜΟΙΡΕΣ ').replace(/ΣΕΛΛ/g,'ΣΕΛ').replace(/ΗΛΕΚΤΡΟ\s+/g,'ΗΛΕΚΤΡΟ').replace(/(\d)\s*(?:[ΧX×]|ΕΠΙ|ΣΕ)\s*Φ?(?=\d)/g,'$1 × Φ').replace(/[^Α-ΩA-Z0-9×]+/g,' ').trim();
 const query=clean(text),risk=/ΕΛΛΕΙΨ|ΕΛΕΙΨ|ΕΛΛΙΨ|ΛΗΨ|ΕΠΙΚΙΝΔ|ΛΕΙΠ|ΟΡΙ[ΑΟ]|ΤΕΛΕΙΩ|ΧΑΜΗΛ|ΠΑΡΑΓΓ|ΞΕΜΕΝ|ΕΞΑΝΤΛ|ΚΡΙΣΙΜ|ΛΙΓΟΣΤ|ΑΝΕΠΑΡΚ|ΜΗΔΕΝ/.test(query);
 const types=['ΗΛΕΚΤΡΟΓΩΝΙ','ΗΛΕΚΤΡΟΚΑΜΠΥΛ','ΗΛΕΚΤΡΟΤΑΠ','ΣΤΑΥΡ','ΛΑΙΜ','ΠΡΟΣΑΡΜΟΓ','ΒΑΛΒΙΔ','ΑΝΤΕΠΙΣΤΡΟΦ','ΗΛΕΚΤΡΟΜΟΥΦ','ΗΛΕΚΤΡΟΣΕΛ','ΗΛΕΚΤΡΟΣΥΣΤΟΛ','ΗΛΕΚΤΡΟΤΑΥ','ΜΟΥΦ','ΣΕΛ','ΣΥΣΤΟΛ','ΔΙΑΒΑΝ','ΒΑΝ','ΔΙΚΛΕΙΔ','ΣΩΛΗΝ','ΓΩΝΙ','ΤΑΥ','ΦΛΑΝΤΖ','ΖΙΜΠΟ','ΡΑΚΟΡ','ΤΑΠ','ΕΚΚΕΝΩΤ','ΑΕΡΕΞΑΓΩΓ','ΑΕΡΑΓΩΓ','ΣΥΝΔΕΣΜ','ΠΕΡΙΛΑΙΜ','ΚΟΛΑΡ','ΚΡΟΥΝ','ΒΙΔ','ΚΑΜΠΥΛ','ΜΑΣΤ','ΣΦΙΓΚΤΗΡ'];
 const keys=t=>types.filter(k=>t.split(' ').some(w=>w.startsWith(k)));
 const specs=t=>Array.from(t.matchAll(/(?:^| )(PE|ΡΕ|PN|DN|SDR) *(\d+)(?= |$)/g),m=>m[1].replace('ΡΕ','PE')+m[2]);
 const sizes=t=>Array.from(t.replace(/(?:^| )(?:PE|ΡΕ|PN|DN|SDR) *\d+|\d+ *(?:ATM|ΑΤΜ|BAR|ΜΟΙΡΕΣ)/g,' ').matchAll(/Φ?(\d+)/g),m=>Number(m[1]));
 const wanted=query.includes('ΛΑΙΜ')&&!query.includes('ΚΑΙ ')?['ΛΑΙΜ']:keys(query),dims=sizes(query),tags=specs(query);
 const filtered=items.filter(i=>{
 const t=clean(i.name),ks=[...keys(t),...keys(clean(part30_(i.name)||''))],ns=sizes(t);
 const angle=query.match(/(\d+)\s*ΜΟΙΡΕΣ/);
 if(angle&&t.match(/(\d+)\s*ΜΟΙΡΕΣ/)?.[1]!==angle[1])return false;
 if(query.includes('ΕΥΘΕΩΝ ΑΚΡΩΝ')&&!t.includes('ΕΥΘΕΩΝ ΑΚΡΩΝ'))return false;
 return (!wanted.length||wanted.some(k=>ks.includes(k)))&&(!dims.length||ns.some((_,j)=>dims.every((v,n)=>ns[j+n]===v)))&&tags.every(k=>specs(t).includes(k))
 });
 const hasFilter=wanted.length||dims.length||tags.length;
 const record=i=>i.name+' · '+fmt(i.qty)+' '+i.unit;
 const noMatch='Δεν βρήκα αυτό το υλικό. Δοκίμασε την ονομασία του καταλόγου ή τη διάμετρο.';
 if(!items.length)return ['Δεν υπάρχουν ακόμη καταχωρισμένα υλικά.'];
 if(!risk){
 const matches=hasFilter?filtered:items.filter(i=>query&&(' '+query+' ').includes(' '+clean(i.name)+' '));
 if(!matches.length)return [noMatch];
 return [...(matches.length>1?['Βρέθηκαν '+matches.length+' διαφορετικά είδη']:[]),...matches.map(record)]
 }
 if(!filtered.length)return [noMatch];
 const groups=[[],[],[],[]],unset=[];
 for(const i of filtered){
 const delta=Math.round((i.min-i.qty)*1000)/1000;
 if(!i.min&&i.qty>0){unset.push(i);continue}
 const group=i.qty===0?0:delta>0?1:delta===0?2:i.qty<=Math.round(i.min*1200)/1000?3:-1;
 if(group>=0)groups[group].push(record(i)+(i.min?' · όριο '+fmt(i.min)+(delta>0?' · λείπουν '+fmt(delta)+' '+i.unit:''):' · χωρίς όριο'))
 }
 const answer=[];
 groups.forEach((g,j)=>{if(g.length)answer.push(['Εξαντλήθηκαν','Κάτω από το όριο','Στο όριο','Πλησιάζουν το όριο'][j]+' ('+g.length+')',...g)});
 if(!answer.length)answer.push(unset.length===filtered.length?'Δεν υπάρχουν καθορισμένα όρια.':'Κανένα υλικό με όριο δεν είναι κοντά σε έλλειψη.');
 if(unset.length)answer.push('Χωρίς όριο ('+unset.length+') · Κίνηση → Όριο',...unset.map(record));
 return answer
}
window.feStockRead25=waterQuery;
function hideAnswer(){
 if(window.speechSynthesis?.speaking)window.speechSynthesis.cancel();
 q('sAnswer').hidden=true;q('sAnswerText').replaceChildren()
}
function readAnswer(){
 if(!window.speechSynthesis)return status('Δεν υποστηρίζεται εκφώνηση σε αυτή τη συσκευή.',true);
 const a=Array.from(q('sAnswerText').querySelectorAll('div'),e=>e.textContent).join('\n').split('\n').filter(Boolean),s=new SpeechSynthesisUtterance((a.slice(0,7).join('. ')+(a.length>7?'. Η συνέχεια εμφανίζεται στην οθόνη.':'')).replace(/Φ(?=\d)/g,'φι ').replace(/τεμ\./g,'τεμάχια').replace(/ × /g,' επί ').replace(/\bm\b/g,'μέτρα'));
 s.lang='el-GR';speechSynthesis.cancel();speechSynthesis.speak(s)
}
async function answerStock(){
 const query=q('sQuestion').value.trim(),atMode=mode;
 if(!query||atMode!==test())throw Error('Γράψε την ερώτηση ή άνοιξε ξανά την Αποθήκη.');
 hideAnswer();status('Έλεγχος υπολοίπων…');
 const latest=(await request('stock-get-v1')).stock;
 if(atMode!==test())throw Error('Η λειτουργία άλλαξε. Άνοιξε ξανά την Αποθήκη.');
 if(!dirty()&&!uncertainSave){state=latest;list();reset(items().length?'Κατανάλωση':'Απογραφή')}
 const box=q('sAnswerText');box.append(make('small',query));
 for(const line of waterQuery(query,latest.items))box.append(make('div',line));
 q('sTime').textContent=(mode==='1'?'ΔΟΚΙΜΗ · ':'')+'Έλεγχος '+new Date().toLocaleTimeString('el-GR')+(dirty()?' · Υπάρχει πρόχειρη κίνηση, τα υπόλοιπα της φόρμας μπορεί να διαφέρουν.':'');
 q('sAnswer').hidden=false;status('');q('sAnswer').scrollIntoView({block:'nearest'});
 if(q('sSpeak').checked)readAnswer()
}
q('sQuestion').oninput=hideAnswer;
q('sQuestion').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();q('sAsk').click()}};
q('sAsk').onclick=()=>run('Αναζήτηση…',answerStock);
q('sRisk').onclick=()=>{q('sQuestion').value='Πού έχω επικίνδυνες ελλείψεις;';q('sAsk').click()};
q('sRead').onclick=readAnswer;q('sClose').onclick=hideAnswer;

window.FEStock={busy:()=>busy()&&waiting?.action!=='stock-get-v1',show:visible=>{
 if(!visible&&waiting?.action==='stock-get-v1'){
  const old=waiting;waiting=null;clearTimeout(old.timeout);old.reject(Error('Η ανάγνωση σταμάτησε.'));
  frame.src='about:blank'
 }
 root.hidden=!visible;if(!visible){hideAnswer();if(!unloaded&&!conflict)persist();return}q('sQuestion').value='';
 if(mode!==test()){mode=test();state=null;storeKey=cacheName();unloaded=true;baseline=null;conflict=false;uncertainSave=null;reset();q('sSearch').value='';low=false;q('sLow').classList.remove('on');q('sLow').setAttribute('aria-pressed','false')}
 q('sMode').textContent=mode==='1'?'ΔΟΚΙΜΗ':'';
 open(0);refresh()
}};
new MutationObserver(()=>{if(!root.hidden&&mode!==test()){q('sSave').disabled=true;status('Η λειτουργία άλλαξε. Επίλεξε Πεδίο και άνοιξε ξανά την Αποθήκη.',true)}}).observe(q('demoMode'),{attributes:true,attributeFilter:['aria-pressed']});
})();

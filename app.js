//<<LOGIC
const PASS_HASH = "41ab20c1fbd87265adffaa7e2e72e49541ea95c43aff49724a40dacdd32dc6a4"; // ضع بصمة SHA-256 هنا (اتركها فارغة لإنشاء كلمة سر عند أول فتح)
const LINK="https://to.talabat.com/a/95u772b";
const AD={'٠':0,'١':1,'٢':2,'٣':3,'٤':4,'٥':5,'٦':6,'٧':7,'٨':8,'٩':9,'۰':0,'۱':1,'۲':2,'۳':3,'۴':4,'۵':5,'۶':6,'۷':7,'۸':8,'۹':9};
const dig=s=>String(s==null?'':s).replace(/[٠-٩۰-۹]/g,c=>AD[c]);
const norm=s=>String(s||'').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase();
const GOV=[1,2,3,4,11,12,13,14,15,16,17,18,19,21,22,23,24,25,26,27,28,29,31,32,33,34,35,88];
const CAI='القاهرة',MAD='المعادي',ALX='الإسكندرية';
const ZONES=[
 {k:['مصر الجديدة','مدينة نصر','عين شمس'],hq:'مدينة نصر',sup:'بلال',t:CAI},
 {k:['المهندسين','شبرا مصر'],hq:'المهندسين',sup:'عبدالله طارق',t:CAI},
 {k:['الهرم','التحرير'],hq:'الهرم',sup:'عبدالله طارق',t:CAI},
 {k:['التجمع'],hq:'التجمع',sup:'محمد سامي',t:CAI},
 {k:['الشيخ زايد','زايد','أكتوبر','بالم هيلز'],hq:'أكتوبر',sup:'عبدالرحمن سامي',t:CAI},
 {k:['المعادي','حلوان'],hq:'المعادي',sup:'عمر شعبان',t:MAD}];
function matchZone(txt){
 const n=norm(txt);
 if(!n)return{sup:'عبدالله طارق',hq:'',t:CAI,op:'',warn:'الزون فارغ: تم اعتماد المشرف الافتراضي (عبدالله طارق) وقالب القاهرة.'};
 if(n.includes('اسكندريه')||n.includes('alexandria')||n.includes('اسكندريا'))return{sup:'سيف',hq:'',t:ALX,op:''};
 for(const z of ZONES)for(const k of z.k){if(n.includes(norm(k))){
   return{sup:z.sup,hq:z.hq,t:z.t,op:z.t===MAD?(n.includes('حلوان')?'حلوان':'المعادي'):''};}}
 return{sup:'عبدالله طارق',hq:'',t:CAI,op:'',warn:'الزون «'+txt.trim()+'» غير مدرج: تم اعتماد المشرف الافتراضي (عبدالله طارق) وقالب القاهرة، والمقر فارغ.'};
}
function pad(n,l){return String(n).padStart(l,'0')}
function parseDate(s){
 s=dig(s);const m=String(s||'').match(/(\d{1,4})\D+(\d{1,2})\D+(\d{1,4})/);if(!m)return null;
 let d,mo,y;if(m[1].length===4){y=+m[1];mo=+m[2];d=+m[3]}else{d=+m[1];mo=+m[2];y=+m[3];if(m[3].length===2)y+=2000}
 const dt=new Date(y,mo-1,d);if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;
 return{str:pad(d,2)+'/'+pad(mo,2)+'/'+y,dt};
}
function nidParts(n){
 n=dig(n).replace(/\D/g,'');if(!/^[23]\d{13}$/.test(n))return null;
 const y=(n[0]==='2'?1900:2000)+ +n.slice(1,3),mo=+n.slice(3,5),d=+n.slice(5,7),g=+n.slice(7,9);
 const dt=new Date(y,mo-1,d);if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d||dt>new Date())return null;
 if(!GOV.includes(g))return null;return{nid:n,dob:pad(d,2)+'/'+pad(mo,2)+'/'+y};
}
function resolveNid(r1,r2){
 const a=dig(r1).replace(/\D/g,'')||null,b=dig(r2).replace(/\D/g,'')||null,w=[];
 const va=a&&nidParts(a),vb=b&&nidParts(b);
 if(a&&b){
  if(a===b){if(va)return{p:va,w};w.push({c:'e',t:'الرقم القومي المقروء غير صحيح التركيب. ارفع صورة أوضح للوجه الأمامي.'});return{p:null,w}}
  w.push({c:'e',t:'قراءتا الرقم القومي مختلفتان، لذلك تُرك الحقل فارغًا. ارفع صورة أوضح للوجه الأمامي.'});return{p:null,w};}
 if(a||b){const v=va||vb;
  if(v){w.push({c:'w',t:'الرقم القومي قُرئ مرة واحدة فقط، راجعه بعينك قبل الإرسال.'});return{p:v,w}}
  w.push({c:'e',t:'الرقم القومي المقروء غير صحيح التركيب، تُرك فارغًا. ارفع صورة أوضح.'});return{p:null,w};}
 w.push({c:'e',t:'تعذرت قراءة الرقم القومي. ارفع صورة أوضح للوجه الأمامي.'});return{p:null,w};
}
function titleCase(s){return String(s||'').replace(/\s+/g,' ').trim().split(' ').map(w=>w?w[0].toUpperCase()+w.slice(1).toLowerCase():w).join(' ')}
const L=(l,v)=>v?l+' '+v:l;
function build(d,z,zt,re){
 const lic=!!d.hasLic,veh=lic?'مكنة':'عجلة',T=[],TY=re?'إعادة تعيين':'جديد';
 const A=(t,l,n)=>T.push({t,lic:!!l,nl:!!n});
 if(z.t===CAI){
  A('فورم المحاضرات');A('');A(L('اسم المشرف :',z.sup));A('');A(L('الاسم الأول :',d.nameAr));A('');A(L('عنوان الطيار :',d.address));A('');
  A(L('الرقم القومي :',d.nid));A(L('تاريخ الميلاد :',d.dob));A('');A(L('تاريخ انتهاء البطاقة :',d.cardExp));A('');
  A('رقم التليفون :');A(L('نوع المركبة :',veh));A('');
  A(L('نمره المركبه :',d.plate),1);A('',1);A(L('تاريخ انتهاء الرخصه :',d.licExp),1);A('',1);
  A(L('مقر حضور :',z.hq));A('');A(L('الزون :',zt));A('');A('نوع التعيين : '+TY);A('',0,1);A('كود الترشيح : '+LINK,0,1);
 }else if(z.t===MAD){
  A('اسم المكتب: أباتشى');A('اسم المشرف: عمر شعبان');A(L('نوع التعيين:',TY));A('اسم مقر طلبات الذي سيتم حضور المحاضرة من خلال: مقر المعادي');A('');
  A('البيانات الشخصية:');A(L('• الاسم رباعي:',d.nameAr));A('• رقم التليفون :');A(L('• الرقم  القومي:',d.nid));
  A('بيانات المركبة:');A(L('• نوع المركبة:',veh));A(L('• نمرة المركبه :',d.plate),1);A(L('• تاريخ انتهاء الرخصه :',d.licExp),1);A(L('• نقطة الفتح:',z.op));A('');
  A('البيانات الإضافية:');A(L('• تاريخ انتهاء البطاقة:',d.cardExp));A(L('• تاريخ عيد الميلاد:',d.dob));A(L('• العنوان كامل في البطاقه :',d.address));A('• لينك الترشيح : '+LINK,0,1);
 }else{
  A('اسم المكتب: Apache');A('');A('اسم المشرف: سيف');A('');A('نوع التعيين: '+TY);A('');A('محاضرة يوم:');A('');
  A(L('الاسم رباعي:',titleCase(d.nameEn)));A('');A('رقم التليفون:');A('');A(L('رقم القومي :',d.nid));A('');A(L('نوع المركبة :',veh));A('');
  A(L('المنطقة :',zt));A('');A('نقطه الفتح :');A('');A(L('تاريخ انتهاء البطاقة:',d.cardExp));A('');A(L('تاريخ الميلاد :',d.dob));A('');
  A(L('تاريخ انتهاء الرخصة:',d.licExp),1);A('',1);A(L('رقم اللوحه :',d.plate),1);A('',1);A(L('العنوان:',d.address));
 }
 return T.filter(x=>(lic||!x.lic)&&(!re||!x.nl)).map(x=>x.t).join('\n');
}
function patch(text,z,zt){
 const rep=(re,line)=>{text=text.replace(re,()=>line)};
 if(z.t===CAI){rep(/^اسم المشرف :.*$/m,L('اسم المشرف :',z.sup));rep(/^مقر حضور :.*$/m,L('مقر حضور :',z.hq));rep(/^الزون :.*$/m,L('الزون :',zt))}
 else if(z.t===MAD)rep(/^• نقطة الفتح:.*$/m,L('• نقطة الفتح:',z.op));
 else rep(/^المنطقة :.*$/m,L('المنطقة :',zt));
 return text;
}
//LOGIC>>

const $=id=>document.getElementById(id);
const SLOTS=[{n:'الوجه الأمامي',k:'f'},{n:'الوجه الخلفي',k:'b'},{n:'رخصة الموتوسيكل - أمامي (اختياري)',k:'l'},{n:'رخصة الموتوسيكل - خلفي (اختياري)',k:'l2'},{n:'الصورة الشخصية للطيار (للفورم)',k:'p'}];
const imgs=[null,null,null,null,null];let RE=false;let D=null,curT=null,xw=[],busy=false,ctl=null;

// ---- مزوّد الذكاء الاصطناعي والتنزيل (يعمل داخل Claude وخارجه) ----
const AI_ENDPOINT = ""; // رابط Cloudflare Worker الخاص بك (انظر worker.js). فارغ = الاستخراج يعمل داخل Claude فقط.
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
async function getSampler(){
 if(window.claude){try{const s=await claude.use('sample');if(s)return s}catch(e){}}
 if(!AI_ENDPOINT)return null;
 return async(prompt,o)=>{o=o||{};const images=await Promise.all((o.images||[]).map(b64));
  const r=await fetch(AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,images}),signal:o.signal});
  if(r.status===429){const e=new Error('rate');e.code='rate_limited';throw e}
  if(!r.ok)throw new Error('http '+r.status);
  const j=await r.json();return{text:j.text||''}}}
async function saveFile(name,blob){
 if(window.claude){try{const d=await claude.use('downloads');if(d){await d.save({filename:name,data:blob});return true}}catch(e){if(e&&e.code==='declined')return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return true}

// ---- كلمة السر ----
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const pn=s=>norm(s).replace(/[^\u0621-\u064Aa-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
let H=PASS_HASH;
try{if(!H)H=localStorage.getItem('lf_h')||''}catch(e){}
if(!H)$('lockT').textContent='أول فتح: اختر كلمة سر جديدة (تُحفظ كبصمة فقط)';
$('pwGo').onclick=async()=>{
 const v=$('pw').value;if(!v)return;const h=await sha(pn(v)),m=$('lockM');
 if(!H){H=h;try{localStorage.setItem('lf_h',h)}catch(e){}
   m.className='msg ok';m.textContent='تم. بصمة كلمة السر (لتثبيتها في الكود): '+h;
   setTimeout(open_,2500);return}
 if(h===H)open_();else{m.className='msg e';m.textContent='كلمة السر غير صحيحة'}
};
$('pw').addEventListener('keydown',e=>{if(e.key==='Enter')$('pwGo').click()});
function open_(){$('lock').classList.add('hide');$('app').classList.remove('hide')}

// ---- الصور ----
function shrink(file){return new Promise((ok,no)=>{
 const u=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const s=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');
  c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(),'image/jpeg',.9)};
 im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('bad'))};im.src=u})}
async function setImg(i,file){
 if(!file||!file.type.startsWith('image/'))return;
 try{const b=await shrink(file);if(imgs[i])URL.revokeObjectURL(imgs[i].url);imgs[i]={blob:b,url:URL.createObjectURL(b)}}
 catch(e){status('تعذر فتح الصورة. جرّب صيغة JPG أو PNG.','e')}
 drawSlots();
}
async function dist(files){
 files=[...files].filter(f=>f.type.startsWith('image/'));
 for(const f of files){const i=imgs.findIndex(x=>!x);if(i<0){status('الخانات ممتلئة. احذف صورة أو استبدلها.','w');break}await setImg(i,f)}
}
function pick(i,cam){const f=document.createElement('input');f.type='file';f.accept='image/*';if(cam)f.capture='environment';
 f.onchange=()=>setImg(i,f.files[0]);f.click()}
function drawSlots(){
 const box=$('slots');box.textContent='';
 SLOTS.forEach((s,i)=>{
  const d=document.createElement('div');d.className='slot';const b=document.createElement('b');b.textContent=s.n;d.append(b);
  if(imgs[i]){const im=document.createElement('img');im.src=imgs[i].url;im.alt=s.n;d.append(im)}
  const r=document.createElement('div');r.className='row';
  const mk=(t,fn)=>{const x=document.createElement('button');x.textContent=t;x.onclick=fn;r.append(x)};
  if(imgs[i]){mk('استبدال',()=>pick(i,false));mk('حذف',()=>{URL.revokeObjectURL(imgs[i].url);imgs[i]=null;drawSlots()})}
  else{mk('📷 تصوير',()=>pick(i,true));mk('المعرض',()=>pick(i,false))}
  d.append(r);
  d.ondragover=e=>{e.preventDefault();e.stopPropagation();d.classList.add('on')};d.ondragleave=()=>d.classList.remove('on');
  d.ondrop=e=>{e.preventDefault();e.stopPropagation();d.classList.remove('on');if(e.dataTransfer.files[0])setImg(i,e.dataTransfer.files[0])};
  box.append(d)});
 $('go').disabled=busy||!(imgs[0]&&imgs[1]);
 if(typeof updatePhotos==='function'&&window.GFREADY)updatePhotos();
}
const drop=$('drop');
drop.onclick=()=>$('multi').click();$('multi').onchange=e=>{dist(e.target.files);e.target.value=''};
drop.ondragover=e=>{e.preventDefault();drop.classList.add('on')};drop.ondragleave=()=>drop.classList.remove('on');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('on');dist(e.dataTransfer.files)};
document.addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])];if(f.length)dist(f)});

// ---- الاستخراج ----
function status(t,c){const s=$('status');if(!t){s.classList.add('hide');return}s.className='msg '+(c||'i');s.textContent=t}
const P1=`أنت تقرأ صور وثائق مصرية. الصور بالترتيب: الصورة 1 = الوجه الأمامي للبطاقة الشخصية، الصورة 2 = الوجه الخلفي، والصورتان التاليتان (إن وُجدتا) = وجها رخصة موتوسيكل (أمامي ثم خلفي).
أرجع JSON فقط بلا أي شرح أو علامات، بهذه المفاتيح:
{"nameAr":"الاسم الكامل كما هو مطبوع بالعربي","nameEn":"نفس الاسم بالإنجليزي بالتهجئة المصرية المعتادة","address":"العنوان كاملًا في سطر واحد","nid":"الرقم القومي 14 رقمًا","printedBirth":"تاريخ ميلاد مطبوع على البطاقة إن وُجد وإلا null","cardExp":"تاريخ انتهاء البطاقة من الوجه الخلفي dd/mm/yyyy","plate":"رقم اللوحة من الرخصة","licenseNo":"رقم الرخصة","licExp":"تاريخ انتهاء الرخصة dd/mm/yyyy","unreadable":[]}
القواعد: لا تخمّن أي حرف أو رقم غير واضح، واكتب null بدلًا من التخمين. حوّل الأرقام العربية الهندية إلى 0-9 بنفس الترتيب. التواريخ يوم/شهر/سنة. إن لم توجد صورة رخصة فاجعل plate وlicenseNo وlicExp قيمتها null. إن تعذرت قراءة صورة بالكامل أضف اسمها إلى unreadable من: front, back, license.`;
const P2=`الصورة هي الوجه الأمامي لبطاقة شخصية مصرية. اقرأ الرقم القومي (14 رقمًا) رقمًا رقمًا من اليسار لليمين مع تحويل الأرقام الهندية إلى 0-9. لا تخمّن أي رقم غير واضح. أرجع JSON فقط: {"nid":"14 رقمًا أو null"}`;
const jparse=t=>{const m=String(t).match(/\{[\s\S]*\}/);if(!m)throw new Error('format');return JSON.parse(m[0])};
const nv=v=>(v==null||String(v).trim()===''||String(v).toLowerCase()==='null')?'':String(v).trim();

$('go').onclick=async()=>{
 const s=await getSampler();
 if(!s){status('الاستخراج خارج Claude يحتاج ضبط AI_ENDPOINT في app.js (انظر worker.js).','e');return}
 busy=true;ctl=new AbortController();$('go').disabled=true;$('stop').classList.remove('hide');$('res').classList.add('hide');
 try{
  status('جارٍ قراءة الوثائق…');
  const list=imgs.slice(0,4).filter(Boolean).map(x=>x.blob);
  const r1=jparse((await s(P1,{images:list,signal:ctl.signal,cache:false,modelTier:'complex'})).text);
  status('جارٍ التحقق من الرقم القومي…');
  let r2={};try{r2=jparse((await s(P2,{images:[imgs[0].blob],signal:ctl.signal,cache:false,modelTier:'complex'})).text)}catch(e){if(e&&e.name==='AbortError')throw e}
  build_(r1,r2);status('');
 }catch(e){
  if(ctl.signal.aborted||(e&&e.name==='AbortError'))status('تم الإيقاف.','w');
  else if(e&&e.code==='not_granted')status('لم تتم الموافقة على استخدام الذكاء الاصطناعي.','e');
  else if(e&&e.code==='rate_limited')status('عدد الطلبات كثير، انتظر قليلًا ثم أعد المحاولة.','w');
  else status('تعذرت القراءة. ارفع صورًا أوضح وأعد المحاولة.','e');
 }
 busy=false;$('stop').classList.add('hide');drawSlots();
};
$('stop').onclick=()=>ctl&&ctl.abort();

function build_(r1,r2){
 xw=[];const un=r1.unreadable||[],hasLic=!!(imgs[2]||imgs[3]);
 const names={front:'الوجه الأمامي',back:'الوجه الخلفي',license:'الرخصة'};
 un.forEach(u=>xw.push({c:'e',t:'تعذرت قراءة '+(names[u]||u)+'. ارفع صورة أوضح.'}));
 const rn=resolveNid(r1.nid,r2.nid);xw.push(...rn.w);
 const cardExp=parseDate(r1.cardExp),licExp=hasLic?parseDate(r1.licExp):null;
 let plate=dig(nv(r1.plate))||dig(nv(r1.licenseNo));
 D={licenseNo:hasLic?dig(nv(r1.licenseNo)):'',nameAr:nv(r1.nameAr),nameEn:nv(r1.nameEn),address:dig(nv(r1.address)),nid:rn.p?rn.p.nid:'',dob:rn.p?rn.p.dob:'',
  cardExp:cardExp?cardExp.str:'',plate:hasLic?plate:'',licExp:licExp?licExp.str:'',hasLic};
 const pb=nv(r1.printedBirth)&&parseDate(r1.printedBirth);
 if(pb&&rn.p&&pb.str!==rn.p.dob)xw.push({c:'w',t:'تاريخ الميلاد المطبوع ('+pb.str+') يختلف عن المستخرج من الرقم القومي ('+rn.p.dob+').'});
 const now=new Date();now.setHours(0,0,0,0);
 if(cardExp&&cardExp.dt<now)xw.push({c:'e',t:'البطاقة منتهية الصلاحية ('+cardExp.str+').'});
 if(licExp&&licExp.dt<now)xw.push({c:'e',t:'رخصة الموتوسيكل منتهية ('+licExp.str+').'});
 if(nv(r1.cardExp)&&!cardExp)xw.push({c:'w',t:'تاريخ انتهاء البطاقة غير واضح، تُرك فارغًا.'});
 if(!D.nameAr)xw.push({c:'w',t:'الاسم غير واضح، تُرك فارغًا.'});
 if(!D.address)xw.push({c:'w',t:'العنوان غير واضح، تُرك فارغًا.'});
 if(!D.cardExp)xw.push({c:'w',t:'تاريخ انتهاء البطاقة فارغ.'});
 if(hasLic&&!D.plate)xw.push({c:'w',t:'رقم اللوحة/الرخصة غير ظاهر، تُرك فارغًا.'});
 if(hasLic&&!D.licExp)xw.push({c:'w',t:'تاريخ انتهاء الرخصة فارغ.'});
 xw.push({c:'i',t:'رقم التليفون ونقطة الفتح (حيث لا تُملأ تلقائيًا) تُركت فارغة.'});
 const z=matchZone($('zone').value);curT=z.t;$('out').value=build(D,z,$('zone').value.trim(),RE);
 $('res').classList.remove('hide');showNotes(z,'');fillGF(z);fillGL(z);$('res').scrollIntoView({behavior:'smooth'});
}
function showNotes(z,extra){
 const n=$('notes');n.textContent='';
 const all=[...xw];if(z&&z.warn)all.push({c:'w',t:z.warn});
 if(z&&z.t===ALX)all.push({c:'w',t:'الاسم الإنجليزي مكتوب تلقائيًا، راجع إملاءه.'});
 if(extra)all.push({c:'i',t:extra});
 if(!all.length)all.push({c:'ok',t:'لا توجد ملاحظات.'});
 all.forEach(x=>{const d=document.createElement('div');d.className='msg '+x.c;d.textContent=x.t;n.append(d)});
}
// تغيير الزون بعد الاستخراج
$('zone').addEventListener('input',()=>{
 if(!D)return;const z=matchZone($('zone').value),zt=$('zone').value.trim();syncGF(z);syncGL(z);
 if(z.t!==curT){curT=z.t;$('out').value=build(D,z,zt,RE);showNotes(z,'تغيّر القالب فأُعيد بناء النص من البيانات المستخرجة (التعديلات اليدوية لم تُحفظ).')}
 else{$('out').value=patch($('out').value,z,zt);showNotes(z,'')}
});
// خيارات الزون
(()=>{const dl=$('zl');['مصر الجديدة','مدينة نصر','عين شمس','المهندسين','شبرا مصر','الهرم','التحرير','التجمع الشمالي','التجمع الجنوبي','الشيخ زايد','أكتوبر','بالم هيلز','المعادي','حلوان','الإسكندرية'].forEach(v=>{const o=document.createElement('option');o.value=v;dl.append(o)})})();
// نسخ
$('copy').onclick=async()=>{
 const t=$('out').value,b=$('copy');let ok=false;
 try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{$('out').select();ok=document.execCommand('copy')}catch(e2){}}
 b.textContent=ok?'تم النسخ ✓':'حدد النص وانسخه يدويًا';if(!ok)$('out').select();
 setTimeout(()=>b.textContent='نسخ الفورم',2000);
};
// مسح
function wipe(){
 if(ctl)ctl.abort();imgs.forEach((x,i)=>{if(x)URL.revokeObjectURL(x.url);imgs[i]=null});
 D=null;curT=null;xw=[];resetGF();resetGL();$('zone').value='';$('out').value='';$('res').classList.add('hide');status('');drawSlots();window.scrollTo(0,0);
}
$('clear').onclick=wipe;$('clear2').onclick=wipe;
//<<GL
const FORM2='https://docs.google.com/forms/d/e/1FAIpQLSd9Ssj6nzLz28V_qdkgH-LcPs7OJczxx9gNVPgy9xWtBrEjkQ/viewform';
const ZN=["التجمعات", "العبور", "مدينة نصر", "عين شمس", "مصر الجديدة", "المعادى", "المقطم", "شبرا", "الهرم", "التحرير", "المهندسين", "بالم", "الشيخ زايد", "اكتوبر", "الواحات", "حلوان", "اسكندرية", "حدايق القبه", "حدايق الاهرام", "مدينتى", "الشروق", "الرحاب", "جولدن اسكوير", "القرية الذكية"],AIN=["مريم محمود", "كريم", "رحاب", "روان", "شروق", "مشرفين المكتب", "احمد حسن", "احمد اميز", "دعاء", "وعد", "عبدالحميد", "هشام هيثم", "محمود مصطفي", "مهند", "ملك اسكندريه", "مصطفي احمد", "عمر جمال", "حفصه"],BON=["4000", "بدون", "5000"],HRS=["6", "7", "8", "9", "10", "11", "12"],MGR=["مكتب خالد هلال", "مكتب حسنى", "مكتب ابراهيم", "مكتب حسن شعبان", "فهد (اسكندرية)", "مكتب طه البطل", "كريم امام مقر اكتوبر", "زياد وليد", "خالد هاني مدينه نصر", "مكتب رجب", "محمد رضا تجمع", "مكتب اسامه عسكر", "مكتب بهجت", "مكتب احمد العالمي", "مكتب عشري", "نصار المعادي", "مكتب تايسون"],SUP=["حسني طه ( مكتب )", "سيف اسكندرية", "كريم امام (بالم)", "خالد هاني ( مصر الجديدة ج)", "عمر شعبان ( موتوسيكلات)", "زياد اسكندرية", "ابراهيم مصطفي ( مكتب)", "رضا جمال ( بالم هيلز)", "فهد ( اسكندرية ق)", "مكتب (حسن شعبان)", "محمود عشري (زايد)", "حسين (زايد)", "احمد عبدالفتاح(زايد)", "عبدالله شعبان (الشيخ زايد)", "شعبان الهرم", "حسام حته اكتوبر", "سامح شبل المهندسين", "عماد التحرير", "احمد عادل حلوان", "عمر اشرف المعادي", "عبدالرحمن المنوفي التجمع", "محمد طارق شبرا", "محمود الهرم", "يوسف مصر الجديده", "خالد هاني مشرف عين شمس", "كريم مرجان", "مكتب طه البطل", "مكتب خالد هلال", "مكتب حسن شعبان", "مكتب عشري", "مكتب احمد العالمي", "مكتب بهجت", "مهاب مشرف مدينه نصر", "مكتب رجب", "مكتب اسامه", "مكتب تايسون", "عبدالرحمن منتصر"];
const GLF=[
 {k:'date',e:'27016418',l:'تاريخ المحضرة',t:'date'},{k:'name',e:'1506067816',l:'اسم المندوب'},{k:'nid',e:'922456920',l:'رقم البطاقة'},
 {k:'phone',e:'370073738',l:'رقم التليفون',t:'tel'},{k:'zone',e:'1522582597',l:'الزون',o:ZN},{k:'ain',e:'556085332',l:'اسم العين',o:AIN},
 {k:'bonus',e:'1365563112',l:'بونص',o:BON},{k:'hours',e:'1929987285',l:'عدد الساعات المتفق عليها',o:HRS},
 {k:'mgr',e:'1364068549',l:'مدير التشغيل',o:MGR},{k:'sup',e:'1732492293',l:'المشرف',o:SUP},{k:'notes',e:'2010819927',l:'ملاحظات'}];
const GLREQ=['date','name','nid','phone','zone','ain','bonus','hours','mgr','sup'];
function tomorrowCairo(now){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now||new Date());
 const g=t=>+p.find(x=>x.type===t).value;const d=new Date(Date.UTC(g('year'),g('month')-1,g('day')+1));
 return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1,2)+'-'+pad(d.getUTCDate(),2)}
const bonusFor=(hasLic,re)=>(hasLic&&!re)?'4000':'بدون';
function pickZone(t){let n=norm(t);if(!n)return'';if(n.includes('alexandria'))n='اسكندريه';
 const O=ZN.map(o=>[o,norm(o)]);
 for(const q of [n,n.replace(/الشمالي|الجنوبي|زون/g,'').replace(/\s+/g,' ').trim()]){if(!q)continue;
  const a=O.filter(x=>q.includes(x[1])).sort((p,r)=>r[1].length-p[1].length);if(a.length)return a[0][0];
  const b=O.filter(x=>x[1].includes(q));if(b.length===1)return b[0][0]}
 return''}
function pickSup(z){const n=norm(z.sup);if(!n)return'';const a=SUP.filter(o=>norm(o).includes(n));return a.length===1?a[0]:''}
function glUrl(v){const p=['usp=pp_url','hl=ar'];
 GLF.forEach(f=>{const x=String(v[f.k]||'').trim();if(!x)return;
  if(f.k==='date'){const m=x.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(m)p.push('entry.'+f.e+'_year='+ +m[1],'entry.'+f.e+'_month='+ +m[2],'entry.'+f.e+'_day='+ +m[3])}
  else p.push('entry.'+f.e+'='+encodeURIComponent(x))});
 return FORM2+'?'+p.join('&')}
//GL>>
const dirtyL={};
(()=>{const box=$('glF');GLF.forEach(f=>{
 const w=document.createElement('div'),lb=document.createElement('label');lb.textContent=f.l+(GLREQ.includes(f.k)?' *':'');lb.htmlFor='l_'+f.k;
 let el;if(f.o){el=document.createElement('select');[''].concat(f.o).forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v||'— اختر —';el.append(o)})}
 else{el=document.createElement('input');el.type=f.t||'text'}
 el.id='l_'+f.k;el.addEventListener('input',()=>{dirtyL[f.k]=1;glCheck()});w.append(lb,el);box.append(w)})})();
const lv=()=>{const v={};GLF.forEach(f=>v[f.k]=$('l_'+f.k).value);return v};
const setL=(k,x)=>{const e=$('l_'+k);e.value=x||'';if(e.value!==(x||''))e.value=''};
let glOpened=false,glArmed=false;
function fillGL(z){
 Object.keys(dirtyL).forEach(k=>delete dirtyL[k]);glOpened=false;glArmed=false;$('glGo').textContent='تعبئة وإرسال فورم المحاضرات';
 setL('date',tomorrowCairo());setL('name',D.nameAr);setL('nid',D.nid);setL('phone','');setL('zone',pickZone($('zone').value));
 setL('ain','');setL('bonus',bonusFor(D.hasLic,RE));setL('hours','');setL('mgr','');setL('sup',pickSup(z));setL('notes','');
 $('gl').classList.remove('hide');window.GLREADY=1;glCheck();
}
function syncGL(z){if(!window.GLREADY)return;if(!dirtyL.zone)setL('zone',pickZone($('zone').value));if(!dirtyL.sup)setL('sup',pickSup(z))}
function resetGL(){window.GLREADY=0;glOpened=false;glArmed=false;$('gl').classList.add('hide');GLF.forEach(f=>$('l_'+f.k).value='');$('glM').textContent='';$('glGo').textContent='تعبئة وإرسال فورم المحاضرات'}
function glCheck(){
 const v=lv(),m=$('glM');m.textContent='';
 const miss=GLF.filter(f=>GLREQ.includes(f.k)&&!String(v[f.k]).trim()).map(f=>f.l);
 if(miss.length){const d=document.createElement('div');d.className='msg w';d.textContent='حقول مطلوبة فارغة (لم تُخمَّن): '+miss.join('، ');m.append(d)}
}
$('htN').onclick=()=>setHT(false);$('htR').onclick=()=>setHT(true);
function setHT(re){
 RE=re;$('htN').className=re?'':'p';$('htR').className=re?'p':'';
 if(!D)return;const z=matchZone($('zone').value),zt=$('zone').value.trim();
 $('out').value=build(D,z,zt,RE);showNotes(z,'تغيّر نوع التعيين فأُعيد بناء النص (التعديلات اليدوية لم تُحفظ).');
 if(window.GLREADY&&!dirtyL.bonus)setL('bonus',bonusFor(D.hasLic,RE));
 if(window.GFREADY&&!dirty.hire)setF('hire',RE?HIRE[1]:HIRE[0]);glCheck();
}
$('glGo').onclick=()=>{
 if(glOpened&&!glArmed){glArmed=true;$('glGo').textContent='اضغط مرة أخرى لإعادة فتح الفورم (تجنبًا للإرسال المزدوج)';return}
 const w=window.open(glUrl(lv()),'_blank','noopener');
 if(!w){status('المتصفح منع فتح النافذة. استخدم «نسخ الرابط».','e');return}
 glOpened=true;glArmed=false;$('glGo').textContent='تم فتح الفورم ✓ (إعادة الفتح بضغطتين)';
 status('فُتح فورم المحاضرات بالبيانات. اضغط «إرسال» داخل Google وانتظر رسالة تأكيدهم؛ لا يمكن للصفحة التحقق من الاستلام بنفسها.','ok');
};
$('glCp').onclick=async()=>{const u=glUrl(lv());try{await navigator.clipboard.writeText(u);status('تم نسخ الرابط.','ok')}catch(e){prompt('انسخ الرابط:',u)}};
//<<GF
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSeOLPp1wR7MPqwORaW6mZLmOYL46gi6J7PWOn6c2Ch6B_1KbQ/viewform';
const OFFICES=['Team mh for Delivery','MTA','El Abtal','Top delivery','Full Speed','El Ezz','Mobasher','Zero Zero Seven','Al Alamia','el Dawlya','El Tohami','Kaf','Speedo','Stop Car','Tanta','Tanta Car','Wakeel','Wasaly','BeCool','Moga','Turbo','Ebad El rahman','Speedy','Yalla fel Sekka','Apache','Barg','Bedaya','Noot','Super Speed','Courier for delivery','MR Delivery','A3M','SOG','Rawahel','Ready','Asphalt','Makhsos','Glesco','Ayla Express','Go Delivery','El Wafaa','El Basma','Hydwing','Galaxy','WSL'];
const HIRE=['New Hire (تعيينات جديده)','Reactivation (إعاده تفعيل)'];
const HQS=['مكتب طلبات المعادي','مكتب طلبات المهندسين','مكتب طلبات المنصوره','مكتب طلبات التجمع','مكتب طلبات الأسكندريه','مكتب طلبات أكتوبر','مكتب طلبات الهرم','مكتب طلبات مدينه نصر','مكتب طلبات الشروق'];
const VEH=['Bike','Wallker','Bicycle','Car'];
const FLD=[
 {k:'office',e:'906839457',l:'اسم المكتب',o:OFFICES},{k:'hire',e:'84659457',l:'نوع التعيين',o:HIRE},
 {k:'sup',e:'1966936407',l:'اسم المشرف'},{k:'hq',e:'1305847536',l:'مكتب طلبات الذي سيحضر منه الطيار',o:HQS},
 {k:'name',e:'53427921',l:'اسم الطيار رباعي'},{k:'phone',e:'89197182',l:'رقم موبايل الطيار',t:'tel'},
 {k:'nid',e:'1139169754',l:'الرقم القومي'},{k:'lic',e:'912246586',l:'رقم رخصة القيادة (نمرة المكنة، وبدون رخصة = آخر 7 أرقام من الرقم القومي)'},
 {k:'addr',e:'516517283',l:'عنوان الطيار من البطاقة'},{k:'veh',e:'1526140493',l:'نوع المركبة',o:VEH}];
const REQ=['office','hire','sup','hq','name','phone','nid','addr','veh'];
function gfUrl(v){const p=['usp=pp_url','hl=ar'];FLD.forEach(f=>{const x=String(v[f.k]||'').trim();if(x)p.push('entry.'+f.e+'='+encodeURIComponent(x))});return FORM+'?'+p.join('&')}
function pickHq(z){
 if(z.t===ALX)return HQS.find(o=>norm(o).includes('اسكندريه'))||'';
 if(!z.hq)return'';const n=norm(z.hq);return HQS.find(o=>norm(o).includes(n))||'';
}
//GF>>
const GFL={f:'صورة البطاقة - الوش',b:'صورة البطاقة - الضهر',l:'صورة الرخصة - الوش',l2:'صورة الرخصة - الضهر',p:'الصورة الشخصية للطيار'};
const dirty={};
(()=>{const box=$('gfF');FLD.forEach(f=>{
 const w=document.createElement('div'),lb=document.createElement('label');lb.textContent=f.l+(REQ.includes(f.k)?' *':'');lb.htmlFor='f_'+f.k;
 let el;if(f.o){el=document.createElement('select');[''].concat(f.o).forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v||'— اختر —';el.append(o)})}
 else{el=document.createElement('input');el.type=f.t||'text'}
 el.id='f_'+f.k;el.addEventListener('input',()=>{dirty[f.k]=1;if(f.k==='nid'&&!dirty.lic&&D&&!D.hasLic)setF('lic',el.value.trim().slice(-7));gfCheck()});w.append(lb,el);box.append(w)})})();
const fv=()=>{const v={};FLD.forEach(f=>v[f.k]=$('f_'+f.k).value);return v};
const setF=(k,x)=>{const e=$('f_'+k);e.value=x||'';if(e.value!==(x||''))e.value=''};
function fillGF(z){
 Object.keys(dirty).forEach(k=>delete dirty[k]);
 setF('office','Apache');setF('hire',HIRE[0]);setF('sup',z.sup);setF('hq',pickHq(z));setF('name',D.nameAr);setF('phone','');
 setF('nid',D.nid);setF('lic',D.hasLic?(D.plate||D.licenseNo):String(D.nid||'').slice(-7));setF('addr',D.address);setF('veh',D.hasLic?'Bike':'Bicycle');
 $('gf').classList.remove('hide');window.GFREADY=1;updatePhotos();gfCheck();
}
function syncGF(z){if(!window.GFREADY)return;if(!dirty.sup)setF('sup',z.sup);if(!dirty.hq)setF('hq',pickHq(z))}
function resetGF(){window.GFREADY=0;$('gf').classList.add('hide');FLD.forEach(f=>$('f_'+f.k).value='');$('gfP').textContent='';$('gfM').textContent=''}
function gfCheck(){
 const v=fv(),m=$('gfM');m.textContent='';
 const miss=FLD.filter(f=>REQ.includes(f.k)&&!String(v[f.k]).trim()).map(f=>f.l);
 if(miss.length){const d=document.createElement('div');d.className='msg w';d.textContent='حقول مطلوبة فارغة: '+miss.join('، ');m.append(d)}
 const ph=[[0,'f'],[1,'b'],[4,'p']].filter(x=>!imgs[x[0]]).map(x=>GFL[x[1]]);
 if(ph.length){const d=document.createElement('div');d.className='msg w';d.textContent='صور مطلوبة في الفورم وغير مرفوعة هنا: '+ph.join('، ');m.append(d)}
}
function updatePhotos(){
 const box=$('gfP');box.textContent='';
 ['f','b','l','l2','p'].forEach((k,i)=>{
  const r=document.createElement('div');r.className='ph';const sp=document.createElement('span');
  sp.textContent=GFL[k]+(imgs[i]?'':' (غير مرفوعة)');r.append(sp);
  if(imgs[i]){const im=document.createElement('img');im.src=imgs[i].url;im.style.cssText='width:48px;height:48px;object-fit:cover;border-radius:6px';r.append(im);
   const b=document.createElement('button');b.textContent='تنزيل';b.onclick=()=>dlImg(i);r.append(b)}
  box.append(r)});
 if(window.GFREADY)gfCheck();
}
async function dlImg(i){
 const nid=($('f_nid').value||'').trim(),name=(nid||'photo')+(i===4?'_personal':'')+'.jpg';
 try{await saveFile(name,imgs[i].blob)}catch(e){status('تعذر حفظ الصورة.','e')}
}
$('gfGo').onclick=()=>{
 const u=gfUrl(fv());const w=window.open(u,'_blank','noopener');
 if(!w)status('المتصفح منع فتح النافذة. استخدم «نسخ الرابط» وافتحه يدويًا.','w');
 else status('فُتح الفورم مع البيانات. راجعها وارفع الصور بنفسك ثم اضغط «إرسال» بنفسك.','ok');
};
$('gfCp').onclick=async()=>{const u=gfUrl(fv());try{await navigator.clipboard.writeText(u);status('تم نسخ الرابط.','ok')}catch(e){prompt('انسخ الرابط:',u)}};
$('gfAll').onclick=async()=>{
 const N=['1_card_front','2_card_back','3_license_front','4_license_back','5_personal'];let c=0;
 for(let i=0;i<5;i++){if(!imgs[i])continue;try{if(await saveFile(N[i]+'.jpg',imgs[i].blob))c++;else break}catch(e){break}}
 status('تم تنزيل '+c+' صورة. ضعها كلها في مجلد واحد وشغّل سكربت الرفع.','ok');
};
drawSlots();

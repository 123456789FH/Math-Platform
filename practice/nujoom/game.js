'use strict';
const palette=[
  ['#9475ff','#6950dc','#4b31bd','#422ba3','#f3f0ff','#e5deff','#c4b6fe'],
  ['#20c3bb','#008b86','#007b7b','#006f70','#eafafa','#ccf3ef','#8bdcd4'],
  ['#ff77ad','#e13e87','#c12368','#af185d','#fff0f7','#ffdaeb','#ffb5d4'],
  ['#57bdff','#2183de','#0e65bb','#094d9c','#edf7ff','#d4ebff','#98cffa'],
  ['#ff9547','#e05a17','#bd3f06','#a94006','#fff6eb','#ffe6c8','#ffc788'],
  ['#bd78fa','#9748d8','#7f36bd','#6928a6','#f8f0ff','#ecdbff','#d5adfa'],
  ['#27cbb7','#058c7f','#04776c','#006455','#ebfbf6','#d2f3e9','#89ddca'],
  ['#ff7f88','#ed4468','#c62755','#b4204c','#fff2f5','#ffdde5','#ffb3c5'],
  ['#7f99ff','#4c63dd','#3448bb','#253aab','#eef1ff','#dee5ff','#b6c1ff']
];

const $=id=>document.getElementById(id);
const ar=num=>String(num).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);
const latin=str=>String(str).replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/\D/g,'');
const starIcon='<svg aria-hidden="true" class="badge" viewBox="-25 -25 50 50"><use href="#star"/></svg>';
const byKey=new Map(), choices=[],tables=[],countEls=[], all=[];
const keyOf=(f,n)=>f+'-'+n;
const settings='mathplatform.nujoom.mul9.v1.';
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(settings+k))??fallback}catch(e){return fallback}};
const write=(k,v)=>{try{if(v===null)localStorage.removeItem(settings+k);else localStorage.setItem(settings+k,JSON.stringify(v))}catch(e){notify('التخزين غير متاح. احتفظ بنسختك قبل إغلاق الصفحة.')}};
const countFor=f=>all.filter(q=>q.f===f && done.has(q.key)).length;
const both = (el,prefix,txt) => { el.title=txt; el.setAttribute('aria-label',txt); el.querySelector('use').setAttribute('href','#ic-'+prefix); };
let selected=Number(read('table',1)),sound=read('sound',true)!==false, mode='board',current=null,previous=null,pending='',miss=false,randomMode=false;
if(!Number.isInteger(selected)||selected<1||selected>9)selected=1;
const frame=$('panel'),veil=$('veil'),field=$('entry'),feedback=$('feedback');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-width: 960px)');
function applyColor(node,f){
 ['top','mid','deep','ink','pale','tint','edge'].forEach((k,i)=>node.style.setProperty('--'+k,palette[f-1][i]));
}
function init(){
 for(let f=1;f<=9;f++){
  const tab=document.createElement('button');tab.type='button';tab.textContent=ar(f);applyColor(tab,f);choices[f]=tab;
  tab.onclick=()=>choose(f);$('choices').appendChild(tab);
  const table=document.createElement('section');table.className='table';applyColor(table,f);tables[f]=table;
  table.setAttribute('aria-labelledby','heading'+f);
  table.innerHTML='<div class="cap"><h2 id="heading'+f+'">جدول '+ar(f)+'</h2><span class="collected">'+starIcon+'<span></span></span></div><div class="facts"></div>';
  countEls[f]=table.querySelector('.collected span');
  for(let n=0;n<=10;n++){
   const key=keyOf(f,n),btn=document.createElement('button'), q={key,f,n,product:f*n,btn};
   btn.className='fact';btn.type='button';btn.dataset.fact=key;
   btn.innerHTML='<span class="digits">'+ar(n)+'</span><span class="op">×</span><span class="digits factor">'+ar(f)+'</span><span class="op">=</span><span class="answer"><span class="digits">؟</span></span>';
   btn.onclick=()=>ask(q,false);q.cell=btn.querySelector('.answer');byKey.set(key,q);all.push(q);
   table.querySelector('.facts').appendChild(btn);
  }
  $(f<5?'topRow':'bottomRow').appendChild(table);
 }
 for(const i of [1,2,3,4,5,6,7,8,9,0]){
  const btn=document.createElement('button');btn.className='key digits';btn.type='button';btn.textContent=ar(i);btn.dataset.digit=i;
  btn.onpointerdown=e=>e.preventDefault();
  btn.onclick=()=>digit(String(i));$('pad').appendChild(btn);
 }
}
init();
function choose(f){
 selected=f;
 for(let i=1;i<=9;i++){
  choices[i].setAttribute('aria-pressed',String(i===f));
  tables[i].classList.toggle('selected',i===f);
 }
 write('table',selected);
}
function syncSound(){both($('sound'),sound?'speaker':'silent',sound?'كتم الصوت':'تشغيل الصوت');$('sound').setAttribute('aria-pressed',String(sound))}
$('sound').onclick=()=>{sound=!sound;write('sound',sound);sparkAudio.setEnabled(sound);syncSound();if(sound)sparkAudio.key()};
if(!sound)sparkAudio.setEnabled(false);
syncSound();
function showScreen(){
 const on=document.fullscreenElement||document.webkitFullscreenElement;
 both($('screen'),on?'shrink':'expand',on?'إنهاء ملء الشاشة':'ملء الشاشة');
}
if(document.fullscreenEnabled||document.webkitFullscreenEnabled){
 $('screen').hidden=false;
 $('screen').onclick=async()=>{
  try {
   const d=document,el=d.documentElement;
   if(d.fullscreenElement||d.webkitFullscreenElement)await(d.exitFullscreen||d.webkitExitFullscreen).call(d);
   else await(el.requestFullscreen||el.webkitRequestFullscreen).call(el);
  }catch{ $('screen').hidden=true }
 };
 document.addEventListener('fullscreenchange',showScreen);
 document.addEventListener('webkitfullscreenchange',showScreen);
}
function showPanel(){
 if(veil.hidden){previous=document.activeElement;veil.hidden=false;document.body.classList.add('open');$('app').inert=true}
 veil.scrollTop=0;
}
function focusHere(el){try{el.focus({preventScroll:true})}catch(e){el.focus()}}
function digit(d){
 if(mode!=='ask')return;
 const replace=miss||pending.length>=2||(document.activeElement===field && field.selectionStart!==field.selectionEnd);
 receive((replace?'':pending)+d);
 if(mode==='ask'&&!miss){focusHere(field);field.setSelectionRange(pending.length,pending.length)}
}
function erase(){
 if(mode!=='ask')return;
 pending=pending.slice(0,-1);clearMiss();field.value=ar(pending);sparkAudio.key();focusHere(field);
}
function burst(level){
 const layer=$('fx');layer.replaceChildren();
 if(!layer.animate)return;
 const center=document.querySelector('.jewel').getBoundingClientRect(),target=$('miniScore').getBoundingClientRect();
 const x=center.left+center.width/2,y=center.top+center.height/2,w=innerWidth,h=innerHeight;
 const colors=['#ffe96d','#ffe237','#67ffeb','#ff8cc9','#fff7bf','#a79bff'];
 const count=level===2?105:level===1?78:46;
 function particle(star,size,col){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','spark');s.setAttribute('viewBox','-25 -25 50 50');
  s.setAttribute('width',size);s.setAttribute('height',size);
  s.innerHTML=star?'<use href="#star"/>':'<use href="#tw" fill="'+col+'"/>';
  layer.appendChild(s);return s;
 }
 const pose=(x,y,z,r)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) scale('+z+') rotate('+r+'deg)';
 for(let i=0;i<count;i++){
  const a=i*2.39996+Math.random()*.23;
  const size=14+Math.random()*26;
  const node=particle(i%3!==0,size,colors[i%colors.length]);
  const vx=Math.cos(a)*(Math.min(w*.64,540)*(.48+Math.random()*.9));
  const vy=Math.sin(a)*Math.min(h*.33,235)-Math.min(245,h*.26),spin=Math.random()*490-245;
  const ox=level&&i%3===1?(i%2?w*.12:w*.88):x,oy=ox!==x?h*.67:y;
  const frames=[0,.14,.32,.54,.78,1].map(t=>({offset:t,transform:pose(ox+vx*t,oy+vy*t*1.7+h*.83*t*t,t===0?.1:t===1?.33:1,spin*t),opacity:t<.72?1:(1-t)/.28}));
  node.animate(frames,{duration:1100+Math.random()*770,delay:Math.random()*(level?650:150),fill:'both'}).onfinish=()=>node.remove();
 }
 const prize=particle(true,47);
 prize.animate([{transform:pose(x,y,.5,0)},{transform:pose(x+120,y-120,1.3,17),offset:.4},{transform:pose(target.left,target.top,.42,360)}],{duration:880,easing:'ease-in-out',fill:'both'}).onfinish=()=>{prize.remove();$('miniScore').animate([{transform:'scale(1)'},{transform:'scale(1.6)'},{transform:'scale(1)'}],{duration:320})};
}

// Progress is kept on this device. The two play modes have separate records.
const show=(id,visible=true)=>{$(id).hidden=!visible},txt=(id,t)=>{$(id).textContent=t};
const localDate=()=>new Date().toLocaleDateString('ar-EG',{calendar:'gregory',day:'numeric',month:'long',year:'numeric'});
const cleanName=s=>String(s||'').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,55);
const randomItem=a=>a[Math.floor(Math.random()*a.length)];
function tag(t,content='',cl=''){let e=document.createElement(t);e.className=cl;e.textContent=content;return e}
function act(label,fn,cl='muted'){let el=tag('button',label,cl);el.type='button';el.onclick=fn;return el}
let noticeTimer;
function notify(t){txt('notice',t);show('notice');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>show('notice',false),4500)}
const profileKey='soloV2', classKey='matchV2';
let profile=read(profileKey,null),match=read(classKey,null),view='home',done=new Set(),missed={}, cancellation=null,spinLock=false,questionMode='solo',nextAction=null,confirmAction=null,helpUsed=false,reviewMode=false;
let chosenTables=new Set([1,2,3,4,5,6,7,8,9]), draftRounds=3, exclude=-1;
const homeViews=['home','identity','setup','round','leaderboard','review','diploma'];
const isMatchComplete=()=>!!match&&match.players.every(p=>p.turns>=match.rounds);
function restore(){
 done=new Set((profile?.done||[]).filter(k=>byKey.has(k)));
 missed=profile?.missed||{};
 if(profile)selected=Math.max(1,Math.min(9,profile.table||1));
}
restore();
function persistSolo(){
 if(!profile)return;
 profile.done=[...done];profile.missed=missed;profile.table=selected;
 if(done.size===99&&!profile.date)profile.date=localDate();
 write(profileKey,profile);
}
function saveClass(){write(classKey,match)}
function pauseSpin(){if(cancellation)cancellation();cancellation=null;spinLock=false}
function present(name){
 pauseSpin();view=name;
 if(!veil.hidden)closePanel();
 const board=name==='board';
 $('app').classList.toggle('stage',!board);$('app').classList.toggle('welcomeView',name==='home');
 for(const section of homeViews)show(section,name===section);
 show('studio',!board);show('homeBtn',name!=='home');
 for(const id of ['myScore','invite','choices','board'])show(id,board);
 show('allDone',board&&done.size===99);
 if(name==='home')drawWheel($('miniWheel'),[]);
 window.scrollTo(0,0);
}
function closePanel(){
 if(veil.hidden)return;
 veil.hidden=true;$('app').inert=false;document.body.classList.remove('open');$('fx').replaceChildren();
 mode='board';current=null;confirmAction=null;nextAction=null;
 if(previous&&!previous.disabled&&previous.getClientRects().length)focusHere(previous);
}
function dismiss(){
 const mustReview=mode==='won'&&questionMode==='solo'&&done.size===99;
 const toScore=mode==='won'&&questionMode==='class'&&isMatchComplete();
 closePanel();if(mustReview)diploma();else if(toScore)results();
}
function dialog(type,title){
 mode=type;frame.classList.remove('won');applyColor(frame,1);
 txt('modalTitle',title);show('confirm',type==='reset');show('task',type==='ask');show('soundPrefs',type==='sound');
 frame.querySelector('.mini').style.visibility=type==='ask'?'visible':'hidden';
 showPanel()
}
function confirmChoice(title,note,ok,fn){
 confirmAction=fn;dialog('reset',title);txt('resetNote',note);txt('clear',ok);focusHere($('cancel'));
}
$('clear').onclick=()=>{const fn=confirmAction;closePanel();fn?.()};
$('close').onclick=$('cancel').onclick=$('return').onclick=$('voiceDone').onclick=dismiss;
veil.onclick=e=>{if(e.target===veil)dismiss()};
$('homeBtn').onclick=()=>present('home');
function voiceDisplay(){
 const choices=coach.choices();$('pickVoice').replaceChildren(...choices.map(v=>new Option(v.name,v.id)));
 $('pickVoice').value=coach.chosen();
 txt('voiceInfo',choices.length===2?'يعمل التشجيع المسجّل دون إنترنت. عند توفّر أصوات عربية على الجهاز ستظهر هنا أيضًا.':coach.name());
 txt('listen',choices.length>1?'استمع إلى عيّنة':'جرّب النغمة');
}
$('prefs').onclick=()=>{voiceDisplay();dialog('sound','إعدادات الصوت');focusHere($('pickVoice'))};
coach.onChange(()=>{if(mode==='sound')voiceDisplay()});
$('pickVoice').onchange=e=>{coach.select(e.target.value);voiceDisplay()};
$('listen').onclick=()=>{if(!sound)$('sound').click();sparkAudio.unlock();if(!coach.preview())sparkAudio.win(0,'')};
function identity(){
 present('identity');$('playerName').value=profile?.name||'';
 show('removeProfile',!!profile);txt('prior',profile?'لديك '+ar(done.size)+' من ٩٩ نجمة محفوظة على هذا الجهاز.':'يُحفظ تقدّم طالب واحد على هذا الجهاز.');
 txt('startPractice',profile?'متابعة التدريب':'ابدأ التدريب');
}
$('solo').onclick=$('editStudent').onclick=identity;
$('playerName').oninput=()=>{txt('startPractice',profile&&cleanName($('playerName').value)===profile.name?'متابعة التدريب':'ابدأ التدريب')};
function newStudent(name){profile={name,done:[],missed:{},table:1};restore();persistSolo();boardView()}
$('profileForm').onsubmit=e=>{
 e.preventDefault();const name=cleanName($('playerName').value);
 if(!name){notify('اكتب اسمك أولًا');return}
 if(profile&&profile.name===name){if(done.size===99)diploma();else boardView();return}
 if(profile)confirmChoice('تغيير الطالب','سيُمسح تقدّم '+profile.name+' ويبدأ '+name+' من الصفر.','بدء جديد',()=>newStudent(name));
 else newStudent(name);
};
$('removeProfile').onclick=()=>confirmChoice('مسح التقدّم','هل تريد حذف الاسم والنجوم والأخطاء المحفوظة في التدريب الفردي؟','مسح',()=>{profile=null;write(profileKey,null);restore();identity()});
$('resetPractice').onclick=()=>confirmChoice('تدريب جديد','ستبدأ من الصفر وتُمسح النجوم والأخطاء السابقة.','ابدأ من جديد',()=>newStudent(profile.name));
function progress(){
 txt('score',ar(done.size));$('progress').style.width=(done.size/99*100)+'%';
 txt('scoreText',profile?.name.split(' ')[0].slice(0,12)||'نجومي');
 for(let f=1;f<=9;f++){
  const s=countFor(f);
  countEls[f].textContent=ar(s)+' من ١١';
  countEls[f].parentNode.setAttribute('aria-label',ar(s)+' من ١١ نجمة');
  tables[f].classList.toggle('cleared',s===11);
  choices[f].classList.toggle('complete',s===11);
  choices[f].setAttribute('aria-label','جدول '+ar(f)+'، '+ar(s)+' من ١١ نجمة');
 }
 for(const q of all){
  const ok=done.has(q.key),again=!!missed[q.key];
  q.btn.classList.toggle('solved',ok);q.btn.classList.toggle('needs',again);
  q.btn.disabled=ok;q.btn.setAttribute('aria-label',ar(q.n)+' ضرب '+ar(q.f)+(ok?' يساوي '+ar(q.product)+'، نجمة مكتسبة':again?'، أعد المحاولة':'، اكتب الناتج'));
  q.cell.innerHTML='<span class="digits">'+(ok?ar(q.product):again?'↻':'؟')+'</span>'+(ok?starIcon:'');
 }
 const need=Object.keys(missed).length;
 show('random',done.size!==99);
 show('allDone',view==='board'&&done.size===99);
 txt('statsBtn',done.size===99?'شهادتي':need?'تقدّمي · مراجعة '+ar(need):'تقدّمي');
 txt('intro',done.size===99?'أتممت جميع الجداول!':need?'راجع الخانات البرتقالية':'اضغط على ؟ واكتب الناتج');
}
function boardView(){present('board');choose(selected);progress();persistSolo()}
function notDone(){return all.filter(q=>!done.has(q.key))}
function remainingIn(f){return all.filter(q=>q.f===f&&!done.has(q.key))}
function remainingMessage(){
 const rest=[1,2,3,4,5,6,7,8,9].filter(f=>countFor(f)<11);
 if(!rest.length)return 'مبارك! أتقنت جميع الجداول بنسبة ١٠٠٪.';
 const number=99-done.size;
 return 'بقيت '+(number===1?'مسألة واحدة':number===2?'مسألتان':ar(number)+(number<=10?' مسائل':' مسألة'))+' للوصول إلى الإتقان الكامل. '+(rest.length===1?'لم تُتقن جدول '+ar(rest[0])+' بعد.':'لم تُتقن بعد الجداول '+rest.map(ar).join('، ')+'.');
}
function equation(q,full=false){return ar(q.n)+' × '+ar(q.f)+(full?' = '+ar(q.product):'')}
function explain(q){
 const n=q.n,f=q.f;
 if(!n)return 'حاصل ضرب الصفر في أي عدد يساوي صفرًا.';
 if(n===1||f===1)return 'عند ضرب عدد في ١ يبقى العدد كما هو.';
 if(n===10)return 'عند الضرب في ١٠، اكتب '+ar(f)+' ثم ضع صفرًا عن يمينه.';
 if(n===2)return 'ضاعف العدد '+ar(f)+' بجمعه مع نفسه.';
 if(f===2)return 'ضاعف العدد '+ar(n)+' بجمعه مع نفسه.';
 if(f===9)return 'اضرب '+ar(n)+' في ١٠ ثم اطرح '+ar(n)+' من الناتج.';
 if(f===5)return 'عُدّ بالخمسات '+ar(n)+' مرات، وابدأ من ٥.';
 return 'ابدأ من '+ar((n-1)*f)+' ثم أضف '+ar(f)+'.';
}
function review(){
 present('review');const total=done.size,wrong=Object.keys(missed);
 txt('summary',profile.name+'  •  '+ar(total)+' من ٩٩ نجمة  •  إتقان '+ar(Math.floor(total*100/99))+'٪');
 txt('practiceAlert',remainingMessage()+(wrong.length?' راجع المسائل الملوّنة بالبرتقالي ثم حلّها دون تلميح.':''));
 const grid=$('masterGrid');grid.replaceChildren();
 for(let f=1;f<=9;f++){
  const count=countFor(f),left=remainingIn(f);
  const b=act('',()=>{boardView();ask(left.find(q=>missed[q.key])||left[0])},'master');
  applyColor(b,f);b.disabled=count===11;
  b.append(tag('strong','جدول '+ar(f)),tag('span',count===11?'أتقنت الجدول ✓':ar(count)+' من ١١'));
  const track=tag('span','','track'),v=tag('i');v.style.width=(count/11*100)+'%';track.append(v);b.append(track);grid.append(b);
 }
 show('getCert',total===99);show('keepGoing',total<99);show('workMissed',!!wrong.length);
 const area=$('myMistakes');area.replaceChildren();
 if(wrong.length)area.append(tag('h3','مسائل تحتاج إلى مراجعة'));
 for(const k of wrong){
  const q=byKey.get(k);if(!q)continue;
  const row=tag('div','','retryLine'),info=tag('div');
  info.append(tag('b',equation(q,true),'eqText'),tag('p',missed[k].guided?'استعنت بتلميح. جرّب الآن بنفسك.':'إجابتك السابقة '+ar(missed[k].answer)+' • '+explain(q),'smallNote'));
  row.append(info,act('جرّب',()=>{boardView();ask(q,false,true)}));area.append(row)
 }
}
$('myScore').onclick=$('statsBtn').onclick=()=>done.size===99?diploma():review();
$('backStats').onclick=review;$('returnBoard').onclick=boardView;
$('keepGoing').onclick=()=>{boardView();ask(notDone()[0])};
$('workMissed').onclick=()=>{boardView();ask(notDone().find(q=>missed[q.key]),false,true)};
$('random').onclick=()=>ask(randomItem(notDone()),true);
$('getCert').onclick=$('playAgain').onclick=diploma;
async function resources(){try{await document.fonts.ready;await $('brandLogo').decode()}catch{}}
async function diploma(){
 if(!profile||done.size!==99||Object.keys(missed).length){review();return}
 present('diploma');await resources();if(view!=='diploma')return;
 drawCertificate($('certificate'),profile);
 $('certificate').setAttribute('aria-label','شهادة إتقان جداول الضرب بنسبة ١٠٠٪ باسم '+profile.name)
}
function downloadFile(blob,filename){
 if(!blob?.size)throw new Error('empty file');
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);
}
async function makeDownload(id,create,label){
 const b=$(id),old=b.textContent;b.disabled=true;b.textContent='جارٍ التجهيز…';
 try{await resources();const data=await create();downloadFile(data,label)}
 catch(e){notify('تعذّر إنشاء الملف. افتح اللعبة في متصفح حديث وحاول مجددًا.')}
 finally{b.disabled=false;b.textContent=old}
}
$('saveDiploma').onclick=()=>{if(done.size===99)makeDownload('saveDiploma',()=>buildCertificate(profile),'شهادة-إتقان-جداول-الضرب.pdf')};
$('saveImage').onclick=()=>{if(done.size===99)makeDownload('saveImage',()=>new Promise(resolve=>$('certificate').toBlob(resolve,'image/png')),'شهادة-إتقان-جداول-الضرب.png')};
// Competition, one confirmed answer per turn. All names return on the next round.
function names(){return $('roster').value.split(/[\r\n,،؛;\t]+/).map(cleanName).filter(Boolean)}
function countSetup(){
 const roster=names();txt('rosterCount','عدد المشاركين '+ar(roster.length));
 txt('classHint','عدد الأسئلة الإجمالي '+ar(roster.length*Number($('turns').value))+'. لكل طالب دور واحد في كل جولة.');
 for(const b of $('selectTables').children)b.setAttribute('aria-pressed',String(chosenTables.has(Number(b.dataset.f))));
 txt('toggleTables',chosenTables.size===9?'إلغاء الكل':'اختيار الكل');
 txt('setupError','')
}
function setup(){
 present('setup');
 show('latest',!!match);show('resumeBox',!!match&&!isMatchComplete());
 if(match){
  $('roster').value=match.players.map(p=>p.name).join('\n');chosenTables=new Set(match.tables);draftRounds=match.rounds;
  txt('resumeText','لديك مسابقة محفوظة. عدد المشاركين '+ar(match.players.length)+'.');
 }
 $('turns').value=String(draftRounds);countSetup()
}
for(let f=1;f<=9;f++){
 const b=act(ar(f),()=>{if(chosenTables.has(f))chosenTables.delete(f);else chosenTables.add(f);countSetup()},'tableChoice digits');
 applyColor(b,f);b.dataset.f=f;b.setAttribute('aria-label','جدول '+ar(f));$('selectTables').appendChild(b)
}
for(let i=1;i<=11;i++)$('turns').add(new Option(ar(i),String(i)));
$('class').onclick=$('editClass').onclick=$('setupAgain').onclick=setup;
$('roster').oninput=countSetup;$('turns').onchange=()=>{draftRounds=Number($('turns').value);countSetup()};
$('toggleTables').onclick=()=>{chosenTables=chosenTables.size===9?new Set():new Set([1,2,3,4,5,6,7,8,9]);countSetup()};
$('emptyRoster').onclick=()=>{$('roster').value='';countSetup();$('roster').focus()};
$('rosterForm').onsubmit=e=>{
 e.preventDefault();const list=names(),tables=[...chosenTables].sort((a,b)=>a-b),rounds=Number($('turns').value);
 if(list.length<2)return txt('setupError','اكتب اسمَي طالبين على الأقل.');
 if(list.length>100)return txt('setupError','تتسع العجلة لمئة مشارك. قسّم القائمة إلى مجموعتين.');
 const seen=new Set();
 for(const n of list){if(seen.has(n))return txt('setupError','تكرّر اسم «'+n+'». أضف ما يميّز كل طالب.');seen.add(n)}
 if(!tables.length)return txt('setupError','اختر جدولًا واحدًا على الأقل.');
 const begin=()=>{
  match={date:localDate(),tables,rounds,players:list.map(name=>({name,stars:0,turns:0,mistakes:[],asked:[]})),pending:null};
  saveClass();exclude=-1;arena();
 };
 if(match)confirmChoice('مسابقة جديدة','ستحل هذه المسابقة محل السابقة. حمّل التقرير السابق قبل البدء إذا احتجت إليه.','ابدأ المسابقة',begin);
 else begin();
};
function eligible(){
 const min=Math.min(...match.players.map(p=>p.turns));
 return match.players.map((p,i)=>i).filter(i=>match.players[i].turns===min&&min<match.rounds);
}
function arena(){
 if(!match){setup();return}
 if(isMatchComplete()){results();return}
 present('round');renderArena();
}
function renderArena(){
 const pool=eligible(),labels=pool.map(i=>match.players[i].name),pick=match.pending,position=pick?pool.indexOf(pick.index):-1;
 const round=match.players[pool[0]].turns+1;
 drawWheel($('wheel'),labels,position<0?0:-2*Math.PI*position/pool.length,position);
 txt('roundNo','الجولة '+ar(round)+' من '+ar(match.rounds));
 txt('winner',pick?match.players[pick.index].name:'مَن صاحب الدور؟');
 txt('remaining',pick?'نجومك حتى الآن '+ar(match.players[pick.index].stars):'الأسماء المتبقية في هذه الجولة '+ar(pool.length));
 txt('spin',pick?'ابدأ السؤال':'أَدِر العجلة');
 txt('wNote',pick?'اكتب الإجابة ثم اضغط «تحقّق». لكل سؤال محاولة واحدة.':'بعد إجابة الطالب، يخرج اسمه من العجلة حتى الجولة التالية.');
 show('respick',!!pick&&pool.length>1);
 const team=$('team');team.replaceChildren();
 match.players.forEach((p,i)=>{
  const tile=tag('span','','teamPlayer'+(pick&&pick.index===i?' chosen':p.turns>=round?' played':''));
  tile.append(tag('span',p.name),tag('b','★ '+ar(p.stars)));team.append(tile)
 });
 $('wheelButton').disabled=$('spin').disabled=false;
}
function spin(){
 if(spinLock||!match||isMatchComplete())return;
 if(match.pending){ask(byKey.get(match.pending.key),false,false,true);return}
 const pool=eligible(),allowed=pool.filter(i=>i!==exclude),index=randomItem(allowed.length?allowed:pool),p=match.players[index];
 const questions=all.filter(q=>match.tables.includes(q.f)&&!p.asked.includes(q.key));
 const unused=questions.filter(q=>!match.players.some(other=>other.asked.includes(q.key)));
 const q=randomItem(unused.length?unused:questions);
 if(!q)return;
 const pick={index,key:q.key};
 sparkAudio.unlock();spinLock=true;
 $('wheelButton').disabled=$('spin').disabled=true;
 txt('winner','العجلة تدور…');txt('spin','لحظة من فضلك');
 cancellation=spinWheel($('wheel'),pool.map(i=>match.players[i].name),pool.indexOf(index),()=>{
  spinLock=false;cancellation=null;match.pending=pick;exclude=-1;saveClass();renderArena();
  sparkAudio.win(0,'هيا نبدأ!');focusHere($('spin'));
 },()=>sparkAudio.key());
}
$('wheelButton').onclick=$('spin').onclick=spin;
$('respick').onclick=()=>{if(!match?.pending||spinLock)return;exclude=match.pending.index;match.pending=null;saveClass();renderArena()};
$('resumeClass').onclick=arena;
$('classBack').onclick=()=>{if(isMatchComplete())setup();else arena()};
function makeTable(head,rows){
 const wrap=tag('div','','scrollTable'),table=tag('table'),top=tag('thead'),body=tag('tbody'),tr=tag('tr');
 head.forEach(x=>tr.append(tag('th',x)));top.append(tr);
 for(const cells of rows){const row=tag('tr');for(const x of cells)row.append(tag('td',x));body.append(row)}
 table.append(top,body);wrap.append(table);return wrap
}
function reportData(){
 return {...match,players:[...match.players].sort((a,b)=>b.stars-a.stars||Number(!!b.turns)-Number(!!a.turns))};
}
function results(){
 if(!match)return;
 present('leaderboard');const list=reportData().players,finished=isMatchComplete(),leader=list[0].stars;
 const total=list.reduce((sum,p)=>sum+p.turns,0);
 txt('classBack',finished?'إعدادات المسابقة':'العودة إلى العجلة');
 const top=list.filter(p=>p.stars===leader).map(p=>p.name).join('، ');
 txt('classSummary',finished?(leader?'المركز الأول • '+top+' • النجوم '+ar(leader):'انتهت المسابقة. لنراجع الأخطاء معًا!'):'تمت الإجابة عن '+ar(total)+' من '+ar(match.rounds*list.length)+' سؤالًا.');
 const rows=[],errors=[];let rank=0;
 list.forEach((p,i)=>{
  if(!i||p.stars!==list[i-1].stars)rank=i+1;
  rows.push([p.turns?ar(rank):'—',p.name,'★ '+ar(p.stars),ar(p.turns),ar(p.mistakes.length),p.turns?ar(Math.floor(p.stars*100/p.turns))+'٪':'—']);
  p.mistakes.forEach(m=>errors.push([p.name,ar(m.round),equation(m),ar(m.answer),ar(m.product)]))
 });
 $('scores').replaceChildren(makeTable(['المركز','الاسم','النجوم','المحاولات','الأخطاء','الصواب'],rows));
 const area=$('classMistakes');area.replaceChildren();
 if(errors.length)area.append(tag('h3','تفاصيل الأخطاء'),makeTable(['الاسم','الجولة','المسألة','إجابة الطالب','الصواب'],errors));
 else area.append(tag('p',total?'كل الإجابات صحيحة حتى الآن.':'لم تُسجّل أي إجابات بعد.','tip'));
}
$('classResults').onclick=$('latest').onclick=results;
$('pdfClass').onclick=()=>{const data=reportData();makeDownload('pdfClass',()=>buildReport(data),'تقرير-مسابقة-جداول-الضرب.pdf')};
$('forget').onclick=()=>confirmChoice('حذف بيانات المسابقة','سيُحذف سجل المسابقة والأسماء من هذا الجهاز. احفظ التقرير أولًا إذا احتجت إليه.','حذف السجل',()=>{
 match=null;saveClass();exclude=-1;$('roster').value='';for(const id of ['team','scores','classMistakes'])$(id).replaceChildren();
 $('wheel').width=1;txt('winner','');txt('classSummary','');txt('resumeText','');setup()
});
// Shared question panel. A competition attempt is recorded only on explicit confirmation.
function ask(q,random=false,reviewing=false,competition=false){
 if(!q||(!competition&&done.has(q.key)))return;
 if(competition&&(!match?.pending||match.pending.key!==q.key))return;
 sparkAudio.unlock();current=q;randomMode=random;reviewMode=reviewing;questionMode=competition?'class':'solo';
 pending='';miss=false;helpUsed=false;
 const p=competition?match.players[match.pending.index]:null;
 if(!competition){choose(q.f);persistSolo()}
 dialog('ask',p?p.name:'جدول '+ar(q.f));applyColor(frame,q.f);
 txt('miniScore',ar(p?p.stars:done.size));
 show('reward',false);show('keyPanel');show('hint',!competition);show('prize');show('answerGuide',false);
 txt('timesA',ar(q.n));txt('timesB',ar(q.f));field.readOnly=false;field.value='';
 field.setAttribute('aria-label','ما ناتج '+ar(q.n)+' ضرب '+ar(q.f)+'؟');
 txt('equals','=');$('equation').classList.remove('wrong');field.removeAttribute('aria-invalid');
 show('clue',false);$('hint').setAttribute('aria-expanded','false');$('hint').querySelector('span').textContent='تلميح';
 clearMiss();focusHere(field);
}
function clearMiss(){
 miss=false;field.removeAttribute('aria-invalid');feedback.className='';
 feedback.textContent=questionMode==='class'?'اكتب الناتج ثم اضغط «تحقّق»':helpUsed?'سنراجع المسألة مرة أخرى دون تلميح.':'اكتب الناتج أو اختر الأرقام'
}
function receive(raw,force=false){
 if(mode!=='ask')return;
 const v=String(raw).trim();
 if(!/^[0-9٠-٩۰-۹]{0,2}$/.test(v)){field.value=ar(pending);feedback.textContent='اكتب رقمًا أو رقمين فقط';return}
 pending=latin(v);field.value=ar(pending);clearMiss();
 if(!pending){if(force){feedback.textContent='اكتب إجابتك أولًا';focusHere(field)}return}
 if(force||questionMode==='solo'&&(pending.length===2||Number(pending)===current.product||current.product<10)){
  finishQuestion(Number(pending)===current.product);return;
 }
 sparkAudio.key()
}
function afterQuestion(q){
 const rest=notDone();if(!rest.length)return null;
 const retry=rest.filter(p=>missed[p.key]);
 if(reviewMode&&retry.length)return retry.find(p=>p.key!==q.key)||retry[0];
 if(randomMode)return randomItem(rest.filter(p=>p.key!==q.key))||rest[0];
 for(const group of [remainingIn(q.f),rest]){
  const fresh=group.filter(p=>!missed[p.key]);
  if(fresh.length)return fresh.find(p=>p.n>q.n&&p.f===q.f)||fresh[0];
  if(group.length)return group.find(p=>p.key!==q.key)||group[0];
 }
 return null;
}
function finishQuestion(right){
 if(mode!=='ask'||!current||!pending)return;
 const q=current,competition=questionMode==='class',guided=!competition&&helpUsed;
 if(competition?match?.pending?.key!==q.key:done.has(q.key))return;
 mode='won';
 const ok=right&&!guided;let level=0,score,caption='',buttonLabel='',buttonAction,completed=false;
 const words=['أحسنت!','إجابة صحيحة!','رائع!','ممتاز!','عمل رائع!','أبدعت!'];
 if(competition){
  const p=match.players[match.pending.index];
  p.turns++;p.asked.push(q.key);if(ok)p.stars++;
  else p.mistakes.push({round:p.turns,n:q.n,f:q.f,product:q.product,answer:pending});
  score=p.stars;match.pending=null;saveClass();completed=isMatchComplete();
  caption=p.name+' • النجوم '+ar(score)+' من '+ar(p.turns);
  buttonLabel=completed?'نتائج المسابقة':'الدور التالي';buttonAction=completed?results:arena;
  if(ok&&completed)level=1;
  if(!completed)renderArena();
 }else{
  const countBefore=countFor(q.f);
  if(ok){done.add(q.key);delete missed[q.key]}
  else missed[q.key]={answer:pending,guided:right&&guided};
  persistSolo();progress();score=done.size;completed=score===99;
  const got=countFor(q.f),tableDone=got===11&&countBefore<11;
  level=completed?2:tableDone?1:0;
  caption=completed?'أتقنت ٩٩ مسألة من ٩٩ بنسبة ١٠٠٪.':tableDone?'أتقنت جدول '+ar(q.f)+'! '+remainingMessage():ok?'جدول '+ar(q.f)+' • '+ar(got)+' من ١١ نجمة':right?'أعد الحل دون تلميح لتحصل على النجمة.':'وضعنا المسألة في قائمة المراجعة.';
  const next=afterQuestion(q),endReview=reviewMode&&Object.keys(missed).length===0;
  const promptProgress=tableDone||endReview||(!ok&&next===q)||(!reviewMode&&score+Object.keys(missed).length===99);
  buttonLabel=completed?'شاهد شهادتك':promptProgress?'عرض تقدّمي':reviewMode?'المراجعة التالية':randomMode?'سؤال مفاجئ':next?.f!==q.f?'انتقل إلى جدول '+ar(next.f):'السؤال التالي';
  buttonAction=completed?diploma:promptProgress?review:()=>ask(next,randomMode,reviewMode);
 }
 txt('miniScore',ar(score));field.readOnly=true;field.value=ar(pending);
 show('keyPanel',false);show('reward');frame.classList.add('won');
 show('return',!competition&&!completed);txt('return',ok?'اللوحة':'أعد المحاولة');
 $('return').onclick=ok?dismiss:()=>ask(q,randomMode,reviewMode);
 show('prize',ok);show('answerGuide',!ok);
 txt('equals',right?'=':'≠');$('equation').classList.toggle('wrong',!right);
 let phrase=ok?level===2?'مبروك! جمعت كل النجوم!':level===1?competition?'أتممت التحدي بنجاح!':'أحسنت! أكملت الجدول!':words[(score-1)%words.length]:right?'إجابة صحيحة!':'حاول مرة أخرى، أنت تستطيع!';
 feedback.className='';feedback.textContent=!right&&competition?'لنراجع الإجابة معًا':phrase;
 if(!ok){
  const guide=$('answerGuide');guide.replaceChildren(tag('b',equation(q,true),'eqText'),tag('p',explain(q)));
  if(right)sparkAudio.win(0,phrase);else sparkAudio.retry(competition);
 }else sparkAudio.win(level,phrase);
 txt('awardText',caption);txt('next',buttonLabel);nextAction=buttonAction;
 focusHere($('next'));veil.scrollTop=0;
 if(ok&&!reduced.matches)requestAnimationFrame(()=>{if(mode==='won'&&q===current)burst(level)});
}
$('next').onclick=()=>{
 if(mode!=='won'||!nextAction)return;
 const fn=nextAction;nextAction=null;fn();
};
$('hint').onclick=()=>{
 if(mode!=='ask'||questionMode==='class')return;
 const showIt=$('clue').hidden;helpUsed=true;clearMiss();show('clue',showIt);
 if(!missed[current.key]){missed[current.key]={guided:true};persistSolo();progress()}
 $('hint').setAttribute('aria-expanded',String(showIt));$('hint').querySelector('span').textContent=showIt?'إخفاء التلميح':'تلميح';
 txt('clue',explain(current));if(showIt)$('clue').scrollIntoView({block:'nearest'});
};
field.addEventListener('input',e=>{if(!e.isComposing)receive(field.value)});
field.addEventListener('compositionend',()=>receive(field.value));
field.addEventListener('paste',e=>{e.preventDefault();receive(e.clipboardData.getData('text'))});
$('erase').onclick=erase;$('check').onclick=()=>receive(pending,true);
document.addEventListener('keydown',e=>{
 if(veil.hidden||e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape'){e.preventDefault();dismiss();return}
 if(e.key==='Tab'){
  const focusable=[...frame.querySelectorAll('button:not(:disabled),input:not([readonly]),select')].filter(el=>el.getClientRects().length);
  const at=focusable.indexOf(document.activeElement),last=focusable.length-1;
  if(e.shiftKey&&at<=0||!e.shiftKey&&(at===last||at===-1)){e.preventDefault();focusable[e.shiftKey?last:0].focus()}
  return;
 }
 if(mode==='won'&&e.key==='Enter'&&e.repeat){e.preventDefault();return}
 if(mode!=='ask')return;
 if(/^[0-9٠-٩۰-۹]$/.test(e.key)){e.preventDefault();if(!e.repeat)digit(latin(e.key));return}
 if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();erase()}
 if(e.key==='Enter'&&document.activeElement===field){e.preventDefault();receive(pending,true)}
});
choose(selected);present('home');
document.fonts?.ready.then(()=>{if(view==='round'&&!spinLock)renderArena()});


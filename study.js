'use strict';
// Centres measured on the original plate from Chat_tree/docs/sephirot.
const goldPoints=[null,[50,13],[81,22.4],[18.6,22.4],[81,42.4],[18.6,42.4],[50,49.5],[81,62.2],[18.6,62.2],[49,69.5],[49.5,87.6],[49.8,31]];
// Route selection is independent of the reading order.
let returnTo='tree',bookId=10,folio=0,bookTab='',revisionIds=[],correctCount=0;
function initTree(){
 $('plate').src=atlas.src;
 $('paths').innerHTML=paths.map(([a,b])=>{
 const [x,y]=goldPoints[a],[u,v]=goldPoints[b];
 return '<line data-pair="'+a+' '+b+'" x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"/>'
 }).join('');
 for(const id of readingOrder){
 const n=document.createElement('button'),[x,y]=goldPoints[id];
 n.id='node'+id;n.className='node';
 n.style.cssText='left:'+x+'%;top:'+y+'%;width:19%';
 n.setAttribute('aria-label',spheres[id][0]+' · '+spheres[id][2]);
 n.onclick=()=>selectTrail(id);
 $('diagram').append(n)
 }
 $('backTree').onclick=leaveTree;
 $('enterSphere').onclick=beginAscent;
 $('retryTree').onclick=()=>vr.launch(startSphere);
 $('chapterBtn').onclick=()=>openBook('chapter');
 $('bookBtn').onclick=()=>{if(keeper?.hp>0)openBook('chapter')};
 $('closeStudy').onclick=closeBook;
 $('study').onclick=e=>{
 const b=e.target.closest('button[data-action]');
 if(b)studyAction(b.dataset.action,b.dataset.value)
 };
 $('againTree').onclick=beginAscent;
 $('watchEnding').onclick=playEnding;
 $('replayEnding').onclick=playEnding;
 $('endMenu').onclick=leaveTree
}
function showTree(){
 city=null;resetEpisodeButtons();clearTouch();mobileMenu(false);
 keys.clear();mode='tree';drag=null;document.exitPointerLock?.();
 for(const id of ['menu','message','objective','touch','boss','audioButtons','compass','bookBtn','study','tree'])$(id).hidden=true;
 $('tree').hidden=false;$('tree').scrollTop=0;
 selectTrail(nextSphere())
}
function selectTrail(id){
 const open=openSpheres(),won=ascentComplete(),s=spheres[id],t=teaching[id];
 if(!open.includes(id)&&!won)return;
 chosen=id;
 $('diagram').classList.toggle('veiled',!secretKnown);
 for(const i of readingOrder){
 const n=$('node'+i);
 n.hidden=i===11&&!secretKnown;
 n.disabled=!open.includes(i);
 n.classList.toggle('done',cleared.has(i));
 n.classList.toggle('available',!n.disabled);
 n.classList.toggle('selected',i===id);
 n.setAttribute('aria-pressed',String(i===id))
 }
 for(const line of $('paths').children)line.classList.toggle('near',line.dataset.pair.split(' ').includes(String(id)));
 $('hebrew').textContent=t.he;
 $('sphereTitle').textContent=s[0]+' · '+t.name;
 $('sphereMeta').textContent=trips[id].place;
 drawLineup(id);
 $('keeperName').textContent=s[2]+'  ·  '+trips[id].gift;
 $('ability').textContent=trips[id].tip;
 $('enterSphere').textContent=won?'▶ Пройти заново':cleared.size?'▶ Войти в '+trips[id].entry:'▶ На электричку';
 $('watchEnding').hidden=!won;
 $('treeStatus').textContent=won?'Венец достигнут':!cleared.size?'Все на платформе. Куда делся Слеер?':
 id===1?'После боя со Слеером поход закончится.':open.includes(1)?'Вершина открыта. Можно заглянуть в другие залы.':!cleared.has(6)?'Путь к вершине лежит через Тиферет.':'Для подъёма на вершину пройди Бину или Хохму.';
 $('treeCount').textContent='Древо Сфирот  ·  '+cleared.size+' из '+(secretKnown?11:10);
 const trail=$('trail');
 trail.replaceChildren();
 if(open.length>1)for(const i of open){
  const b=document.createElement('button');
  b.textContent=spheres[i][0];b.setAttribute('aria-pressed',String(i===id));
  b.onclick=()=>{selectTrail(i);trail.querySelector('[aria-pressed=true]').focus({preventScroll:true})};
  trail.append(b)
 }
}
function clearSphere(){
 cleared.add(branch);chosen=0;
 totals.kills+=player.kills;totals.seconds+=clock;
 saveTree();
 tone(330,1320,.65,.1,'triangle');
 if(ascentComplete())return playEnding();
 showTree();
 $('treeStatus').textContent='✦ Получено «'+trips[branch].gift+'». '+(nextSphere()===1?'Впереди финал.':'Выбери путь.')
}
function button(label,action,value='',cls=''){
 return '<button class="'+cls+'" data-action="'+action+'" data-value="'+value+'">'+label+'</button>'
}
function refs(ids){
 return '<footer>'+ids.map(k=>'<a target="_blank" rel="noopener noreferrer" href="'+library[k][2]+'">'+library[k][0]+' ↗</a>').join('')+'</footer>'
}
function openBook(tab){
 clearTouch();
 returnTo=mode;bookId=mode==='tree'?nextSphere():branch;
 keys.clear();drag=null;mode='study';document.exitPointerLock?.();
 for(const id of ['compass','bookBtn','touch','boss','objective','message','audioButtons','tree'])$(id).hidden=true;
 $('study').hidden=false;
 renderBook(tab)
}
function closeBook(){
 $('study').hidden=true;
 if(returnTo==='tree'){
 mode='tree';$('tree').hidden=false;return
 }
 $('audioButtons').hidden=false;resume()
}
function heading(eye,title){
 return '<small>'+eye+'</small><h2>'+title+'</h2>'
}
function chapterLinks(){
 return '<div class="chapterList">'+readingOrder.map(i=>button(spheres[i][0],'read',i,i===bookId?'current':'')).join('')+'</div>'
}
function readingPage(){
 const id=bookId,t=teaching[id],s=spheres[id],shadow=bookTab==='parable';
 const [x,y]=goldPoints[id],r=18;
 const portrait='<div class="medal" style="--zoom:'+10000/r+'%;--cx:'+(x-r/2)/(100-r)*100+'%;--cy:'+(y-r/3)/(100-r/1.5)*100+'%"></div>';
 const meta=s[0]+' &nbsp;·&nbsp; '+t.he+' &nbsp;·&nbsp; '+t.side;
 return chapterLinks()+portrait+heading(meta,shadow?t.shadow[1]:t.title)+
 (shadow?'<h3>'+s[2]+' · '+t.name+'</h3><p>'+t.story+'</p><h3>'+t.shadow[0]+' · Оболочка</h3><p>'+t.shadow[2]+'</p><blockquote>'+t.end+'</blockquote>'+button('Разобрать задачу','tab','exercise','brass')+refs(['graph','husk']):
 '<p class="lead">'+t.idea+'</p><p>'+t.text+'</p><p>'+t.link+'</p><blockquote>'+t.task+'</blockquote>'+button('Открыть притчу · '+s[2],'tab','parable','brass')+refs(t.refs))
}
function primerPage(){
 const c=primer[folio];
 let extra='';
 if(folio===1)extra='<div class="alphabet" dir="rtl">'+[...letters].map((l,i)=>button(l,'letter',i)).join('')+'</div><p id="demo"></p>';
 if(folio===2||folio===3)extra='<div class="demo">'+(folio===2?['Левый','Средний','Правый']:['С Кетер','С Даат']).map((s,i)=>button(s,'model',i)).join('')+'</div><p id="demo"></p>';
 return '<div class="chapterList">'+primer.map((_,i)=>button('Лист '+(i+1),'folio',i,folio===i?'current':'')).join('')+'</div>'+heading('Основы · '+(folio+1)+' / 6',c[0])+c.slice(1,5).map(p=>'<p>'+p+'</p>').join('')+extra+button(folio===5?'Перейти к Малхут →':'Следующий лист →',folio===5?'read':'folio',folio===5?10:folio+1,'brass')+refs(c[5])
}
function shuffle(a){
 const b=[...a];
 for(let i=b.length-1;i>0;i--){const j=floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
}
let reply=null;
function problem(){
 const id=bookId,t=teaching[id],review=bookTab==='review';
 let title=t.ask,options=t.answers,ok=t.ok;
 if(review){
 const labels=shuffle([id,...shuffle(readingOrder.filter(j=>j!==id)).slice(0,3)]);
 title='Какая сфира узнаётся в этом образе?';
 options=labels.map(i=>[spheres[i][0]+' · '+teaching[i].he,teaching[i].idea]);ok=labels.indexOf(id)
 }
 reply={ok,options,missed:false,done:false};
 return heading(review?'Повторение · '+(12-revisionIds.length)+' / 11':spheres[id][0]+' · '+t.he+' · '+t.name,title)+
 '<p class="lead">'+(review?t.title+' '+t.image+' · '+t.side:t.shadow[2])+'</p>'+
 '<div class="answers">'+options.map(([txt],i)=>button(txt,'answer',i)).join('')+'</div><div id="feedback" aria-live="polite"></div>'+
 (review?'':'<details><summary>Подсказка из главы</summary><p>'+t.idea+' '+t.link+'</p></details>')
}
const descent=[
 ['Желание вести людей в поход',[1]],['Мелькнул образ будущего пути',[2]],['Разобраны этапы маршрута',[3]],
 ['Открыть приглашение всем желающим',[4]],['Определить предел нагрузки',[5]],['Учесть силы отстающих при выборе тропы',[6]],
 ['Двигаться дальше вопреки препятствиям',[7]],['Признать помощь проводника',[8]],['Связаться с группой и довести решение до каждого',[9]],['Вся группа дошла до места',[10]]
];
let stepDown=0;
function relay(){
 if(stepDown===10)return heading('Эпизод II &nbsp; ✧ &nbsp; Конец связан с началом','Возвращение в Царство')+
 '<p class="lead">У входа в квартиру Ешки всё ещё лежат инструменты. На этот раз Миша перекрывает воду. Игорь меняет прокладку. Ешка поворачивает кран.</p><blockquote>Сначала тишина. Потом ровный шум воды.</blockquote><p>Ты прошёл от поступка к воле и обратно. Образ пламени и угля в «Сефер Йецира» связывает конец с началом. С какого дела начнётся твой следующий круг?</p>'+button('К Древу','close','','brass')+refs(['formation']);
 return heading('Нисхождение · '+(stepDown+1)+' / 10',descent[stepDown][0])+'<p>Выбери соответствующую сфиру. Проследи замысел от Венца до Царства.</p><div class="chapterList">'+[3,1,7,9,6,2,8,4,10,5].map(i=>i<=stepDown?'':button(spheres[i][0],'relay',i)).join('')+'</div><div id="feedback"></div>'
}
function renderBook(tab){
 bookTab=tab;
 const standalone=tab==='descent';
 $('tabs').hidden=standalone;
 const tabs={primer:'Основы',chapter:'Сфирот',parable:'Притчи',exercise:'Задача',excerpts:'Тексты',notes:'49 граней',lexicon:'Словарь',sources:'Источники',review:'Самопроверка'};
 if(ascentComplete())tabs.descent='Нисхождение';
 $('tabs').innerHTML=Object.entries(tabs).map(([v,k])=>button(k,'tab',v,v===tab?'current':'')).join('');
 $('closeStudy').textContent=returnTo==='tree'?'К Древу ×':'К игре ×';
 const leaf=$('leaf');
 if(tab==='review'){revisionIds=shuffle(readingOrder);correctCount=0;bookId=revisionIds[0]}
 if(tab==='descent')stepDown=0;
 leaf.innerHTML=tab==='notes'?notebook():tab==='excerpts'?closeReading():tab==='primer'?primerPage():tab==='lexicon'?heading('Справочник','Слова и образы')+glossary.map(([k,v])=>'<h3>'+k+'</h3><p>'+v+'</p>').join('')+refs(['formation','flow','repair','husk']):
 tab==='sources'?heading('Библиотека','Тексты и толкования')+'<p>Главы написаны как учебные пересказы. Ссылки открывают оригиналы, переводы и комментарии при наличии сети. Игровые соответствия и сюжетные примеры вынесены в притчи.</p>'+Object.values(library).map(([k,v,url])=>'<h3><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+k+' ↗</a></h3><p>'+v+'</p>').join(''):
 tab==='descent'?relay():['review','exercise'].includes(tab)?problem():readingPage();
 if(tab==='notes')attachNotes();
 const medal=leaf.querySelector('.medal');
 if(medal)medal.style.backgroundImage='url("'+atlas.src+'")';
 if($('demo'))studyAction(folio===1?'letter':'model',folio===2?1:0);
 leaf.scrollTop=0;leaf.focus({preventScroll:true})
}
function studyAction(action,v){
 const n=Number(v);
 if(action==='close')return closeBook();
 if(action==='tab')return renderBook(v);
 if(action==='pair'){pair=n;renderBook('notes');$('reflection').scrollIntoView({block:'nearest'});return}
 if(action==='passage'){passage=n;return renderBook('excerpts')}
 if(action==='folio'){folio=n;return renderBook('primer')}
 if(action==='read'){bookId=n;return renderBook(bookTab==='parable'?'parable':'chapter')}
 if(action==='letter'){
 const l=letters[n],mother={א:'воздух между водой и огнём',מ:'вода',ש:'огонь'}[l];
 $('demo').textContent=l+' · '+letterNames[n]+' · '+(mother?'Одна из трёх матерей — '+mother:'בגדכפרת'.includes(l)?'Одна из семи двойных':'Одна из двенадцати простых')
 }
 if(action==='model'){
 const ids=folio===2?[[3,5,8],[1,6,9,10],[2,4,7]][n]:[...(n?[2,3,11]:[1,2,3]),4,5,6,7,8,9,10];
 $('demo').textContent=ids.map(i=>spheres[i][0]).join(' · ')
 }
 if(action==='relay'){
 if(!descent[stepDown][1].includes(n)){$('feedback').textContent=teaching[n].idea;return}
 tone(260+stepDown*40,520+stepDown*40,.4,.06,'sine');stepDown++;$('leaf').innerHTML=relay()
 }
 if(action==='answer'&&!reply.done){
 const good=n===reply.ok,review=bookTab==='review';
 const b=$('leaf').querySelectorAll('.answers button')[n];
 b.classList.add(good?'right':'miss');b.disabled=true;
 if(!good)reply.missed=true;
 reply.done=good;
 let next='';
 if(good){
 tone(330,660,.35,.08,'sine');
 if(review&&!reply.missed)correctCount++;
 next=review?button('Дальше →','again','','brass'):button('К следующей главе →','read',readingOrder[(readingOrder.indexOf(bookId)+1)%11],'brass')
 }
 $('feedback').innerHTML='<p>'+(good?'Верно. ':'Подумай ещё. ')+reply.options[n][1]+'</p>'+next;
 $('feedback').scrollIntoView({block:'nearest'})
 }
 if(action==='again'){
 revisionIds.shift();
 bookId=revisionIds[0]||(returnTo==='tree'?nextSphere():branch);
 $('leaf').innerHTML=revisionIds.length?problem():heading('Самопроверка завершена',correctCount+' из 11 с первой попытки')+button('Повторить','tab','review')+button(returnTo==='tree'?'К Древу':'К игре','close');
 $('leaf').scrollTop=0
 }
}

let passage=0,pair=0;
function closeReading(){
 const [title,src,language,original,translation,comment,prompt]=passages[passage];
 return '<div class="chapterList">'+passages.map(([label],i)=>button(label,'passage',i,i===passage?'current':'')).join('')+'</div>'+
 heading('Медленное чтение · '+language,title)+
 '<h3>'+library[src][0]+'</h3><div class="original" dir="rtl" lang="'+(language==='Иврит'?'he':'arc')+'">'+original+'</div>'+
 '<p class="lead">'+translation+'</p><small>Рабочий перевод</small><p>'+comment+'</p><blockquote>'+prompt+'</blockquote>'+
 (passage===4?button('К началу →','passage',0):button('Далее →','passage',passage+1,'brass'))+refs([src])
}
function notebook(){
 const week=floor(pair/7),day=pair%7;
 let name=i=>spheres[i+4][0];
 let cells='<div id="matrix"><span>✧</span>';
 for(let day=0;day<7;day++)cells+='<span>'+teaching[day+4].he+'</span>';
 for(let i=0;i<7;i++){
 cells+='<span>'+name(i)+'</span>';
 for(let j=0;j<7;j++){
 const n=i*7+j;
 let marked=false;
 try{marked=!!localStorage.getItem('kapusta.note.'+n)}catch{}
 cells+=button(n+1,'pair',n,(n===pair?'current ':'')+(marked?'marked':''))
 }
 }
 return heading('Семь недель · упражнение '+(pair+1)+' / 49',name(day)+' внутри '+name(week))+
 '<p>В хасидском толковании счёта омера между Песахом и Шавуотом семь качеств рассматривают по семь раз. Строка задаёт главное качество недели, столбец — его внутренний оттенок дня.</p>'+
 cells+'</div><small>Неделя · '+name(week)+' &nbsp; / &nbsp; День · '+name(day)+'</small>'+
 '<blockquote>'+facets[week][day]+'</blockquote>'+
 '<label for="reflection">Моя запись</label><textarea rows="3" maxlength="4000" id="reflection" placeholder="Вспомни пример из своей жизни…"></textarea><p id="saved">Записи хранятся в этом браузере.</p>'+
 '<div class="demo">'+button('Обратить пару','pair',day*7+week)+button('Дальше →','pair',(pair+1)%49,'brass')+'</div>'+
 '<details><summary>Чем различаются две стороны?</summary><p>На второй день рассматривается мера внутри щедрости. Сколько можно дать? На восьмой день — щедрость внутри меры. Как отказать с заботой? Порядок меняет главный вопрос. Упражнения составлены для этой книги, они не ведут религиозный календарь.</p></details>'+refs(['omer'])
}
function attachNotes(){
 const area=$('reflection'),key='kapusta.note.'+pair;
 try{area.value=localStorage.getItem(key)||''}catch{$('saved').textContent='Хранилище браузера недоступно.'}
 area.oninput=()=>{
 try{
 if(area.value.trim())localStorage.setItem(key,area.value);else localStorage.removeItem(key);
 $('saved').textContent=area.value.trim()?'Сохранено в этом браузере.':'Запись удалена.';
 document.querySelector('#matrix .current').classList.toggle('marked',!!area.value.trim())
 }catch{$('saved').textContent='Не удалось сохранить запись в этом браузере.'}
 }
}

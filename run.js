'use strict';
const floors=['Подземный склад','Холодильный цех','Тронный зал','Арена Кожина'];
function arena(){
 const rows=Array(16).fill('###################');
 for(let i=3;i<=11;i++)rows[i]='###.............###';
 rows[4]=rows[10]='###..m.......a..###';
 return {rows,spawns:[]}
}
const perks=[
 ['Бронежилет','На 3 меньше урона от каждого удара',p=>p.armor+=3],
 ['Второе дыхание','+30 к максимуму здоровья и лечение на 50',p=>{p.maxHp+=30;p.hp=min(p.hp+50,p.maxHp)}],
 ['Тяжёлые пули','+1 к урону пистолета',p=>p.damage++],
 ['Брейк-данс','Рывок заряжается на 30% быстрее',p=>p.cooldown*=.7],
 ['Вампир','Каждая победа восстанавливает 5 здоровья',p=>p.drain+=5],
 ['Патронташ','+20 патронов сразу и +2 за каждого врага',p=>{p.ammo+=20;p.loot+=2}],
 ['Двойной темп','На 25% короче пауза между выстрелами',p=>p.delay*=.75],
 ['Стальной кулак','+3 к урону кулаком и тараном по боссу',p=>p.force+=3]
];
let best=0,offers=[];
try{best=Number(localStorage.getItem('kapusta.best'))||0}catch{}
function shuffle(list){
 for(let i=list.length-1;i>0;i--){
 const j=Math.floor(Math.random()*(i+1));
 [list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
function generate(){
 const grid=Array.from({length:16},()=>Array(19).fill('#'));
 // Connect all odd cells first, then open extra loops and rooms.
 function carve(x,y){
 grid[y][x]='.';
 for(const [dx,dy] of shuffle([[2,0],[-2,0],[0,2],[0,-2]])){
 if(y+dy>13||grid[y+dy]?.[x+dx]!=='#')continue;
 grid[y+dy/2][x+dx/2]='.';
 carve(x+dx,y+dy)
 }
 }
 carve(1,1);
 for(let y=1;y<=13;y++)for(let x=1;x<=17;x++){
 if((x+y)%2&&Math.random()<.24)grid[y][x]='.'
 }
 for(const [cx,cy] of [[4,4],[12,4],[14,10],[5,11]]){
 const x=cx+floor(Math.random()*2),y=cy+floor(Math.random()*2);
 for(let j=y-1;j<=y+1;j++)grid[j].fill('.',x-1,x+2)
 }
 grid[4].fill('.',1,10);grid[4][6]='D';
 grid[14].fill('.',2,18);grid[14][1]='E';
 const candidates=[];
 for(let y=1;y<=13;y++)for(let x=1;x<=17;x++){
 if(grid[y][x]==='.'&&hypot(x-2,y-4)>5)candidates.push([x,y])
 }
 shuffle(candidates);
 const key=candidates.splice(candidates.findIndex(([x,y])=>x>=13&&y<10),1)[0];
 grid[key[1]][key[0]]='K';
 for(const item of 'aaamm'){
 const [x,y]=candidates.pop();grid[y][x]=item
 }
 return {rows:grid.map(r=>r.join('')),key,spawns:[[5,4],...candidates.slice(0,7+player.stage*3)]}
}
function need(){return min(campaign?12:5,player.rank+1)}
function score(){return ((player.stage===10?1:player.stage-1)+(player.secret&&player.stage!==10?1:0))*500+player.kills*100+(mode==='win'?500:0)}
let selected=-1,readyAt=0;
function levelUp(){
 const p=player;p.xp-=need();p.rank++;
 mode='upgrade';keys.clear();drag=null;document.exitPointerLock?.();
 selected=-1;readyAt=performance.now()+900;
 $('confirmSkill').disabled=true;
 $('confirmSkill').textContent='Выбери навык';
 $('touch').hidden=$('objective').hidden=$('message').hidden=true;
 $('upgrade').hidden=false;
 $('rank').textContent=(p.rank-1)+' → '+p.rank;
 offers=shuffle(perks.filter(([name])=>p.skills.filter(n=>n===name).length<2)).slice(0,3);
 if(offers.length<3)offers.push(...perks.filter(skill=>!offers.includes(skill)&&![perks[0],perks[3],perks[6]].includes(skill)).slice(0,3-offers.length));
 $('choices').replaceChildren(...offers.map(([name,description],i)=>{
 const btn=document.createElement('button');
 btn.innerHTML='<strong>'+(i+1)+' · '+name+'</strong>'+description;
 btn.disabled=true;btn.setAttribute('aria-pressed','false');
 btn.onclick=()=>selectSkill(i);return btn
 }));
 setTimeout(()=>{
 if(mode==='upgrade')for(const btn of $('choices').children)btn.disabled=false
 },900);
 [392,494,587,784].forEach((hz,i)=>setTimeout(()=>tone(hz,hz,i===3?.48:.2,.075,'triangle'),i*105))
}
function selectSkill(i){
 if(mode!=='upgrade'||performance.now()<readyAt||!offers[i])return;
 selected=i;
 $('choices').children[i].focus({preventScroll:true});
 Array.from($('choices').children).forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)));
 $('confirmSkill').disabled=false;
 $('confirmSkill').textContent='Взять • '+offers[i][0];
 tone(560,740,.1)
}
function confirmSkill(){
 if(mode!=='upgrade'||selected<0||performance.now()<readyAt)return;
 choose(selected)
}
function choose(i){
 if(mode!=='upgrade'||!offers[i])return;
 const [name,,apply]=offers[i];
 apply(player);player.skills.push(name);$('upgrade').hidden=true;
 resume();say(name)
}

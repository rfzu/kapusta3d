'use strict';
const weapons=[
 {name:'Нож',damage:2,delay:.32,range:1.2,pitch:150,ammo:0},
 {name:'Пистолет',damage:1,delay:.19,range:12,pitch:240,ammo:30},
 {name:'Автомат',damage:1,delay:.1,range:14,pitch:180,ammo:42},
 {name:'Пулемёт',damage:2,delay:.075,range:15,pitch:110,ammo:64}
];
function placeWeapons(){
 const id=({1:1,3:2,5:3})[player.stage];
 if(id)objects.push({type:'weapon',id,x:id===1?4.45:8.5,y:4.5});
 if([2,4,6,8].includes(player.stage)&&!dictator)
 objects.push({type:'power',x:8.5,y:4.5})
}
function activeWeapon(){
 return player.ammo?player.weapon:0
}
function takeWeapon(id){
 player.weapon=max(player.weapon,id);
 player.ammo+=weapons[id].ammo;
 kick=shot=0;say(weapons[id].name+' • +'+weapons[id].ammo+' патронов')
}
function drawPickup(o){
 const r=(...args)=>box(ctx,...args);
 ctx.translate(0,-19+sin(clock*4)*2);
 const hue=o.type==='power'?'#ff8b38':'#ffdd52';
 r(hue,-17,7,34,2);r('#fff7ab',-11,7,22,1);
 if(o.type==='power'){
 r('#491c25',-11,-13,22,19);r(hue,-10,-12,20,17);ctx.fillStyle='#280e17';
 ctx.font='900 11px Arial';ctx.textAlign='center';ctx.fillText('×2',0,1);return
 }
 const len=[0,12,17,20][o.id];
 r('#0c0a19',-len,-10,len*2,8);r('#7987a1',-len,-9,len*2,3);
 r('#e5f1ff',-len,-9,len*2-2,1);r('#131528',-8,-4,6,10);r('#a76635',-7,-3,4,8);
 r('#0a0c1a',len-2,-9,4,5);r('#0b0e1e',-9,-12,4,3);
 if(o.id===2){r('#bb6b33',-22,-10,11,8);r('#0e1120',1,-3,6,9);r('#af5b27',6,-8,8,5)}
 if(o.id===3){r('#404e35',-17,-5,9,10);r('#272d39',-10,-14,16,6);for(let n=0;n<6;n++)r('#ffc645',n*3-5,-4,2,7)}
}
function drawWeapon(){
 const id=activeWeapon(),attack=kick/.11,flash=attack>.65;
 const r=(...args)=>box(ctx,...args);
 ctx.save();
 ctx.translate(floor(w/2+sin(step)*5),h+floor(abs(cos(step))*4+boost*20));
 const scale=touchUI?min(3,w/75):3;ctx.scale(scale,scale);
 if(!id){
 ctx.translate(min(w/12,29)-attack*24,-attack*11);
 ctx.rotate(-.29-attack*.58);
 r('#0a0c17',-3,-25,7,31);r('#4b382b',-2,-16,5,14);
 for(let y=-15;y<-4;y+=3)r('#987555',-2,y,4,1);
 r('#171827',-7,-20,15,4);r('#8394ad',-6,-20,13,1);
 for(let i=0;i<20;i++){
 const width=min(6,1+floor(i*.56));
 r('#101222',3-width,i-41,width+2,1);r('#7792ad',4-width,i-41,width,1);
 r('#e4faff',4-width,i-41,1,1)
 }
 r('#382337',-6,-13,12,16);r('#b66c43',-5,-12,9,14);
 for(let i=0;i<4;i++)r('#eda971',-6,-12+i*3,8,2);
 ctx.restore();return
 }
 ctx.translate(0,attack*4);
 r('#11111a',-14,-9,28,10);r('#845034',-10,-12,20,12);r('#d69258',-9,-10,18,8);
 if(flash){
 ctx.save();ctx.translate(0,id===1?-31:-36);
 r('#ff8c17',-6,-6,12,12);r('#fff494',-3,-12,6,18);r('#ffffcc',-9,-2,18,3);
 ctx.restore()
 }
 r('#080914',-4,-28,8,14);
 if(id===1){
 r('#090912',-6,-25,12,25);r('#777e89',-5,-24,10,14);r('#bbbfc6',-4,-25,8,4);r('#313441',-4,-21,8,10);r('#10131b',-3,-19,6,8);r('#080812',-1,-27,2,4);
 for(const n of [-4,2])r('#b8ff6a',n,-22,2,1)
 }else{
 r('#080c12',-3,-33,6,15);r('#7a8791',-2,-32,1,12);
 r('#181e28',-1,-36,2,4);r('#ff5454',-1,-36,2,1);
 for(let i=0;i<10;i++){
 const a=5+floor(i*(id===2 ? .55 : 1.05)),y=-26+i*3;
 r('#0a1019',-a-1,y,2*a+2,4);r(id===2?'#8f4325':'#3e4e41',-a,y,2*a,3);
 r(id===2?'#ed9352':'#9baf97',-a,y,2,3);
 r('#262e3e',-a+3,y,2*a-6,3);r('#677280',-a+3,y,1,3)
 }
 r('#121925',-6,-22,12,6);r('#73828b',-6,-22,12,1);
 for(const x of [-5,3])r('#dfec9c',x,-21,2,2);
 if(id===3){
 r('#1a231e',-24,-10,13,11);
 for(let i=0;i<6;i++){const x=-24+i*3,y=-15+floor((i-3)**2/3);
 r('#49271b',x,y,3,8);r('#eeb852',x,y,2,7);r('#fff2a1',x,y,2,1)}
 }
 }
 ctx.restore()
}

'use strict';

function arena(){
 const rows=Array(16).fill('###################');
 for(let i=3;i<=11;i++)rows[i]='###.............###';
 rows[4]=rows[10]='###..m.......a..###';
 return {rows,spawns:[]}
}
let best=0;
try{best=Number(localStorage.getItem('kapusta.best'))||0}catch{}
function score(){return ((player.stage===10?1:player.stage-1)+(player.secret&&player.stage!==10?1:0))*500+player.kills*100+(mode==='win'?500:0)}

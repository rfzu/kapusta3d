"""Exercise alternate routes, checkpoints and all three endings of episode IV."""
from pathlib import Path
from playwright.sync_api import sync_playwright

walk = """([route,stop])=>{
 const p=player,history=[],seen=[];
 const dist=o=>hypot(o.x-p.x,o.y-p.y);
 let phase='';
 for(let tick=0;tick<12000;tick++){
   const v=city.voeslav;
   if(!clear(v.x,v.y))throw Error('companion inside a wall');
   if((tile(47,22)==='S')===banquetReady())throw Error('incorrect banquet gate');
   if(mode==='movie'&&film.id!=='blackout'){
     seen.push(film.id);
     if(seen.length>2)throw Error('repeated scene');
     if(film.id==='igorSolo'&&(city.king||!objects.some(o=>o.type==='fir'&&o.hp===1)))throw Error('wrong solo encounter');
     if(route==='door'||film.id==='newYear')break;
     while(film)renderClip(.25);
     continue
   }
   if(city.gifts!==0&&city.gifts!==4)throw Error('partly destroyed gift pile');
   if(city.gifts&&(!city.ikonostas||city.ikonostas.hp>0&&tile(47,22)!=='S'))throw Error('missing gift boss or early gate');
   const now=[city.gifts,city.bottles,city.gosha.hp<=0,city.lina.hp<=0,city.ikonostas?.hp<=0,v.joined,v.arrived,city.burned,city.encore].join('/');
   if(now!==phase){
     phase=now;
     history.push([now,p.hp,p.weapon,p.ammo,holidayMood()]);
     world();map();panel()
   }
   if(mode!=='playing'||(route==='garage'&&canInvite())||(stop&&(route==='lina'?city.lina.hp===0:city.gifts===city.giftCount)))break;
   keys.clear();
   const aim=o=>p.a=Math.atan2(o.y-p.y,o.x-p.x);
   const nearby=objects.filter(o=>o.hp>0&&dist(o)<(activeWeapon()?10:1.15)&&visible(o))
    .sort((a,b)=>dist(a)-dist(b));
   const enemy=nearby.find(o=>!o.sabotage);
   if(!city.entrance&&p.weapon===3)throw Error('machine gun before Igor’s hall');
   // Step off the center line to collect the gun in either version of the hall.
   const pickup=objects.find(o=>o.type==='weapon'&&o.id>p.weapon&&
      (dist(o)<1.6||city.entrance&&o.id===3)&&visible(o));
   const drink=route==='drink';
   const item=nearby.find(o=>o.sabotage&&!(o.type==='bottle'&&drink));
   if(!city.encore){
     if(!pickup&&(enemy||item)){
       aim(enemy||item);
       // When saving every bottle to drink, avoid shooting one in front of an enemy.
       if(drink&&aimTarget(weapons[activeWeapon()].range)?.type==='bottle'){
         aim(city.guidance.arrow);keys.add('KeyW')
       }else keys.add('Space')
     }else{
       const turnSouth=drink&&city.out&&p.x>15&&!city.gifts&&!city.bottles&&p.y<=23;
       const first=route==='lina'&&city.lina.hp>0;
       const next=route==='garage'?cityRoute(v).arrow:first?cityRoute(city.lina).arrow:city.guidance.arrow;
       aim(pickup||(turnSouth?{x:p.x,y:26}:next));
       keys.add('KeyW')
     }
   }
   update(1/60)
 }
 keys.clear();
 return [mode,history,p.x,p.y,city.guidance,city.drinks,seen]
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for file,mobile in [('index.html',False),('Kapusta3D.html',True)]:
        page=browser.new_page(viewport={'width':844,'height':390} if mobile else {'width':1200,'height':800},
                              is_mobile=mobile,has_touch=mobile)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(Path(__file__).with_name(file).resolve().as_uri())
        page.set_default_timeout(5000)
        if mobile:
            page.tap('#grinchButton')
            page.tap('#mapBtn')
            assert page.evaluate('showMap')
            page.tap('#mapBtn')
            page.tap('#pauseBtn')
            page.tap('#start')
        else:
            page.click('#grinchButton')
        page.wait_for_function("mode==='playing'")
        assert page.evaluate("""city.grinch && mode==='playing' && !activeWeapon() &&
            tile(37,22)==='D' && tile(47,22)==='S' && holidayMood()==='100%' &&
            city.labels.some(label=>label[2]==='ЛОФТ') &&
            objects.filter(o=>o.type==='weapon'&&o.id===3).length===1 &&
            objects.some(o=>o.type==='weapon'&&o.id===3&&o.x>=50&&o.x<58&&o.y>=15&&o.y<30) &&
            city.gosha.hp>0 && !city.ikonostas && city.giftCount===4 && objects.filter(o=>o.type==='gift').length===1 &&
            winterImages.ikonostas.naturalWidth===1792 && objects.every(o=>o.type==='street'||clear(o.x,o.y))""")
        page.wait_for_function("!winterSong.paused && winterSong.currentTime>.1 && winterSong.readyState>=2")
        assert page.evaluate("winterSong.loop && Math.abs(winterSong.duration-60)<.1 && !track")
        assert page.evaluate("winterSong.src.startsWith('data:audio/mpeg;base64,')")==mobile
        page.keyboard.press('n')
        assert page.evaluate("winterSong.paused && !musicOn")
        page.keyboard.press('n')
        page.wait_for_function("!winterSong.paused && musicOn")
        page.evaluate("()=>finish('paused')")
        page.wait_for_function("winterSong.paused")
        page.click('#start')
        page.wait_for_function("!winterSong.paused")
        # Walk into bottles, allow the clip to play, and retry from the pre-blackout save.
        blackout=page.evaluate(walk,['drink',False])
        # The route can take Misha past cabbage. Count consecutive drinks, not the lifetime total.
        assert blackout[0]=='movie' and blackout[5]>=3,blackout
        assert page.evaluate("city.streak===3 && film.id==='blackout' && city.checkpoint.progress.streak<3")
        saved=page.evaluate("city.checkpoint.progress")
        page.evaluate("()=>{renderClip(3);renderClip(2.5);renderClip(3)}")
        assert page.evaluate("mode==='lost' && $('episode').textContent.includes('Опьянение')")
        page.click('#grinchButton')
        assert page.evaluate('city.out && city.gosha===objects.find(o=>o.name==="Гоша")')
        assert page.evaluate('[city.streak,city.drinks,city.bottles]')==[saved['streak'],saved['drinks'],saved['bottles']]
        page.evaluate("()=>finish('paused')")
        page.click('#grinchButton')
        if not mobile:
            # Visit the garage, walk right past Voeslav, and continue solo.
            page.evaluate(walk,['garage',False])
            assert page.evaluate("""()=>{
              if(!canInvite())return false;
              player.a=Math.atan2(city.voeslav.y-player.y,city.voeslav.x-player.x);
              keys.add('KeyW');
              for(let i=0;i<42;i++)update(1/60);
              keys.clear();
              return canInvite() && !city.voeslav.joined
            }""")
        route='lina' if mobile else 'gifts'
        before=page.evaluate(walk,[route,True])
        print(file,route,before[0],before[1][-1])
        assert before[0]=='playing' and page.evaluate("city.out && city.checkpoint"), before
        assert page.evaluate("tile(47,22)==='S'")
        assert page.evaluate("city.lina.hp===0 && city.gifts<4" if mobile else "city.gifts===4 && city.lina.hp>0")
        if not mobile:
            assert page.evaluate("""city.ikonostas.hp===city.ikonostas.maxHp && cityActiveBoss()===city.ikonostas &&
                grinchGoal().name==='Иконостас' && !objects.some(o=>o.type==='gift')""")
        mood=page.evaluate("holidayMood()")
        page.evaluate("()=>finish('lost')")
        page.click('#grinchButton')
        assert page.evaluate("player.hp===100 && holidayMood()") == mood
        if not mobile:
            assert page.evaluate("""city.ikonostas===objects.find(o=>o.name==='Иконостас') &&
                city.ikonostas.hp===36 && city.gifts===4 && !banquetReady()""")
        result=page.evaluate(walk,[route,False])
        print(file,result[0],result[1][-1])
        assert result[0]=='win' and result[6]==['igorSolo','archiveInvite'],result
        assert page.evaluate("""city.burned && city.gosha.hp===0 && city.ikonostas.hp===0 && city.lina.hp===0 && city.king.hp===0 && holidayMood()==='0%' &&
              $('replayNewYear').hidden && city.gifts===4 && city.bottles===8 && player.weapon===3 && !city.voeslav.arrived &&
              city.king.name==='Игорь' && !city.king.distractedUntil && !city.voeslav.joined && city.entrance==='solo' &&
              $('episode').textContent.includes('Одно непрочитанное')""")
        page.click('#cityButton')
        page.wait_for_function("mode==='playing'")
        assert page.evaluate("mode==='playing' && city && !city.grinch && city.kolos.hp>0")
        page.evaluate("()=>finish('paused')")
        page.click('#grinchButton')
        assert page.evaluate("city.grinch && !city.checkpoint && holidayMood()==='100%'")
        recruited=page.evaluate(walk,['garage',False])
        page.wait_for_selector('#invite',state='visible')
        assert page.evaluate("canInvite() && !city.voeslav.joined"),recruited
        assert page.evaluate("""$('message').hidden ||
            $('invite').getBoundingClientRect().bottom <= $('message').getBoundingClientRect().top""")
        if mobile:
            page.tap('#invite')
        else:
            page.keyboard.press('e')
        assert page.evaluate("city.voeslav.joined && !city.voeslav.arrived && !canInvite() && !objects.some(o=>o.type==='fir')"),recruited
        page.evaluate("()=>finish('lost')")
        page.click('#grinchButton')
        assert page.evaluate("""city.voeslav.joined && city.voeslav===objects.find(o=>o.type==='voeslav') &&
          objects.filter(o=>o.type==='voeslav').length===1 && !city.voeslav.arrived""")
        # In a quiet garage, isolate ally actions from the player's weapon.
        assert page.evaluate("""()=>{
          const v=city.voeslav,at=(x,y)=>({x:v.x+x,y:v.y+y});
          const gift={...at(.6,0),type:'gift',hp:1,sabotage:true};
          const bottle={...at(0,.7),type:'bottle',hp:1,sabotage:true};
          objects.push(gift,bottle);
          const giftStart=city.gifts,bottleStart=city.bottles;
          for(let i=0;i<140;i++){clock+=1/60;updateVoeslav(1/60)}
          if(!gift.sabotage||bottle.sabotage||city.ikonostas)return false;
          sabotage(bottle,true);
          if(city.gifts!==giftStart||city.bottles!==bottleStart+1||city.streak||city.drinks)return false;
          const mobs=[cabbageGuard(v.x+.4,v.y),cabbageGuard(v.x,v.y+.5)];
          objects.push(...mobs);
          clock+=6;updateVoeslav(1/60);
          if(v.speech!==clock+60||!mobs.every(o=>o.distractedUntil===clock+3))return false;
          clock+=4;updateVoeslav(1/60);
          if(!mobs.some(o=>o.hp<o.maxHp))return false;
          // Force a large separation and check that recovery uses a walkable position.
          player.x=16.5;player.y=22.5;
          updateVoeslav(1/60);
          return clear(v.x,v.y)&&hypot(player.x-v.x,player.y-v.y)<4
        }""")
        # Roll back the isolated test objects and play with the recruited companion.
        page.evaluate("()=>finish('lost')")
        page.click('#grinchButton')
        entry=page.evaluate(walk,['door',False])
        assert entry[0]=='movie' and entry[6]==['kozhinDuo'],entry
        assert page.evaluate("""player.weapon<3 && $('chapter').textContent.startsWith('ЛОФТ') &&
            $('speaker').textContent==='Кожин' && $('caption').textContent.includes('не позволю звать Воеслава') &&
            city.king.kozhin && city.king.name==='Кожин' && city.king.maxHp===108 && !city.burned &&
            holidayMood()==='25%' &&
            !objects.some(o=>o.type==='fir'||o.type==='fire'||o.name==='Игорь')""")
        page.evaluate("()=>{renderClip(3);renderClip(2);renderClip(2)}")
        if mobile:
            page.tap('#skip')
        else:
            page.keyboard.press('Enter')
        assert page.evaluate("""()=>{
          if(mode!=='playing'||city.entrance!=='duo'||!city.voeslav.arrived)return false;
          const k=city.king;
          if(grinchGoal().name!=='Кожин'||cityActiveBoss()!==k)return false;
          k.cool=.3;update(1/60);world();map();
          if(k.aim===undefined)return false;
          k.cool=.01;update(1/60);world();
          const volley=round=>objects.filter(o=>o.type==='bullet'&&o.cabbage&&o.round===round);
          if(volley(0).length!==3)return false;
          k.hp=k.maxHp/2;update(1/60);
          if(!k.second||k.distractedUntil!==clock+10||k.distractedUntil!==city.voeslav.talkingUntil)return false;
          clock=k.distractedUntil+.01;
          k.cool=.01;update(1/60);
          return volley(1).length===5
        }""")
        page.evaluate("()=>finish('lost')")
        page.click('#grinchButton')
        assert page.evaluate("""mode==='playing' && city.entrance==='duo' && city.voeslav.arrived && !canInvite() &&
           city.king===objects.find(o=>o.kozhin) && city.king.hp===city.king.maxHp && grinchGoal().name==='Кожин' &&
           !objects.some(o=>o.type==='fir'||o.name==='Игорь'||o.type==='bullet')""")
        duo=page.evaluate(walk,['duo',False])
        print(file,'duo',duo[0],duo[1][-1])
        assert duo[0]=='movie' and duo[6]==['newYear'],duo
        assert page.evaluate("""()=>{
          renderClip(5.9-film.time);
          if(screen.canvas.width<960||!screen.imageSmoothingEnabled)return false;
          if($('caption').textContent!=='Мир!'||holidayMood()!=='0%')return false;
          renderClip(midnight-.5-film.time);
          if($('caption').textContent!=='Один!')return false;
          renderClip(.6);
          if(holidayMood()!=='100%'||!$('cinema').classList.contains('dancing'))return false;
          // The dancers enter at 12.75 s and stay for 14.5 s, including on replay.
          renderClip(12.75-film.time);
          for(let n=0;n<115;n++)renderClip(.125);
          if(film?.id!=='newYear'||film.time!==27.125||mode!=='movie')return false;
          renderClip(.125);
          return mode==='win'&&!$('replayNewYear').hidden
        }""")
        assert page.evaluate("""!city.burned && city.king.kozhin && city.gosha.hp===0 && city.ikonostas.hp===0 && city.lina.hp===0 && city.king.hp===0 && holidayMood()==='100%' &&
              city.gifts===4 && city.bottles===8 && player.weapon===3 && city.voeslav.arrived && city.king.distractedUntil>0 &&
              city.voeslav.joined && city.checkpoint.objects.some(o=>o.arrived) &&
              $('episode').textContent.includes('Новый год состоялся') && $('story').textContent.includes('Все помирились')""")
        page.click('#replayNewYear')
        assert page.evaluate("mode==='movie' && film.id==='newYear' && !$('cinema').classList.contains('dancing')")
        page.evaluate("()=>renderClip(midnight-.7-film.time)")
        page.wait_for_function("!winterSong.seeking && winterSong.volume<.1 && !winterSong.paused")
        page.wait_for_function("film && film.time>=midnight && winterSong.volume>.4")
        assert page.evaluate("Math.abs(winterSong.currentTime-(midnightCue+film.time-midnight))<.25 && !track")
        page.evaluate("()=>renderClip(24-film.time)")
        page.wait_for_function("film?.time>=24 && !winterSong.seeking && Math.abs(winterSong.currentTime-(midnightCue+film.time-midnight))<.25")
        if mobile:
            page.tap('#skip')
        else:
            page.keyboard.press('Enter')
        page.wait_for_function("winterSong.paused")
        assert page.evaluate("mode==='win' && holidayMood()==='100%' && !$('menu').hidden")
        page.click('#grinchButton')
        assert page.evaluate("$('replayNewYear').hidden && !$('cinema').classList.contains('newYear')")
        # A retry starts at the shop encounter, with the live boss linked to the saved actor.
        assert page.evaluate("""()=>{
          objects=objects.filter(o=>o.type!=='cabbage');
          city.out=true;
          Object.assign(player,{x:24.5,y:32.3,a:PI/2});
          update(1/60);
          return city.gosha===cityActiveBoss() && grinchGoal().name==='Гоша' &&
            city.checkpoint?.objects.some(o=>o.name==='Гоша'&&o.active)
        }""")
        page.evaluate("()=>finish('lost')")
        page.click('#grinchButton')
        assert page.evaluate("""()=>{
          const b=city.gosha;
          if(!b.active||b!==objects.find(o=>o.name==='Гоша')||!inWineShop())return false;
          // Bounce off the right shelf, then stop at the shelf across the aisle.
          const probe={type:'bullet',x:25.85,y:33.5,vx:5,vy:0,fired:clock};
          moveCork(probe,.05);
          if(!probe.bounced||probe.vx!==-5||solid(probe.x,probe.y))return false;
          for(let i=0;i<20&&probe.type==='bullet';i++)moveCork(probe,.05);
          if(probe.type!=='spent')return false;
          const corks=()=>objects.filter(o=>o.type==='bullet'&&o.cork);
          b.cool=.3;update(1/60);world();
          if(!b.aim)return false;
          b.cool=.01;update(1/60);world();
          if(corks().length!==1)return false;
          for(let i=0;i<42;i++)update(1/60);
          if(player.hp!==89||city.drinks||city.streak||city.bottles)return false;
          b.hp=b.maxHp/2;b.cool=.3;update(1/60);b.cool=.01;update(1/60);
          if(!b.second||corks().length!==3)return false;
          knockOut(b);
          return !corks().length&&player.hp===100&&!banquetReady()&&
            city.checkpoint.objects.some(o=>o.name==='Гоша'&&o.hp===0)
        }""")
        page.evaluate("()=>finish('paused')")
        page.click('#grinchButton')
        # A knife breaks the whole pile. Check both character poses, the open web and a dash escape.
        assert page.evaluate("""()=>{
          const pile=objects.find(o=>o.type==='gift');
          const p=player;
          objects=objects.filter(o=>o.type!=='cabbage');
          Object.assign(p,{x:pile.x,y:pile.y+1,a:-PI/2});
          city.out=true;
          if(activeWeapon()||aimTarget(weapons[0].range)!==pile)return false;
          fire();sabotage(pile);
          const boss=city.ikonostas;
          if(!boss||city.gifts!==4||!clear(boss.x,boss.y)||!visible(boss)||
            objects.filter(o=>o.name==='Иконостас').length!==1)return false;
          const tickUntil=fn=>{
            for(let i=0;i<130&&!fn();i++)update(1/60);
            world();return !!fn()
          };
          if(!tickUntil(()=>boss.aim)||!tickUntil(()=>objects.some(o=>o.web))||
             !tickUntil(()=>p.webUntil>clock)||p.webUntil!==clock+1.15||p.hp!==91)return false;
          const x=p.x,y=p.y;
          keys.add('KeyD');update(1/60);keys.clear();
          const speed=hypot(p.x-x,p.y-y)*60;
          if(speed<2||speed>2.5)return false;
          rush();
          if(!dash||p.webUntil>clock)return false;
          // Check both bosses are required, even after every bottle and gift is gone.
          knockOut(city.lina);
          for(const bottle of objects.filter(o=>o.type==='bottle'))sabotage(bottle);
          if(banquetReady())return false;
          knockOut(boss);
          if(banquetReady()||tile(47,22)!=='S'||grinchGoal().name!=='Гоша')return false;
          knockOut(city.gosha);
          return banquetReady()&&tile(47,22)==='.'&&!objects.some(o=>o.type==='bullet'&&o.web)
        }""")
        page.evaluate("()=>finish('paused')")
        page.click('#grinchButton')
        # Isolate the snack rule, including drinking again after the old timeout.
        assert page.evaluate("""()=>{
          const bottles=objects.filter(o=>o.type==='bottle');
          sabotage(bottles[0],true);sabotage(bottles[1],true);sabotage(bottles[2]);
          clock+=60;guideGrinch();
          if(!city.drunk||city.streak!==2)return false;
          const snack=objects.find(o=>o.type==='leaf');
          player.x=snack.x;player.y=snack.y;update(1/60);
          if(city.drunk||city.streak!==0||snack.type!=='taken')return false;
          sabotage(bottles[3],true);
          if(mode!=='playing'||city.streak!==1||city.drinks!==3||city.bottles!==4)return false;
          sabotage(bottles[4],true);
          if(mode!=='playing'||city.streak!==2)return false;
          sabotage(bottles[5],true);
          return mode==='movie'&&film.id==='blackout'&&city.streak===3
        }""")
        page.evaluate("()=>endClip()")
        page.click('#treeButton')
        page.click('#backTree')
        page.click('#start')
        page.wait_for_function("winterSong.paused && !assaultSong.paused && assaultSong.currentTime>.1 && !track")
        assert page.evaluate("mode==='playing' && !city && !branch && player.stage===1")
        assert not errors,errors
        page.close()
    browser.close()

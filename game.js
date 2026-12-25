(() => {
  'use strict';
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const screen = document.querySelector('#screen');
  const playBtn = document.querySelector('#playBtn');
  const soundBtn = document.querySelector('#soundBtn');
  const screenTitle = document.querySelector('#screenTitle');
  const screenCopy = document.querySelector('#screenCopy');
  const playLabel = document.querySelector('#playLabel');
  const startHint = document.querySelector('#startHint');
  const hud = document.querySelector('#hud');
  const healthFill = document.querySelector('#healthFill');
  const enemyText = document.querySelector('#enemyText');
  const scoreText = document.querySelector('#scoreText');
  const missionText = document.querySelector('#missionText');
  const toast = document.querySelector('#toast');
  const W = 960, H = 540, GROUND = 441;
  const keys = Object.create(null);
  const colors = { ink:'#1d3434', deep:'#263d3b', green:'#4c8065', shirt:'#57916f', shade:'#39664f', cream:'#f6ebd5', skin:'#c98d68', orange:'#e47a46', red:'#ad5543', denim:'#263841', denim2:'#344a4a', gold:'#f0b26e' };
  const game = { started:false, over:false, won:false, time:0, camera:0, score:0, kills:0, lives:100, enemies:[], particles:[], helpers:[], cat:null, attack:0, cooldown:0, catWait:0, invuln:0, shake:0, flash:0, audio:false, sound:false, audioCtx:null, last:0, levelEnd:2740, noticeTimer:0, hasHelp:[], tutorial:0 };
  const hero = { x:115, y:GROUND, vx:0, facing:1, walking:0, punch:0, bob:0 };
  const enemyStarts = [490, 835, 1265, 1680, 2080, 2420];
  const rand = (a,b) => a + Math.random() * (b-a);
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const roundRect = (c,x,y,w,h,r,fill,stroke) => { c.beginPath(); c.roundRect(x,y,w,h,r); if(fill){c.fillStyle=fill;c.fill()} if(stroke){c.strokeStyle=stroke;c.stroke()} };
  function reset(){
    game.started=true; game.over=false; game.won=false; game.time=0; game.camera=0; game.score=0; game.kills=0; game.lives=100; game.enemies=[]; game.particles=[]; game.helpers=[]; game.cat=null; game.attack=0; game.cooldown=0; game.catWait=0; game.invuln=0; game.shake=0; game.flash=0; game.hasHelp=[];
    hero.x=115; hero.y=GROUND; hero.vx=0; hero.facing=1; hero.walking=0; hero.punch=0; hero.bob=0;
    enemyStarts.forEach((x,i)=>game.enemies.push({x,y:GROUND,health:i===5?2:1,max:i===5?2:1,kind:i===5?'boss':'punk',active:false,dead:false,hit:0,attack:rand(.4,1.7),facing:-1,bob:rand(0,6),id:i}));
    game.helpers=[{x:1110,used:false,kind:'abuela'},{x:1940,used:false,kind:'vendor'}];
    screen.classList.add('hidden'); hud.setAttribute('aria-hidden','false'); showToast('¡VAMOS, MATEO!'); updateHud();
  }
  function end(won){ game.over=true;game.won=won;game.started=false;screen.classList.remove('hidden');hud.setAttribute('aria-hidden','true');screenTitle.innerHTML=won?'THE BLOCK<br><em>IS OURS</em>':'TAKE A<br><em>BREATHER</em>';screenCopy.innerHTML=won?'The neighborhood is safe again.<br>Nube says you did pretty good.':'Even barrio heroes need a minute.<br>Your people are still right here.';playLabel.textContent=won?'RUN IT BACK':'TRY AGAIN';startHint.textContent='PRESS ENTER OR TAP TO PLAY'; }
  function showToast(text){toast.textContent=text;toast.classList.add('show');game.noticeTimer=1.8}
  function updateHud(){healthFill.style.width=`${game.lives}%`;enemyText.textContent=`${game.kills} / ${enemyStarts.length} troublemakers`;scoreText.textContent=String(game.score).padStart(4,'0');missionText.textContent=game.kills===enemyStarts.length?'Get home safe':'Clear the block'}
  function playTone(freq=250,dur=.08,type='triangle',vol=.035){ if(!game.sound)return; try{game.audioCtx ||= new (window.AudioContext||window.webkitAudioContext)(); if(game.audioCtx.state==='suspended')game.audioCtx.resume();const o=game.audioCtx.createOscillator(),g=game.audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.001,game.audioCtx.currentTime+dur);o.connect(g);g.connect(game.audioCtx.destination);o.start();o.stop(game.audioCtx.currentTime+dur)}catch(e){} }
  function startPunch(){ if(!game.started||game.over||game.cooldown>0)return;hero.punch=.24;game.attack=.23;game.cooldown=.34;playTone(165,.09,'sawtooth',.035); }
  function callCat(){if(!game.started||game.over||game.cat||game.catWait>0)return;game.cat={x:hero.x+hero.facing*28,y:GROUND-20,vx:hero.facing*390,life:1.6,dir:hero.facing};game.catWait=1.9;playTone(560,.12,'sine',.035);showToast('¡NUBE, A LA CARGA!')}
  function input(action,on){ if(action==='punch'&&on)startPunch();if(action==='cat'&&on)callCat();if(action==='left')keys.ArrowLeft=on;if(action==='right')keys.ArrowRight=on; }
  playBtn.addEventListener('click',()=>{if(game.over||!game.started)reset()});
  soundBtn.addEventListener('click',()=>{game.sound=!game.sound;soundBtn.innerHTML=`<span class="sound-icon">${game.sound?'♫':'♪'}</span><span class="sound-label">SOUND ${game.sound?'ON':'OFF'}</span>`;if(game.sound)playTone(420,.09)});
  window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight',' ','f','F','Enter'].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key===' '||e.key==='j'||e.key==='J')startPunch();if(e.key==='f'||e.key==='F'||e.key==='k'||e.key==='K')callCat();if(e.key==='Enter'&&(!game.started||game.over))reset()});
  window.addEventListener('keyup',e=>{keys[e.key]=false});
  document.querySelectorAll('.mobile-controls button').forEach(b=>{const a=b.dataset.action;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);input(a,true)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>input(a,false))});
  function drawSky(){
    const g=ctx.createLinearGradient(0,0,0,GROUND);g.addColorStop(0,'#efb779');g.addColorStop(.57,'#f1c58c');g.addColorStop(1,'#e9bd83');ctx.fillStyle=g;ctx.fillRect(0,0,W,GROUND);
    ctx.save();ctx.globalAlpha=.2;ctx.fillStyle='#fff1ce';ctx.beginPath();ctx.arc(786,113,51,0,Math.PI*2);ctx.fill();ctx.restore();
    // distant green hills and rooftop skyline
    ctx.fillStyle='#87916c';ctx.beginPath();ctx.moveTo(0,286);ctx.quadraticCurveTo(170,210,345,278);ctx.quadraticCurveTo(520,220,705,278);ctx.quadraticCurveTo(830,226,960,270);ctx.lineTo(960,380);ctx.lineTo(0,380);ctx.fill();
    ctx.fillStyle='#c9815c';ctx.fillRect(0,307,960,90);
    for(let i=0;i<10;i++){let x=((i*137-game.camera*.22)%1200+1200)%1200-120;let y=291+((i*17)%31);ctx.fillStyle=i%2?'#9d765d':'#b06c55';ctx.fillRect(x,y,78,104);ctx.fillStyle='#f1bd79';for(let j=0;j<3;j++){ctx.fillRect(x+13+j*21,y+20,10,18);ctx.fillStyle='#f1bd79'}}
    // far mountains are redrawn stable; soft skyline ledge
    ctx.fillStyle='#efcf9d';ctx.fillRect(0,367,W,28);
  }
  function drawBuilding(x,y,w,h,base,accent,variant=0){
    ctx.fillStyle='#3b4035';ctx.fillRect(x+5,y+7,w,h);ctx.fillStyle=base;ctx.fillRect(x,y,w,h);ctx.fillStyle=accent;ctx.fillRect(x,y,w,8);ctx.fillRect(x,y,7,h);
    ctx.fillStyle='#f4cf96';ctx.fillRect(x+9,y+10,w-18,3);
    const cols=Math.max(2,Math.floor(w/42));for(let c=0;c<cols;c++){let wx=x+14+c*((w-24)/cols);ctx.fillStyle='#314b47';ctx.fillRect(wx,y+36,20,42);ctx.fillStyle='#eab078';ctx.fillRect(wx+2,y+38,16,38);ctx.fillStyle='#a5b08a';ctx.fillRect(wx+5,y+41,10,32);ctx.fillStyle='#30504a';ctx.fillRect(wx+9,y+42,2,31);ctx.fillRect(wx+3,y+52,14,2)}
    ctx.fillStyle='#59473c';ctx.fillRect(x-4,y+82,w+8,7);ctx.fillStyle='#344942';ctx.fillRect(x+w*.4,y+89,Math.max(19,w*.22),h-89);ctx.fillStyle='#6a4e39';ctx.fillRect(x+w*.4+3,y+92,Math.max(13,w*.22-6),h-95);
    if(variant===1){ctx.fillStyle='#e8b15f';ctx.fillRect(x+8,y+92,w-16,18);ctx.fillStyle='#b4513e';ctx.fillRect(x+8,y+92,(w-16)/3,18);ctx.fillStyle='#f8e6bf';ctx.font='bold 10px sans-serif';ctx.fillText('ABARROTES',x+13,y+105)}
    if(variant===2){ctx.fillStyle='#ead8aa';ctx.fillRect(x+w*.46,y+5,w*.48,22);ctx.fillStyle='#39564c';ctx.font='bold 12px sans-serif';ctx.fillText('PANADERÍA',x+w*.48,y+21)}
  }
  function drawStreet(){
    // warm painted neighborhood facades
    const facades=[{x:-70,y:185,w:210,h:245,b:'#d17a58',a:'#9e5647',v:1},{x:145,y:219,w:190,h:211,b:'#dbad68',a:'#b67951',v:0},{x:338,y:177,w:234,h:253,b:'#6a9880',a:'#426e60',v:2},{x:578,y:207,w:210,h:223,b:'#d8895e',a:'#ad5947',v:1},{x:801,y:186,w:230,h:244,b:'#e0b96f',a:'#b57e4f',v:0}];
    facades.forEach((b,i)=>{let x=((b.x-game.camera*.72+1120)%1160)-100;drawBuilding(x,b.y,b.w,b.h,b.b,b.a,b.v)});
    // rooftops, cables
    ctx.strokeStyle='#40514a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,227);ctx.quadraticCurveTo(420,294,960,206);ctx.stroke();ctx.beginPath();ctx.moveTo(0,251);ctx.quadraticCurveTo(500,206,960,269);ctx.stroke();
    for(let i=0;i<7;i++){const x=((i*173-game.camera*.72+1300)%1100)-50;ctx.fillStyle='#45564c';ctx.fillRect(x,215,2,34);ctx.fillStyle='#dec29a';ctx.fillRect(x-3,242,8,2)}
    // striped street market awning
    const ax=((650-game.camera*.72+1100)%1100)-60;ctx.fillStyle='#554b3c';ctx.fillRect(ax-8,315,152,5);for(let i=0;i<7;i++){ctx.fillStyle=i%2?'#f0d1a0':'#b95343';ctx.beginPath();ctx.moveTo(ax+i*20,316);ctx.lineTo(ax+(i+1)*20,316);ctx.lineTo(ax+(i+1)*20-3,337);ctx.quadraticCurveTo(ax+i*20+7,342,ax+i*20,337);ctx.closePath();ctx.fill()}
    ctx.fillStyle='#456253';ctx.fillRect(ax+10,342,120,54);ctx.fillStyle='#e2b26e';ctx.fillRect(ax+16,346,107,29);ctx.fillStyle='#5c6b48';for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(ax+25+i*17,349,8,0,Math.PI*2);ctx.fill()}
    // palm leaves above rooftops
    const px=((865-game.camera*.72+1000)%1000)-20;ctx.strokeStyle='#42654f';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(px,214);ctx.lineTo(px+6,115);ctx.stroke();for(let i=0;i<7;i++){ctx.strokeStyle=i%2?'#5b7d53':'#77905b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px+5,122);ctx.quadraticCurveTo(px+(i-3)*30,94,px+(i-3)*42,111);ctx.stroke()}
    // ground and sidewalk
    const gg=ctx.createLinearGradient(0,398,0,H);gg.addColorStop(0,'#b97753');gg.addColorStop(.15,'#e2b77d');gg.addColorStop(1,'#bb805d');ctx.fillStyle=gg;ctx.fillRect(0,397,W,143);ctx.fillStyle='#5b5647';ctx.fillRect(0,395,W,5);ctx.fillStyle='#eac995';ctx.fillRect(0,402,W,3);
    ctx.strokeStyle='#a66f52';ctx.lineWidth=1;for(let i=-1;i<9;i++){let x=((i*145-game.camera*1.0+1450)%1160)-100;ctx.beginPath();ctx.moveTo(x,405);ctx.lineTo(x-45,540);ctx.stroke()}for(let y=441;y<540;y+=49){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    // puddle warm reflection
    ctx.fillStyle='#eac58a88';ctx.beginPath();ctx.ellipse(((610-game.camera+1100)%1100),488,65,8,0,0,Math.PI*2);ctx.fill();
    // streetlamp
    const lx=((775-game.camera*.9+1030)%1030)-20;ctx.strokeStyle='#364941';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(lx,396);ctx.lineTo(lx,257);ctx.lineTo(lx+21,244);ctx.lineTo(lx+37,247);ctx.stroke();ctx.fillStyle='#f1cf8b';ctx.beginPath();ctx.ellipse(lx+37,249,11,5,0,0,Math.PI*2);ctx.fill();
    // agave planter
    const sx=((350-game.camera*.94+1020)%1020)-25;ctx.fillStyle='#665544';ctx.fillRect(sx-15,404,52,29);ctx.fillStyle='#87684a';ctx.fillRect(sx-12,404,46,6);for(let i=0;i<7;i++){ctx.strokeStyle=i%2?'#547c58':'#6a8b5f';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(sx+8,405);ctx.quadraticCurveTo(sx+(i-3)*12,378,sx+(i-3)*13,365+Math.abs(i-3)*5);ctx.stroke()}
  }
  function drawShadow(x,y,w=28){ctx.fillStyle='#443d3444';ctx.beginPath();ctx.ellipse(x,y-1,w,6,0,0,Math.PI*2);ctx.fill()}
  function drawHero(x,y,face,walk=0,punch=0,damaged=false,scale=1){
    ctx.save();ctx.translate(x,y);ctx.scale(face*scale,scale);const bob=Math.sin(walk*10)*2;
    drawShadow(0,0,22);ctx.translate(0,bob);
    // legs, cuffs, rust sneakers
    const step=Math.sin(walk*10)*4;ctx.strokeStyle='#202f35';ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-7,-37);ctx.lineTo(-9-step,-10);ctx.stroke();ctx.beginPath();ctx.moveTo(7,-37);ctx.lineTo(8+step,-10);ctx.stroke();ctx.fillStyle='#d0b99a';ctx.fillRect(-17-step,-14,15,5);ctx.fillRect(1+step,-14,15,5);
    roundRect(ctx,-24-step,-12,20,9,4,'#914f38');roundRect(ctx,2+step,-12,22,9,4,'#a15c3d');ctx.fillStyle='#e6d4b1';ctx.fillRect(-22-step,-5,17,2);ctx.fillRect(4+step,-5,17,2);
    // green tee body
    ctx.fillStyle='#315948';ctx.beginPath();ctx.moveTo(-16,-73);ctx.lineTo(14,-73);ctx.lineTo(18,-42);ctx.lineTo(13,-35);ctx.lineTo(-14,-35);ctx.lineTo(-19,-43);ctx.closePath();ctx.fill();ctx.fillStyle='#589070';ctx.beginPath();ctx.moveTo(-14,-73);ctx.lineTo(11,-73);ctx.lineTo(15,-44);ctx.lineTo(10,-39);ctx.lineTo(-11,-39);ctx.lineTo(-16,-46);ctx.closePath();ctx.fill();
    // subtle shirt artwork lettering
    ctx.save();ctx.scale(-1,1);ctx.fillStyle='#d6ddbeaa';ctx.font='bold 4px sans-serif';ctx.textAlign='center';ctx.fillText('PAKS TOUR SET-UP',0,-59);ctx.fillText('· MADE WITH CORAZÓN ·',0,-52);ctx.restore();
    // sleeves
    ctx.fillStyle='#4a7d61';ctx.beginPath();ctx.moveTo(-15,-70);ctx.lineTo(-23,-65);ctx.lineTo(-29,-45);ctx.lineTo(-23,-41);ctx.lineTo(-15,-57);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(13,-70);ctx.lineTo(22,-65);ctx.lineTo(27,-47);ctx.lineTo(21,-43);ctx.lineTo(13,-58);ctx.closePath();ctx.fill();
    // arms / glove box pose
    ctx.strokeStyle='#c68967';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-26,-46);ctx.lineTo(-27,-35);ctx.stroke();
    let gx=13,gy=-55;if(punch>0){gx=25+punch*28;gy=-54;}else{gx=14;gy=-53+Math.sin(walk*8)*2}
    ctx.strokeStyle='#c68967';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(23,-47);ctx.lineTo(gx,gy+6);ctx.stroke();
    // boxing gloves, stitching and cuff
    roundRect(ctx,-34,-42,12,7,2,'#dd7545');ctx.fillStyle='#f5c18a';ctx.fillRect(-32,-41,8,1);
    roundRect(ctx,gx-7,gy-7,18,16,7,'#b84f3d');roundRect(ctx,gx-5,gy-10,15,16,7,'#df704b');ctx.fillStyle='#f0b077';ctx.fillRect(gx-5,gy+2,6,2);ctx.strokeStyle='#f3c191';ctx.lineWidth=1;ctx.beginPath();ctx.arc(gx+4,gy-3,5,-1.1,.9);ctx.stroke();
    // neck and face
    ctx.fillStyle='#b9795b';ctx.fillRect(-6,-78,12,10);ctx.fillStyle=damaged&&game.time%0.15<.07?'#fff':'#d29a74';ctx.beginPath();ctx.ellipse(0,-89,13,16,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b7785b';ctx.beginPath();ctx.ellipse(0,-77,8,4,0,0,Math.PI);ctx.fill();
    // ears and nose
    ctx.fillStyle='#bd8060';ctx.beginPath();ctx.ellipse(-13,-88,3,5,0,0,Math.PI*2);ctx.ellipse(13,-88,3,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#342f2a';ctx.beginPath();ctx.ellipse(-5,-91,1.6,2.4,0,0,Math.PI*2);ctx.ellipse(5,-91,1.6,2.4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#faf0dd';ctx.fillRect(-6,-92,1,1);ctx.fillRect(4,-92,1,1);ctx.strokeStyle='#875e4d';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-3,-83);ctx.quadraticCurveTo(0,-81,3,-83);ctx.stroke();
    // backwards charcoal snapback
    ctx.fillStyle='#424653';ctx.beginPath();ctx.moveTo(-14,-96);ctx.quadraticCurveTo(-14,-111,1,-111);ctx.quadraticCurveTo(14,-110,14,-98);ctx.lineTo(-14,-96);ctx.fill();ctx.fillStyle='#343945';ctx.beginPath();ctx.moveTo(-14,-97);ctx.lineTo(-21,-94);ctx.lineTo(-12,-91);ctx.closePath();ctx.fill();ctx.fillStyle='#666a73';ctx.fillRect(-14,-97,28,3);ctx.fillStyle='#c2bda9';ctx.fillRect(-16,-96,12,1);ctx.fillRect(-8,-94,2,2);ctx.fillRect(-2,-94,2,2);ctx.fillRect(5,-94,2,2);
    ctx.restore();
  }
  function drawPunk(e){
    const x=e.x-game.camera,y=e.y;drawShadow(x,y,21);ctx.save();ctx.translate(x,y+Math.sin(game.time*7+e.bob)*1.7);ctx.scale(e.facing,1);
    // shoes and jeans
    ctx.fillStyle='#282f34';ctx.fillRect(-13,-33,11,25);ctx.fillRect(3,-33,11,25);ctx.fillStyle='#614c3d';ctx.fillRect(-16,-9,14,7);ctx.fillRect(2,-9,15,7);
    ctx.fillStyle=e.kind==='boss'?'#863e38':'#394b4a';ctx.beginPath();ctx.moveTo(-16,-66);ctx.lineTo(16,-66);ctx.lineTo(19,-35);ctx.lineTo(-18,-35);ctx.closePath();ctx.fill();ctx.fillStyle=e.kind==='boss'?'#ad5140':'#52645b';ctx.fillRect(-12,-62,24,5);
    ctx.strokeStyle='#bd8264';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-15,-58);ctx.lineTo(-22,-41);ctx.lineTo(-18,-33);ctx.stroke();ctx.beginPath();ctx.moveTo(15,-58);ctx.lineTo(22,-42);ctx.stroke();roundRect(ctx,-24,-39,12,11,3,'#af5241');roundRect(ctx,15,-41,13,12,3,'#ad5140');
    ctx.fillStyle='#bd8565';ctx.beginPath();ctx.ellipse(0,-78,12,14,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#3e3430';ctx.beginPath();ctx.arc(0,-83,12,Math.PI,0);ctx.fill();ctx.fillRect(-12,-83,24,5);ctx.fillStyle='#342e2a';ctx.fillRect(-5,-78,2,2);ctx.fillRect(4,-78,2,2);ctx.strokeStyle='#613e36';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-4,-70);ctx.lineTo(5,-70);ctx.stroke();
    if(e.kind==='boss'){ctx.fillStyle='#f2c46e';ctx.font='bold 7px sans-serif';ctx.fillText('★',-3,-48)}ctx.restore();
    if(e.hit>0){ctx.fillStyle='#f3dcba';ctx.font='bold 13px sans-serif';ctx.fillText('✦',x-4,y-102)}
    if(e.kind==='boss'&&e.health<2){ctx.fillStyle='#403e35';ctx.fillRect(x-18,y-112,36,4);ctx.fillStyle='#e06e4a';ctx.fillRect(x-18,y-112,18*e.health,4)}
  }
  function drawCat(x,y,dir=1,run=0){ctx.save();ctx.translate(x,y);ctx.scale(dir,1);drawShadow(0,0,14);const b=Math.sin(run*15)*2;ctx.translate(0,b);ctx.fillStyle='#e7e0cf';ctx.beginPath();ctx.ellipse(0,-12,14,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f3eee0';ctx.beginPath();ctx.ellipse(10,-19,8,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d1c7b4';ctx.beginPath();ctx.moveTo(5,-23);ctx.lineTo(7,-33);ctx.lineTo(13,-25);ctx.fill();ctx.beginPath();ctx.moveTo(14,-25);ctx.lineTo(21,-31);ctx.lineTo(20,-21);ctx.fill();ctx.fillStyle='#8f796a';ctx.beginPath();ctx.moveTo(7,-22);ctx.lineTo(9,-29);ctx.lineTo(12,-23);ctx.fill();ctx.beginPath();ctx.moveTo(16,-23);ctx.lineTo(19,-28);ctx.lineTo(18,-21);ctx.fill();ctx.fillStyle='#907765';ctx.beginPath();ctx.ellipse(10,-18,2,4,0,0,Math.PI*2);ctx.ellipse(18,-18,2,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#7f6b5d';ctx.beginPath();ctx.ellipse(11,-19,1,2,0,0,Math.PI*2);ctx.ellipse(17,-19,1,2,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#bc8f7b';ctx.beginPath();ctx.arc(14,-15,1.4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#a2947f';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-12,-14);ctx.quadraticCurveTo(-25,-17,-20,-27);ctx.stroke();ctx.strokeStyle='#e7e0cf';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-12,-14);ctx.quadraticCurveTo(-24,-17,-20,-26);ctx.stroke();ctx.fillStyle='#77695e';ctx.fillRect(-4,-8,3,6);ctx.fillRect(7,-8,3,6);ctx.restore()}
  function drawHelper(h){const x=h.x-game.camera;if(x<-70||x>W+70||h.used)return;drawShadow(x,GROUND,18);if(h.kind==='abuela'){ctx.fillStyle='#d9a774';ctx.beginPath();ctx.ellipse(x,GROUND-64,13,15,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f0d8b6';ctx.beginPath();ctx.moveTo(x-14,GROUND-67);ctx.quadraticCurveTo(x,GROUND-92,x+14,GROUND-67);ctx.fill();ctx.fillStyle='#b85643';ctx.beginPath();ctx.moveTo(x-20,GROUND-49);ctx.lineTo(x+19,GROUND-49);ctx.lineTo(x+26,GROUND);ctx.lineTo(x-23,GROUND);ctx.fill();ctx.fillStyle='#f4d8ae';ctx.fillRect(x-6,GROUND-31,12,5);ctx.fillStyle='#425e4a';ctx.fillRect(x+15,GROUND-46,8,15);ctx.fillStyle='#d6a76a';ctx.fillRect(x+13,GROUND-32,12,6)}else{ctx.fillStyle='#bb805c';ctx.beginPath();ctx.ellipse(x,GROUND-64,13,15,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#31584d';ctx.fillRect(x-13,GROUND-78,27,9);ctx.fillStyle='#4f775d';ctx.beginPath();ctx.moveTo(x-19,GROUND-51);ctx.lineTo(x+17,GROUND-51);ctx.lineTo(x+22,GROUND);ctx.lineTo(x-21,GROUND);ctx.fill();ctx.fillStyle='#ecb26e';ctx.fillRect(x-19,GROUND-25,38,11);ctx.fillStyle='#af5944';ctx.fillRect(x-19,GROUND-14,38,3)}ctx.fillStyle='#fff0d7';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText(h.kind==='abuela'?'¡MATEO!':'AGUA FRESCA',x,GROUND-96);ctx.textAlign='left'}
  function burst(x,y,n=9,color='#ffbd74'){for(let i=0;i<n;i++)game.particles.push({x,y,vx:rand(-100,100),vy:rand(-175,20),life:rand(.3,.7),max:.7,color,size:rand(2,5)})}
  function update(dt){
    game.time+=dt;if(game.noticeTimer>0){game.noticeTimer-=dt;if(game.noticeTimer<=0)toast.classList.remove('show')}
    if(!game.started){hero.bob+=dt*2.2;return}
    game.cooldown=Math.max(0,game.cooldown-dt);game.catWait=Math.max(0,game.catWait-dt);game.attack=Math.max(0,game.attack-dt);game.invuln=Math.max(0,game.invuln-dt);game.shake=Math.max(0,game.shake-dt*20);
    const l=keys.ArrowLeft||keys.a||keys.A,r=keys.ArrowRight||keys.d||keys.D;let dir=(r?1:0)-(l?1:0);hero.vx=dir*190;if(dir)hero.facing=dir;hero.x=clamp(hero.x+hero.vx*dt,35,game.levelEnd);hero.walking+=Math.abs(hero.vx)*dt/60;hero.bob+=dt*7;hero.punch=Math.max(0,hero.punch-dt);
    game.camera=clamp(hero.x-330,0,game.levelEnd-650);
    // enemies activate in range and walk in, then telegraph and swing
    for(const e of game.enemies){if(e.dead)continue;if(hero.x>e.x-440)e.active=true;if(!e.active)continue;e.hit=Math.max(0,e.hit-dt);e.attack-=dt;e.facing=hero.x<e.x?-1:1;let dist=Math.abs(hero.x-e.x);if(dist>45){e.x+=Math.sign(hero.x-e.x)*Math.min(63*dt,dist-42)}else if(e.attack<=0&&game.invuln<=0){e.attack=rand(1.05,1.65);if(dist<63){game.lives=Math.max(0,game.lives-(e.kind==='boss'?13:9));game.invuln=.55;game.shake=6;burst(hero.x,GROUND-61,6,'#ed8c64');playTone(92,.13,'square',.045);showToast('¡AGUAS! KEEP MOVING');updateHud()}}
      if(game.attack>0&&dist<79&&Math.abs(hero.y-e.y)<45&&e.hit<=0){e.health--;e.hit=.35;e.x+=hero.facing*24;burst(e.x,GROUND-70,8,'#ffd080');playTone(110,.1,'square',.045);if(e.health<=0){e.dead=true;game.kills++;game.score+=e.kind==='boss'?500:150;burst(e.x,GROUND-46,15,'#ee9862');showToast(e.kind==='boss'?'¡SE ACABÓ, JEFE!':'NICE ONE!');updateHud()}}
    }
    if(game.cat){game.cat.life-=dt;game.cat.x+=game.cat.vx*dt;game.cat.y=GROUND-20-Math.sin((1.6-game.cat.life)*9)*22;let target=game.enemies.find(e=>!e.dead&&Math.abs(e.x-game.cat.x)<30);if(target){target.health--;target.hit=.42;target.x+=game.cat.dir*40;burst(target.x,GROUND-72,12,'#f7dfb5');playTone(700,.09,'triangle');if(target.health<=0){target.dead=true;game.kills++;game.score+=target.kind==='boss'?500:150;showToast('¡NUBE, MVP!');updateHud()}game.cat=null}else if(game.cat.life<=0||game.cat.x<game.camera-30||game.cat.x>game.camera+W+30)game.cat=null}
    for(const h of game.helpers){if(!h.used&&Math.abs(hero.x-h.x)<38){h.used=true;game.lives=Math.min(100,game.lives+35);game.score+=75;updateHud();showToast(h.kind==='abuela'?'ABUELA ROSA: ¡TÚ PUEDES! +HEALTH':'FRESH AGUA! +HEALTH');playTone(660,.16,'sine')}}
    if(game.kills>=enemyStarts.length&&hero.x>game.levelEnd-230){end(true);return}if(game.lives<=0){end(false);return}
    game.particles.forEach(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt});game.particles=game.particles.filter(p=>p.life>0);
    if(game.time>2.6&&game.tutorial===0){game.tutorial=1;showToast('SPACE TO BOX  ·  F TO CALL NUBE')}
    updateHud();
  }
  function render(){ctx.save();if(game.shake>0)ctx.translate(rand(-game.shake,game.shake),rand(-game.shake,game.shake));drawSky();drawStreet();
    // painted sidewalk litter and petals parallax detail
    for(let i=0;i<13;i++){let x=((i*97-game.camera+2100)%2100)-120;if(x<0||x>W)continue;ctx.fillStyle=i%3?'#e6cd9d':'#76906b';ctx.save();ctx.translate(x,408+((i*47)%118));ctx.rotate(i*.7);ctx.fillRect(0,0,3,2);ctx.restore()}
    game.helpers.forEach(drawHelper);
    game.enemies.forEach(e=>{if(!e.dead&&e.x-game.camera>-60&&e.x-game.camera<W+60)drawPunk(e)});
    let blink=game.invuln>0&&Math.floor(game.time*18)%2===0;drawHero(hero.x-game.camera,hero.y,hero.facing,hero.walking,hero.punch,blink,1);
    if(game.cat){drawCat(game.cat.x-game.camera,game.cat.y,game.cat.dir,game.time*12)}else if(game.started){const cx=hero.x-game.camera-hero.facing*30;drawCat(cx,GROUND, -hero.facing,game.time*1.3)}
    for(const p of game.particles){ctx.globalAlpha=clamp(p.life/p.max,0,1);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x-game.camera,p.y,p.size,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
    // foreground warm vignette / fine canvas grain
    const vg=ctx.createLinearGradient(0,0,0,H);vg.addColorStop(.65,'#593d2b00');vg.addColorStop(1,'#573d2830');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
    ctx.restore();requestAnimationFrame(frame);
  }
  let previous=0;function frame(t){let dt=Math.min((t-previous)/1000||0,.04);previous=t;update(dt);render()}
  // background ambient loop visuals; canvas is deliberately fixed internal resolution for crisp responsive composition
  requestAnimationFrame(frame);
})();

(() => {
"use strict";
const $ = id => document.getElementById(id);
const teams = [
 ["FC Barcelona","#b72c42","#193b91"],["Real Madrid","#f2f2ed","#c8a84b"],["Manchester City","#74b8df","#ffffff"],
 ["Manchester United","#c82932","#f0e9df"],["Liverpool","#b91f2d","#e9e9e9"],["Arsenal","#c52b36","#f0f0f0"],
 ["Chelsea","#1766b4","#e9eef8"],["Tottenham","#e9edf4","#172b56"],["Bayern Munich","#cf2636","#f2f2f2"],
 ["Borussia Dortmund","#f4d52d","#171717"],["Inter","#142b6a","#161616"],["AC Milan","#b52837","#161616"],
 ["Juventus","#e9e9e9","#171717"],["Atlético Madrid","#c92b3b","#f1f1f1"],["PSG","#203b79","#d7dce5"],
 ["Ajax","#d82e37","#f3f3f3"],["Napoli","#4d9bd6","#f0f0f0"],["Benfica","#d72b35","#f2f2f2"]
];
const $team = id => $(id);
["homeTeam","awayTeam","careerTeam"].forEach(id => {
  $team(id).innerHTML = teams.map(t=>`<option value="${t[0]}">${t[0]}</option>`).join("");
});
$("homeTeam").value="FC Barcelona"; $("awayTeam").value="Real Madrid";
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));$(id).classList.add("active");}
$("kickBtn").onclick=()=>show("setup");
$("careerBtn").onclick=()=>show("career");
document.querySelectorAll(".back").forEach(b=>b.onclick=()=>show("home"));
let careerClub="FC Barcelona";
$("careerStart").onclick=()=>{careerClub=$("careerTeam").value;$("homeTeam").value=careerClub;$("awayTeam").value=careerClub==="Real Madrid"?"FC Barcelona":"Real Madrid";window.startChatGPTFCMatch(true);};

let scene,camera,renderer,clock3,players=[],opponents=[],ball,stadium,fieldGroup;
let activePlayer,move={x:0,z:0},running=false,elapsed=0,duration=300,scoreH=0,scoreA=0,lastShot=0,shotVel=null,goalFlash=0,weather="night",careerMode=false;
let raf=0,lastFrame=0,matchInterval=null,events=[];
const FIELD_W=68, FIELD_L=100;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const teamColor=name=>(teams.find(t=>t[0]===name)||teams[0])[1];
const awayColor=name=>(teams.find(t=>t[0]===name)||teams[1])[2];

function mat(color,roughness=.8){return new THREE.MeshStandardMaterial({color,roughness});}
function addBox(parent,w,h,d,color,x,y,z,material=null){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material||mat(color));m.position.set(x,y,z);parent.add(m);return m;}
function addLine(points,color=0xffffff){const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:true,opacity:.9}));scene.add(l);return l;}
function makePlayer(color,x,z,keeper=false){
 const root=new THREE.Group();scene.add(root);root.position.set(x,0,z);
 const jersey=mat(color),shorts=mat(0x17221e),skin=mat(0xb9825e),sock=mat(color);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.58,4,8),jersey);torso.position.y=1.48;root.add(torso);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.18,8),skin);neck.position.y=1.93;root.add(neck);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.24,14,12),skin);head.position.y=2.19;root.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.245,12,8,0,Math.PI*2,0,Math.PI*.48),mat(0x241c18));hair.position.y=2.27;root.add(hair);
 const shortsMesh=new THREE.Mesh(new THREE.BoxGeometry(.62,.34,.35),shorts);shortsMesh.position.y=.99;root.add(shortsMesh);
 const limbMat=skin, legMat=sock;
 const legs=[],arms=[];
 for(let s of [-1,1]){
  const legPivot=new THREE.Group();legPivot.position.set(s*.19,.92,0);root.add(legPivot);
  const thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.38,3,7),shorts);thigh.position.y=-.23;legPivot.add(thigh);
  const shin=new THREE.Group();shin.position.y=-.45;legPivot.add(shin);
  const lower=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.35,3,7),legMat);lower.position.y=-.22;shin.add(lower);
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.19,.12,.32),mat(0x111714));boot.position.set(0,-.43,.09);shin.add(boot);
  legs.push({pivot:legPivot,shin});
  const arm=new THREE.Group();arm.position.set(s*.48,1.73,0);root.add(arm);
  const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.36,3,7),jersey);upper.position.y=-.22;arm.add(upper);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.09,8,8),skin);hand.position.y=-.47;arm.add(hand);
  arms.push(arm);
 }
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.55,16),new THREE.MeshBasicMaterial({color:0x07130b,transparent:true,opacity:.26}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;root.add(shadow);
 root.userData={legs,arms,torso,head,keeper,phase:Math.random()*6,fall:0,fallDir:1,baseY:0,vel:new THREE.Vector3(),teamColor:color};
 return root;
}
function makeStadium(){
 const grass=new THREE.Mesh(new THREE.PlaneGeometry(FIELD_W,FIELD_L),mat(0x237541,1));grass.rotation.x=-Math.PI/2;grass.position.y=-.04;scene.add(grass);
 for(let i=0;i<10;i++){let stripe=new THREE.Mesh(new THREE.PlaneGeometry(FIELD_W,FIELD_L/10),new THREE.MeshBasicMaterial({color:i%2?0x287d45:0x226d3b}));stripe.rotation.x=-Math.PI/2;stripe.position.set(0,.002,-FIELD_L/2+FIELD_L/20+i*FIELD_L/10);scene.add(stripe);}
 const white=new THREE.LineBasicMaterial({color:0xf5fff7});
 function outline(points){let g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(p[0],.035,p[1])));scene.add(new THREE.Line(g,white));}
 outline([[-FIELD_W/2,-FIELD_L/2],[FIELD_W/2,-FIELD_L/2],[FIELD_W/2,FIELD_L/2],[-FIELD_W/2,FIELD_L/2],[-FIELD_W/2,-FIELD_L/2]]);
 outline([[-FIELD_W/2,0],[FIELD_W/2,0]]);
 const circle=new THREE.Mesh(new THREE.RingGeometry(9.05,9.22,72),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));circle.rotation.x=-Math.PI/2;circle.position.y=.04;scene.add(circle);
 const center=new THREE.Mesh(new THREE.CircleGeometry(.22,20),new THREE.MeshBasicMaterial({color:0xffffff}));center.rotation.x=-Math.PI/2;center.position.y=.04;scene.add(center);
 for(const side of [-1,1]){
  const z=side*FIELD_L/2;
  outline([[-20,z-side*16],[20,z-side*16],[20,z],[-20,z],[-20,z-side*16]]);
  outline([[-9,z-side*6],[9,z-side*6],[9,z],[-9,z],[-9,z-side*6]]);
  const goal=new THREE.Group();scene.add(goal);goal.position.set(0,0,z);
  for(const x of [-7.3,7.3]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,4.2,10),mat(0xffffff));post.position.set(x,2.1,side*1.7);goal.add(post);}
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,14.6,10),mat(0xffffff));bar.rotation.z=Math.PI/2;bar.position.set(0,4.2,side*1.7);goal.add(bar);
  const net=new THREE.Mesh(new THREE.BoxGeometry(14.5,4.1,3.2),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.22}));net.position.set(0,2.05,side*3.1);goal.add(net);
 }
 // Surrounding stands, crowd seats and roof beams
 for(const side of [-1,1]){
  const stand=new THREE.Mesh(new THREE.BoxGeometry(FIELD_W+17,10,9),mat(0x263b35));stand.position.set(0,4.2,side*(FIELD_L/2+8));scene.add(stand);
  for(let row=0;row<5;row++)for(let col=0;col<46;col++){
   const c=[0xb8c6c1,0x4c9a70,0x9b3b48,0xd7c99b,0x304d8e][(row*13+col*7)%5];
   const dot=new THREE.Mesh(new THREE.SphereGeometry(.22,5,4),new THREE.MeshBasicMaterial({color:c}));dot.position.set(-37+col*1.65,1.1+row*1.35,side*(FIELD_L/2+4.1));scene.add(dot);
  }
 }
 for(const side of [-1,1]){
  const stand=new THREE.Mesh(new THREE.BoxGeometry(9,10,FIELD_L+18),mat(0x263b35));stand.position.set(side*(FIELD_W/2+8),4.2,0);scene.add(stand);
  for(let row=0;row<5;row++)for(let col=0;col<40;col++){
   const dot=new THREE.Mesh(new THREE.SphereGeometry(.2,5,4),mat([0xc3c8c0,0x4c9a70,0x9b3b48][(row+col)%3]));dot.position.set(side*(FIELD_W/2+4),1.2+row*1.3,-48+col*2.45);scene.add(dot);
  }
 }
 // floodlight towers
 for(const x of [-1,1])for(const z of [-1,1]){
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,22,8),mat(0x59645f));pole.position.set(x*43,11,z*58);scene.add(pole);
  const lamp=addBox(scene,4,.5,1.1,0xe9fff4,x*43,22.2,z*58);const light=new THREE.PointLight(0xd8ffe8,weather==="night"?180:40,100,2);light.position.set(x*43,22,z*58);scene.add(light);
 }
}
function setupScene(){
 const host=$("view3d");host.innerHTML="";
 scene=new THREE.Scene();
 const night=weather!=="day";scene.background=new THREE.Color(weather==="rain"?0x455b63:night?0x0b1a25:0x9ac8e3);scene.fog=new THREE.Fog(scene.background,100,185);
 camera=new THREE.PerspectiveCamera(49,host.clientWidth/host.clientHeight,.1,260);
 camera.position.set(0,31,42);camera.lookAt(0,0,5);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(host.clientWidth,host.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 host.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xd9f4ff,0x203d2a,night?1.35:2.1));
 const sun=new THREE.DirectionalLight(night?0xc7e4ff:0xffffff,night?1.8:2.5);sun.position.set(-30,60,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 makeStadium();
 players=[];opponents=[];
 const home=$("homeTeam").value,away=$("awayTeam").value, hc=teamColor(home),ac=teamColor(away);
 const formation=[[-22,29],[-8,32],[8,32],[22,29],[-25,12],[-9,12],[9,12],[25,12],[-10,-2],[10,-2],[0,20]];
 // positions in player's half and mid
 for(let i=0;i<11;i++){let p=makePlayer(hc,formation[i][0],formation[i][1],i===0);players.push(p);}
 const oppFormation=[[-22,-29],[-8,-32],[8,-32],[22,-29],[-25,-12],[-9,-12],[9,-12],[25,-12],[-10,2],[10,2],[0,-20]];
 for(let i=0;i<11;i++){let p=makePlayer(ac,oppFormation[i][0],oppFormation[i][1],i===0);opponents.push(p);}
 activePlayer=players[10];activePlayer.position.set(0,0,20);
 // ball with dark pentagon-like panels
 ball=new THREE.Group();scene.add(ball);
 const sphere=new THREE.Mesh(new THREE.SphereGeometry(.48,24,18),mat(0xf5f5ee,.38));ball.add(sphere);
 for(let i=0;i<5;i++){const panel=new THREE.Mesh(new THREE.CircleGeometry(.15,5),mat(0x202723));panel.position.set(Math.cos(i*1.256)*.39,.08,Math.sin(i*1.256)*.39);panel.lookAt(0,0,0);ball.add(panel);}
 ball.position.set(0,.5,18);
 if(weather==="rain")makeRain();
}
function makeRain(){
 const count=400,positions=new Float32Array(count*3);
 for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*95;positions[i*3+1]=Math.random()*35;positions[i*3+2]=(Math.random()-.5)*125;}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(positions,3));
 const rain=new THREE.Points(g,new THREE.PointsMaterial({color:0xc9e7f2,size:.12,transparent:true,opacity:.5}));rain.name="rain";scene.add(rain);
}
window.startChatGPTFCMatch = function(fromCareer=false){
 careerMode=!!fromCareer;weather=$("weather").value;duration=Number($("matchLength").value)||300;elapsed=0;scoreH=0;scoreA=0;running=true;move={x:0,z:0};shotVel=null;goalFlash=0;events=[];
 $("score").innerHTML='0 <span>:</span> 0';$("timer").textContent="00:00";
 $("labelHome").textContent=$("homeTeam").value;$("labelAway").textContent=$("awayTeam").value;
 $("weatherLabel").textContent=weather==="night"?"NIGHT · FLOODLIGHTS":weather==="rain"?"RAINY MATCH":"DAY MATCH";
 $("matchEvent").textContent="بازی شروع شد؛ توپ را بگیر!";
 show("match");
 try{setupScene();}catch(e){$("view3d").innerHTML='<div class="loading-scene">مرورگر نتوانست صحنه سه‌بعدی را اجرا کند. صفحه را دوباره بارگذاری کن.</div>';console.error(e);return;}
 if(matchInterval)clearInterval(matchInterval);
 matchInterval=setInterval(()=>{if(!running)return;elapsed++;const mins=Math.floor(elapsed/duration*90),secs=Math.floor((elapsed%duration)*60/duration);$("timer").textContent=String(mins).padStart(2,"0")+":"+String(secs).padStart(2,"0");if(elapsed>=duration)finishMatch();},1000);
 lastFrame=performance.now();cancelAnimationFrame(raf);animate(lastFrame);
}
$("playBtn").onclick=()=>window.startChatGPTFCMatch(false);
function moveToNearest(){
 let best=players[0],dist=1e9;
 players.forEach(p=>{const d=p.position.distanceTo(ball.position);if(d<dist){dist=d;best=p;}});
 activePlayer=best;
}
function animate(now){
 if(!running)return;raf=requestAnimationFrame(animate);
 const dt=Math.min((now-lastFrame)/1000,.04);lastFrame=now;
 updateGame(dt,now/1000);renderer.render(scene,camera);
}
function updateGame(dt,t){
 const speed=(document.body.classList.contains("sprinting")?17:11);
 const moving=Math.hypot(move.x,move.z)>.1;
 if(moving&&activePlayer.userData.fall<=0){
  activePlayer.position.x=clamp(activePlayer.position.x+move.x*speed*dt,-30,30);
  activePlayer.position.z=clamp(activePlayer.position.z+move.z*speed*dt,-46,46);
  activePlayer.rotation.y=Math.atan2(move.x,move.z);
 }
 players.forEach((p,i)=>animatePerson(p,t,dt,p===activePlayer&&moving?1:0));
 opponents.forEach((p,i)=>{
  const target=(i===10||p.position.distanceTo(ball.position)<25)?ball.position:new THREE.Vector3((i%4-1.5)*12,0,-18);
  const dx=target.x-p.position.x,dz=target.z-p.position.z,d=Math.hypot(dx,dz);
  if(d>.8&&p.userData.fall<=0){p.position.x+=dx/d*4.5*dt;p.position.z+=dz/d*4.5*dt;p.rotation.y=Math.atan2(dx,dz);}
  animatePerson(p,t,dt,d>1?.75:0);
 });
 // teammates gently open passing lanes
 players.forEach((p,i)=>{if(p!==activePlayer){const homeZ=[29,32,32,29,12,12,12,12,-2,-2,20][i];p.position.z+=(homeZ-p.position.z)*dt*.12;}});
 if(!shotVel){
  const dx=ball.position.x-activePlayer.position.x,dz=ball.position.z-activePlayer.position.z;
  if(Math.hypot(dx,dz)<1.9){ball.position.x=activePlayer.position.x+Math.sin(activePlayer.rotation.y)*.9;ball.position.z=activePlayer.position.z+Math.cos(activePlayer.rotation.y)*.9;ball.position.y=.48+Math.abs(Math.sin(t*9))*.05;}
  else {const nearest=opponents.reduce((a,p)=>p.position.distanceTo(ball.position)<a.position.distanceTo(ball.position)?p:a,opponents[0]);if(nearest.position.distanceTo(ball.position)<1.5){ball.position.x+=(nearest.position.x-ball.position.x)*dt*2;ball.position.z+=(nearest.position.z-ball.position.z)*dt*2;}}
 } else {
  ball.position.x+=shotVel.x*dt;ball.position.z+=shotVel.z*dt;ball.position.y=Math.max(.45,ball.position.y+shotVel.y*dt);shotVel.y-=9.8*dt;ball.rotation.x+=dt*8;ball.rotation.z+=dt*9;
  if(ball.position.y<=.46)shotVel.y=Math.abs(shotVel.y)*.42;
  if(Math.abs(ball.position.z)>48){if(Math.abs(ball.position.x)<7.3){registerGoal(ball.position.z<0);return;}else{event("ضربه از کنار دروازه بیرون رفت.");shotVel=null;ball.position.x=clamp(ball.position.x,-32,32);ball.position.z=clamp(ball.position.z,-47,47);}}
  if(Math.abs(ball.position.x)>34||Math.abs(ball.position.z)>51||t-lastShot>4){shotVel=null;ball.position.x=clamp(ball.position.x,-32,32);ball.position.z=clamp(ball.position.z,-47,47);}
 }
 // opponent keeper / goalmouth saves
 opponents[0].position.x+=(clamp(ball.position.x,-5.5,5.5)-opponents[0].position.x)*dt*.65;
 players[0].position.x+=(clamp(ball.position.x,-5.5,5.5)-players[0].position.x)*dt*.65;
 // follow player and keep horizon
 camera.position.x+=(activePlayer.position.x*.42-camera.position.x)*dt*1.7;
 camera.position.z+=(activePlayer.position.z+30-camera.position.z)*dt*1.4;
 camera.lookAt(activePlayer.position.x*.25,0,activePlayer.position.z-4);
 const rain=scene.getObjectByName("rain");if(rain){const a=rain.geometry.attributes.position;for(let i=0;i<a.count;i++){a.array[i*3+1]-=22*dt;if(a.array[i*3+1]<0)a.array[i*3+1]=35;}a.needsUpdate=true;}
}
function animatePerson(p,t,dt,amount){
 const u=p.userData;
 if(u.fall>0){u.fall=Math.max(0,u.fall-dt);const k=u.fall/.85;p.rotation.z=u.fallDir*k*1.1;p.rotation.x=k*.5;u.torso.rotation.x=k*.45;}
 else{p.rotation.z*=.8;p.rotation.x*=.8;u.torso.rotation.x*=.8;}
 const swing=Math.sin(t*11+u.phase)*.55*amount;
 u.legs.forEach((l,i)=>{l.pivot.rotation.x=swing*(i===0?1:-1);l.shin.rotation.x=Math.max(0,-swing*(i===0?1:-1))*.9;});
 u.arms.forEach((a,i)=>{a.rotation.x=-swing*(i===0?1:-1)*.65;a.rotation.z=(i===0?1:-1)*.08;});
}
function event(msg){$("matchEvent").textContent=msg;}
function registerGoal(homeScored){
 if(homeScored)scoreH++;else scoreA++;
 $("score").innerHTML=`${scoreH} <span>:</span> ${scoreA}`;
 goalFlash=1;event(homeScored?"⚽ گوووول! چه ضربه‌ای!":"گل برای تیم مهمان!");
 shotVel=null;ball.position.set(0,.5,homeScored?-38:38);
 if(navigator.vibrate)navigator.vibrate([70,40,70]);
 setTimeout(()=>{if(running){ball.position.set(0,.5,homeScored?18:-18);moveToNearest();event("بازی ادامه دارد…");}},1200);
}
function shoot(){
 if(!running||!ball)return;
 const d=activePlayer.position.distanceTo(ball.position);
 if(d<5.2){const dir=new THREE.Vector3(Math.sin(activePlayer.rotation.y),0,Math.cos(activePlayer.rotation.y));if(Math.abs(dir.z)<.25)dir.z=-.65;dir.normalize();shotVel={x:dir.x*27,z:dir.z*34,y:5.5};ball.position.x=activePlayer.position.x+dir.x*1.4;ball.position.z=activePlayer.position.z+dir.z*1.4;lastShot=performance.now()/1000;event("شوت به سمت دروازه! ⚡");}
 else{event("برای شوت باید به توپ نزدیک‌تر شوی.");}
}
function passBall(){
 if(!running)return;
 let mate=players.filter(p=>p!==activePlayer).sort((a,b)=>a.position.distanceTo(ball.position)-b.position.distanceTo(ball.position))[0];
 if(activePlayer.position.distanceTo(ball.position)<5.5){const dir=new THREE.Vector3(mate.position.x-ball.position.x,0,mate.position.z-ball.position.z).normalize();shotVel={x:dir.x*18,z:dir.z*22,y:2.2};lastShot=performance.now()/1000;event("پاس رو به جلو!");}
 else event("اول به توپ نزدیک شو.");
}
function tackle(){
 if(!running)return;
 const enemy=opponents.reduce((a,p)=>p.position.distanceTo(activePlayer.position)<a.position.distanceTo(activePlayer.position)?p:a,opponents[0]);
 if(enemy.position.distanceTo(activePlayer.position)<4.2){
  enemy.userData.fall=.85;enemy.userData.fallDir=Math.random()>.5?1:-1;
  ball.position.x=enemy.position.x+.8;ball.position.z=enemy.position.z+.5;shotVel=null;event("توپ‌گیری موفق! بازیکن حریف زمین خورد.");
  if(navigator.vibrate)navigator.vibrate(45);
 }else event("حریف برای تکل دور است.");
}
$("shoot").onclick=shoot;$("pass").onclick=passBall;$("tackle").onclick=tackle;
$("sprint").addEventListener("pointerdown",e=>{e.preventDefault();document.body.classList.add("sprinting");});
["pointerup","pointerleave","pointercancel"].forEach(ev=>$("sprint").addEventListener(ev,()=>document.body.classList.remove("sprinting")));
const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
document.querySelectorAll("[data-dir]").forEach(btn=>{
 const [x,z]=directions[btn.dataset.dir];
 btn.addEventListener("pointerdown",e=>{e.preventDefault();move={x,z};btn.setPointerCapture?.(e.pointerId);});
 ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>btn.addEventListener(ev,()=>move={x:0,z:0}));
});
window.addEventListener("keydown",e=>{const keys={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};if(keys[e.key]){move={x:keys[e.key][0],z:keys[e.key][1]};e.preventDefault();}if(e.key===" "){shoot();e.preventDefault();}});
window.addEventListener("keyup",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","w","a","s","d"].includes(e.key))move={x:0,z:0};});
function finishMatch(){
 if(!running)return;running=false;cancelAnimationFrame(raf);clearInterval(matchInterval);move={x:0,z:0};
 $("resultHome").textContent=scoreH;$("resultAway").textContent=scoreA;
 const home=$("homeTeam").value,away=$("awayTeam").value;
 $("resultText").textContent=scoreH>scoreA?`${home} پیروز مسابقه شد!`:scoreH<scoreA?`${away} بازی را برد!`:"مسابقه با نتیجه مساوی تمام شد.";
 show("result");
 window.dispatchEvent(new Event("chatgptfc-match-finished"));
}
function leaveMatch(){running=false;cancelAnimationFrame(raf);clearInterval(matchInterval);move={x:0,z:0};document.body.classList.remove("sprinting");show("home");}
$("exitMatch").onclick=()=>{if(confirm("از مسابقه خارج می‌شوی؟"))leaveMatch();};
$("rematch").onclick=()=>window.startChatGPTFCMatch(careerMode);
$("homeReturn").onclick=()=>{leaveMatch();show("home");};
window.addEventListener("resize",()=>{if(renderer&&camera&&$("match").classList.contains("active")){const host=$("view3d");camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight);}});
})();

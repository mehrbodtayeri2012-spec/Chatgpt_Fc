const teams=["Athletic Club","Atlético de Madrid","CA Osasuna","Celta Vigo","Deportivo Alavés","Elche CF","FC Barcelona","Getafe CF","Girona FC","Levante UD","Rayo Vallecano","RCD Espanyol","RCD Mallorca","Real Betis","Real Madrid","Real Oviedo","Real Sociedad","Sevilla FC","Valencia CF","Villarreal CF"];
const $=id=>document.getElementById(id);
["homeTeam","awayTeam","careerTeam"].forEach(id=>{$(id).innerHTML=teams.map(t=>`<option>${t}</option>`).join("")});
$("homeTeam").value="FC Barcelona";$("awayTeam").value="Real Madrid";
function screen(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));$(id).classList.add("active")}
$("kickBtn").onclick=()=>screen("setup");$("careerBtn").onclick=()=>screen("career");
document.querySelectorAll(".back").forEach(b=>b.onclick=()=>screen("home"));
$("careerStart").onclick=()=>{$("careerMsg").textContent="کریر "+$("careerTeam").value+" انتخاب شد. زیرساخت اولیه کریر آماده است؛ فصل و نقل‌وانتقالات در نسخه‌های بعدی اضافه می‌شوند.";};
let scene,camera,renderer,player,ball,opponent,clock=0,scoreH=0,scoreA=0,move={x:0,z:0},running=false,raf;
function startMatch(){screen("match");$("labelHome").textContent=$("homeTeam").value;$("labelAway").textContent=$("awayTeam").value;scoreH=scoreA=clock=0;$("score").textContent="0 - 0";init3D();running=true;loop();if(window.matchTimer)clearInterval(window.matchTimer);window.matchTimer=setInterval(()=>{if(running){clock++;$("timer").textContent=String(Math.floor(clock/60)).padStart(2,"0")+":"+String(clock%60).padStart(2,"0")}},1000)}
$("playBtn").onclick=startMatch;
function init3D(){
const host=$("view3d");host.innerHTML="";
scene=new THREE.Scene();scene.background=new THREE.Color(0x9bc5dc);scene.fog=new THREE.Fog(0x9bc5dc,65,125);
camera=new THREE.PerspectiveCamera(42,host.clientWidth/host.clientHeight,.1,250);camera.position.set(0,23,29);camera.lookAt(0,0,0);
renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(host.clientWidth,host.clientHeight);host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x34552f,2));let sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(-15,30,12);scene.add(sun);
const grass=new THREE.Mesh(new THREE.PlaneGeometry(48,76),new THREE.MeshStandardMaterial({color:0x238044,roughness:1}));grass.rotation.x=-Math.PI/2;scene.add(grass);
for(let i=0;i<8;i++){let stripe=new THREE.Mesh(new THREE.PlaneGeometry(6,76),new THREE.MeshBasicMaterial({color:i%2?0x278849:0x2d914e}));stripe.rotation.x=-Math.PI/2;stripe.position.set(-21+i*6,0.012,0);scene.add(stripe)}
const lineMat=new THREE.LineBasicMaterial({color:0xffffff});
function line(points){let g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(p[0],.04,p[1])));scene.add(new THREE.Line(g,lineMat))}
line([[-23,-37],[23,-37],[23,37],[-23,37],[-23,-37]]);line([[0,-37],[0,37]]);let circle=new THREE.Mesh(new THREE.RingGeometry(5.8,5.95,64),new THREE.MeshBasicMaterial({color:"white",side:THREE.DoubleSide}));circle.rotation.x=-Math.PI/2;circle.position.y=.05;scene.add(circle);
function makePlayer(color,x,z){let group=new THREE.Group();let shirt=new THREE.Mesh(new THREE.CylinderGeometry(.48,.58,1.1,12),new THREE.MeshStandardMaterial({color}));shirt.position.y=1.15;group.add(shirt);let head=new THREE.Mesh(new THREE.SphereGeometry(.31,12,10),new THREE.MeshStandardMaterial({color:0xd9a77f}));head.position.y=1.95;group.add(head);let legs=new THREE.Mesh(new THREE.BoxGeometry(.65,.75,.35),new THREE.MeshStandardMaterial({color:0x18202b}));legs.position.y=.42;group.add(legs);group.position.set(x,0,z);scene.add(group);return group}
player=makePlayer(0xececec,-5,12);opponent=makePlayer(0xe74747,5,-12);
for(let i=0;i<4;i++){makePlayer(0xececec,-15+i*9, i%2?2:-5);makePlayer(0xe74747,-15+i*9,-22+(i%2)*5)}
ball=new THREE.Mesh(new THREE.SphereGeometry(.34,18,14),new THREE.MeshStandardMaterial({color:0xffffff}));ball.position.set(-4, .4,11);scene.add(ball);
}
function loop(){if(!running)return;raf=requestAnimationFrame(loop);if(player){player.position.x=Math.max(-21,Math.min(21,player.position.x+move.x*.18));player.position.z=Math.max(-35,Math.min(35,player.position.z+move.z*.18));let dx=ball.position.x-player.position.x,dz=ball.position.z-player.position.z;if(Math.hypot(dx,dz)<1.7){ball.position.x=player.position.x+.45;ball.position.z=player.position.z-0.65}opponent.position.x+=Math.sign(ball.position.x-opponent.position.x)*.025;opponent.position.z+=Math.sign(ball.position.z-opponent.position.z)*.025;camera.position.x+=(player.position.x*.18-camera.position.x)*.025;camera.position.z+=(player.position.z+25-camera.position.z)*.025;camera.lookAt(player.position.x*.15,0,0)}renderer.render(scene,camera)}
function setMove(x,z){move={x,z}}document.querySelectorAll("[data-dir]").forEach(b=>{let d=b.dataset.dir;let v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];b.addEventListener("pointerdown",e=>{e.preventDefault();setMove(...v)});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>setMove(0,0)))});
$("shoot").onclick=()=>{if(ball&&player){let dir=new THREE.Vector3(0,0,-1);ball.position.x=player.position.x+dir.x*2;ball.position.z=player.position.z-3; if(ball.position.z < -36){scoreH++;$("score").textContent=scoreH+" - "+scoreA;ball.position.set(0,.4,0)}}};
$("exitMatch").onclick=()=>{running=false;cancelAnimationFrame(raf);clearInterval(window.matchTimer);screen("home")};
window.addEventListener("resize",()=>{if(renderer&&camera&&$("match").classList.contains("active")){let h=$("view3d");camera.aspect=h.clientWidth/h.clientHeight;camera.updateProjectionMatrix();renderer.setSize(h.clientWidth,h.clientHeight)}});

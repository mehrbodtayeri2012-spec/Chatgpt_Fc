(() => {
"use strict";
const C=id=>document.getElementById(id);
const clubs=["Arsenal","Aston Villa","Bournemouth","Brentford","Brighton","Burnley","Chelsea","Crystal Palace","Everton","Fulham","Liverpool","Luton Town","Manchester City","Manchester United","Newcastle United","Nottingham Forest","Sheffield United","Tottenham","West Ham","Wolverhampton"];
const first=["Oliver","Jack","Noah","Liam","Ethan","Leo","Mason","Lucas","Oscar","Theo","Arthur","Daniel","Adam","Ryan","Alex","Hugo","Finn","Max","Ben","Sam","Kai","Mateo","Nico","Rafael","Jude","Milan","Dylan","Aaron","Callum","Ruben"];
const last=["Smith","Johnson","Williams","Brown","Jones","Miller","Wilson","Taylor","Davies","Clark","Walker","Hall","Young","Allen","Wright","King","Scott","Green","Baker","Adams","Turner","Hill","Cooper","Ward","Cox","Gray","Price","Bell","Wood","Reed"];
const positions=["دروازه‌بان","مدافع","مدافع","مدافع","مدافع","هافبک","هافبک","هافبک","هافبک","مهاجم","مهاجم"];
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const money=n=>"€"+(n/1e6).toFixed(1)+"M";
let state=null, market=[];
function makePlayer(pos,level){const age=rand(18,31),ovr=clamp(level+rand(-7,6),54,91);return {id:"p"+Math.random().toString(36).slice(2,10),name:first[rand(0,first.length-1)]+" "+last[rand(0,last.length-1)],pos,age,ovr,pot:clamp(ovr+rand(1,13),ovr,94),value:Math.round((ovr*ovr*1700+rand(0,2e6))/100000)*100000,wage:ovr*850,goals:0,apps:0};}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function makeClub(name,i){let base=i===12?84:i===10?83:i===13?81:i===17?80:rand(73,80);return {name,players:positions.map(p=>makePlayer(p,base)),budget:i===12?180e6:i===10?150e6:i===13?125e6:rand(45,105)*1e6,played:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,formation:"4-3-3",tactic:"متعادل",human:false};}
function generateSchedule(names){
 let arr=names.slice();if(arr.length%2)arr.push("BYE");let rounds=[];
 for(let r=0;r<arr.length-1;r++){let games=[];for(let i=0;i<arr.length/2;i++){let a=arr[i],b=arr[arr.length-1-i];if(r%2)[a,b]=[b,a];games.push({home:a,away:b,done:false,hg:null,ag:null});}rounds.push(games);arr=[arr[0],arr[arr.length-1],...arr.slice(1,-1)];}
 const all=rounds.concat(rounds.map(g=>g.map(m=>({home:m.away,away:m.home,done:false,hg:null,ag:null}))));
 return all;
}
function newCareer(clubName){
 const clubsData=clubs.map((n,i)=>makeClub(n,i));const user=clubsData.find(c=>c.name===clubName)||clubsData[0];user.human=true;user.budget=100e6;
 // Human squad has a consistent, slightly stronger starting core.
 user.players=positions.map((p,i)=>makePlayer(p,78+(i===10?3:0)));
 market=[];for(let i=0;i<42;i++){let p=makePlayer(positions[rand(0,10)],rand(65,84));p.club="بازیکن آزاد";market.push(p);}
 state={club:clubName,clubs:clubsData,week:0,season:1,fixtures:generateSchedule(clubs),news:["به فصل ۲۰۲۶/۲۷ خوش آمدی. هیئت‌مدیره برایت آرزوی موفقیت دارد.","پنجره نقل‌وانتقالات باز است؛ ترکیبت را تقویت کن."],history:[],income:0,expenses:0};
 save();render();openTab("overview");showCareerHub();
}
function save(){try{localStorage.setItem("chatgptfc_career_v3",JSON.stringify({state,market}));}catch(e){}}
function load(){try{let raw=localStorage.getItem("chatgptfc_career_v3");if(raw){let x=JSON.parse(raw);if(x.state&&x.state.fixtures&&x.state.clubs){state=x.state;market=x.market||[];return true;}}}catch(e){}return false;}
function showCareerHub(){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));C("careerHub").classList.add("active");}
function openTab(tab){document.querySelectorAll(".career-tab").forEach(b=>b.classList.toggle("selected",b.dataset.tab===tab));document.querySelectorAll(".career-panel").forEach(p=>p.classList.remove("active"));C("career"+tab[0].toUpperCase()+tab.slice(1)).classList.add("active");render();}
function userClub(){return state.clubs.find(c=>c.name===state.club);}
function sortClubs(){return [...state.clubs].sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);}
function render(){
 if(!state)return;const u=userClub();C("careerClubTitle").textContent=state.club;C("careerSubtitle").textContent=`فصل ${state.season} · هفته ${Math.min(state.week+1,38)} از ۳۸`;C("careerBudget").textContent=money(u.budget);
 C("careerStats").innerHTML=[["رتبه",sortClubs().findIndex(c=>c.name===state.club)+1],["امتیاز",u.pts],["بازی",u.played],["برد",u.w]].map(x=>`<div class="career-stat"><small>${x[0]}</small><b>${x[1]}</b></div>`).join("");
 const games=state.fixtures[state.week]||[];const next=games.find(m=>m.home===state.club||m.away===state.club);
 C("nextMatchCard").innerHTML=next?`<div class="next-match"><div><b>${next.home}</b><small>میزبان</small></div><span>VS</span><div><b>${next.away}</b><small>مهمان</small></div></div><small>هفته ${state.week+1} · ${next.done?`نتیجه ${next.hg} - ${next.ag}`:"هنوز برگزار نشده"}</small>`:"فصل به پایان رسیده است.";
 C("playCareerMatch").disabled=!next||next.done;C("playCareerMatch").style.opacity=(!next||next.done)?.4:1;
 C("careerNews").innerHTML=state.news.slice(-4).reverse().map(n=>`<div class="news-item">${n}</div>`).join("");
 C("boardObjectives").innerHTML=`<div class="objective">پایان فصل در نیمه بالایی جدول <b>${sortClubs().findIndex(c=>c.name===state.club)<10?"در مسیر":"در حال تلاش"}</b></div><div class="objective">حفظ وضعیت مالی مثبت <b>${u.budget>=0?"مطلوب":"هشدار"}</b></div><div class="objective">حداقل ۱۰ پیروزی در لیگ <b>${u.w}/10</b></div>`;
 C("leagueRows").innerHTML=sortClubs().map((c,i)=>`<tr class="${c.name===state.club?"user-row":""}"><td>${i+1}</td><td>${c.name}</td><td>${c.played}</td><td>${c.w}</td><td>${c.d}</td><td>${c.l}</td><td>${c.gf-c.ga}</td><td><b>${c.pts}</b></td></tr>`).join("");
 renderSquad();renderMarket();renderFixtures();renderFinance();
}
function renderSquad(){let u=userClub(),filter=C("positionFilter").value;let arr=u.players.filter(p=>filter==="همه"||p.pos===filter);C("squadCount").textContent=`${u.players.length} بازیکن`;C("squadRows").innerHTML=arr.map(p=>`<div class="player-row"><div class="ovr">${p.ovr}</div><div class="player-main"><b>${p.name}</b><small>${p.pos} · ${p.age} سال · پتانسیل ${p.pot}</small></div><div class="player-price">${money(p.value)}</div><button class="career-action secondary sell-player" data-id="${p.id}" style="width:auto;margin:0;padding:7px 9px">فروش</button></div>`).join("")||"بازیکنی در این پست نیست.";}
function renderMarket(){C("marketRows").innerHTML=market.slice(0,32).map(p=>`<div class="market-row"><div class="ovr">${p.ovr}</div><div class="player-main"><b>${p.name}</b><small>${p.pos} · ${p.age} سال · ${p.pot} POT</small></div><div class="player-price">${money(p.value)}</div><button data-id="${p.id}" class="buy-player" ${userClub().budget<p.value||userClub().players.length>=30?"disabled":""}>خرید</button></div>`).join("")||"بازیکنی در بازار نیست.";}
function renderFixtures(){C("fixtureRows").innerHTML=state.fixtures.map((games,i)=>{const mine=games.find(m=>m.home===state.club||m.away===state.club);return mine?`<div class="fixture-row"><small>هفته ${i+1}</small><b>${mine.home} - ${mine.away}</b><span class="fixture-result">${mine.done?mine.hg+" : "+mine.ag:"—"}</span></div>`:"";}).join("");}
function renderFinance(){const u=userClub(),wages=u.players.reduce((s,p)=>s+p.wage,0);C("financeRows").innerHTML=[["بودجه فعلی",money(u.budget)],["ارزش ترکیب",money(u.players.reduce((s,p)=>s+p.value,0))],["دستمزد هفتگی",money(wages)],["درآمد فصل",money(state.income)],["هزینه فصل",money(state.expenses)]].map(x=>`<div class="finance-row"><span>${x[0]}</span><b>${x[1]}</b></div>`).join("");C("newsFeed").innerHTML=state.news.slice().reverse().map(n=>`<div class="news-item">${n}</div>`).join("");}
function simScore(a,b){let as=a.players.reduce((s,p)=>s+p.ovr,0)/a.players.length,bs=b.players.reduce((s,p)=>s+p.ovr,0)/b.players.length;let h=clamp(Math.round(rand(0,3)+(as-bs)/17),0,5),v=clamp(Math.round(rand(0,3)+(bs-as)/17),0,5);return [h,v];}
function updateTable(home,away,hg,ag){home.played++;away.played++;home.gf+=hg;home.ga+=ag;away.gf+=ag;away.ga+=hg;if(hg>ag){home.w++;home.pts+=3;away.l++;}else if(hg<ag){away.w++;away.pts+=3;home.l++;}else{home.d++;away.d++;home.pts++;away.pts++;}}
function simulateWeek(){if(state.week>=38)return;const games=state.fixtures[state.week];games.forEach(m=>{if(m.done)return;let h=state.clubs.find(c=>c.name===m.home),a=state.clubs.find(c=>c.name===m.away);let [hg,ag]=simScore(h,a);m.hg=hg;m.ag=ag;m.done=true;updateTable(h,a,hg,ag);if(h.human||a.human){state.news.push(`${m.home} ${hg} - ${ag} ${m.away}: نتیجه مسابقه شما در هفته ${state.week+1}.`);}});
 const u=userClub();u.budget+=2.2e6;state.income+=2.2e6;state.expenses+=u.players.reduce((s,p)=>s+p.wage,0);u.budget-=u.players.reduce((s,p)=>s+p.wage,0);
 // AI clubs occasionally improve their squad if affordable.
 state.clubs.filter(c=>!c.human).forEach(c=>{if(Math.random()<.14&&c.players.length<25&&c.budget>12e6){let p=makePlayer(positions[rand(0,10)],rand(68,79));c.players.push(p);c.budget-=p.value;}});
 state.week++;if(state.week===38){state.news.push(`فصل ${state.season} به پایان رسید. قهرمان: ${sortClubs()[0].name}.`);state.news.push("برای شروع فصل جدید، کریر تازه بساز؛ ادامه چندفصلی در به‌روزرسانی بعدی تکمیل می‌شود.");}
 save();render();openTab("overview");
}
function buy(id){let p=market.find(x=>x.id===id),u=userClub();if(!p||u.budget<p.value||u.players.length>=30)return;u.budget-=p.value;state.expenses+=p.value;p.club=state.club;u.players.push(p);market=market.filter(x=>x.id!==id);state.news.push(`${state.club} با ${p.name} قرارداد امضا کرد (${money(p.value)}).`);save();render();}
function sell(id){let u=userClub(),p=u.players.find(x=>x.id===id);if(!p||u.players.length<=11)return;let fee=Math.round(p.value*.78);u.budget+=fee;state.income+=fee;u.players=u.players.filter(x=>x.id!==id);state.news.push(`${p.name} با مبلغ ${money(fee)} از ${state.club} جدا شد.`);save();render();}
function playCareer(){
 let g=(state.fixtures[state.week]||[]).find(m=>m.home===state.club||m.away===state.club);
 if(!g||g.done)return;
 C("homeTeam").value=g.home;C("awayTeam").value=g.away;C("weather").value="night";C("matchLength").value="180";
 window.__careerPending=true;window.__careerFixture={week:state.week,home:g.home,away:g.away};
 window.startChatGPTFCMatch(true);
}
function finishCareerResult(){if(!window.__careerPending||!window.__careerFixture)return;const f=window.__careerFixture;let g=state.fixtures[f.week].find(m=>m.home===f.home&&m.away===f.away);if(!g||g.done){window.__careerPending=false;return;}let u=userClub();let opponent=state.clubs.find(c=>c.name===(g.home===state.club?g.away:g.home));let hg=Number(C("resultHome").textContent),ag=Number(C("resultAway").textContent);g.hg=hg;g.ag=ag;g.done=true;updateTable(state.clubs.find(c=>c.name===g.home),state.clubs.find(c=>c.name===g.away),hg,ag);state.news.push(`نتیجه مسابقه کریر: ${g.home} ${hg} - ${ag} ${g.away}.`);window.__careerPending=false;window.__careerFixture=null;save();}
C("careerBtn").onclick=()=>{if(load()){render();showCareerHub();}else{C("careerTeam").value="Manchester United";document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));C("career").classList.add("active");}};
C("careerStart").onclick=()=>newCareer(C("careerTeam").value);
C("saveCareer").onclick=()=>{save();alert("بازی ذخیره شد.");};
C("newCareer").onclick=()=>{if(confirm("کریر فعلی جایگزین شود؟")){localStorage.removeItem("chatgptfc_career_v3");document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));C("career").classList.add("active");}};
C("simulateWeek").onclick=()=>{if(confirm("نتایج تمام مسابقات این هفته شبیه‌سازی شود؟"))simulateWeek();};
C("playCareerMatch").onclick=playCareer;
C("positionFilter").onchange=renderSquad;
document.querySelectorAll(".career-tab").forEach(b=>b.onclick=()=>openTab(b.dataset.tab));
document.querySelectorAll(".back-home").forEach(b=>b.onclick=()=>{document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));C("home").classList.add("active");});
C("marketRows").addEventListener("click",e=>{let b=e.target.closest(".buy-player");if(b)buy(b.dataset.id);});
C("squadRows").addEventListener("click",e=>{let b=e.target.closest(".sell-player");if(b&&confirm("این بازیکن فروخته شود؟"))sell(b.dataset.id);});
const originalFinish=window.finishMatch;
document.addEventListener("click",e=>{if(e.target.id==="homeReturn"&&state)render();});
window.addEventListener("chatgptfc-match-finished",finishCareerResult);
window.addEventListener("storage",()=>{});
if(!C("careerBtn").dataset.bound){C("careerBtn").dataset.bound="1";}
})();
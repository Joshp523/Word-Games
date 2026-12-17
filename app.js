// Own sign-in slot so the Word Games never replace another app's login on joshp523.github.io
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{storageKey:'word-games-auth'}});
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Randomness: the browser's cryptographic generator (the kind used for passwords), with an unbiased pick of 0..n-1,
// and a Fisher-Yates shuffle, where every ordering is equally likely.
const rnd=n=>{const lim=Math.floor(4294967296/n)*n,u=new Uint32Array(1);let x;do{crypto.getRandomValues(u);x=u[0]}while(x>=lim);return x%n};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const KINDS={ogle:['Ogle','a game of hidden words'],categories:['Categories','a game of quick wit'],codemaster:['Codemaster','win together, or fall together'],pinto:['Pinto','five in a row, or five captures'],rabble:['Rabble','a game of tiles and cunning']};
const DICE='AAEEGN ABBJOO ACHOPS AFFKPS AOOTTW CIMOTU DEILRX DELRVY DISTTY EEGHNW EEINSU EHRTVW EIOSST ELRTTY HIMNQU HLNNRZ'.split(' ');
const CATS=`Boy’s name|Girl’s name|City|Country|U.S. state|Animal|Bird|Fish|Insect|Flower|Tree|Vegetable|Fruit|Something cold|Something hot|Something sweet|Something sour|Something spicy|Something crunchy|Something sticky|Something round|Something soft|Something loud|Something shiny|Something expensive|Something cheap|Something heavy|Something fragile|Something in the kitchen|Something in the bathroom|Something in the bedroom|Something in a garage|Something in a toolbox|Something in a purse|Something in a backpack|Something at the beach|Something at a zoo|Something at a circus|Something at a wedding|Something at a funeral|Something at a carnival|Something at the airport|Something in a hospital|Something in a classroom|Something in a library|Something in a museum|Something in a park|Something in the sky|Something in the ocean|Something in a forest|Something in the desert|Something you wear|Something you wear on your feet|Something you wear on your head|Something you can sit on|Something you can ride|Something you can fold|Something you can break|Something you can plug in|Something you can read|Something you eat with a spoon|Something you drink|Something you plant|Something you collect|Something you throw away|Something you lose|Something you save|Something you do on a date|Something you do at night|Something you do on vacation|Something you do to relax|Something you do at work|Something you do with your hands|Something you do in the rain|Something you do in the snow|Something with wheels|Something with wings|Something with a shell|Something with stripes|Something with spots|Something green|Something red|Something yellow|Something blue|Something white|Something black|Something orange|Something purple|Something brown|Something pink|Something gold|Something that flies|Something that swims|Something that glows|Something that melts|Something that bounces|Something that spins|Something that squeaks|Something that smells good|Something that smells bad|Something slippery|Something sharp|Something scary|Something funny|Something old|Something tiny|Something huge|Something tall|A famous book|A famous movie|A famous actor|A famous singer|A famous athlete|A famous scientist|A famous painter|A famous leader|A famous building|A famous river|A famous mountain|A famous island|A famous landmark|A cartoon character|A fairy-tale character|A superhero|A villain|A video game|A board game|A card game|A sport|An Olympic event|A kind of dance|A musical instrument|A kind of music|A song title|A TV show|A magazine|A school subject|A profession|A job with a uniform|A tool|A kitchen appliance|A piece of furniture|A piece of clothing|A kind of hat|A kind of shoe|A kind of bread|A kind of cheese|A kind of pasta|A kind of soup|A kind of candy|A kind of cookie|A kind of cake|A breakfast food|A snack food|A fast food|A dessert|An ice cream flavor|A pizza topping|A sandwich filling|A spice or herb|A drink with ice|A breed of dog|A breed of cat|A farm animal|A wild animal|A baby animal|A reptile|A sea creature|A dinosaur|A gemstone|A metal|A fabric|A shape|A unit of measure|A vehicle|A holiday|A month or season|A body part|An illness|A hobby|A toy|A street name|A type of store|A restaurant chain|A brand name|A language|A currency|A planet or star|A weather event|A natural disaster|A type of boat|A type of building|A room in a house|A thing with a handle|A thing with a button|A thing with a lid|A thing with a cord|A thing with a screen|A thing with keys|A thing with a string|A thing with pages|A thing with teeth|A thing with a tail`.split('|');
const WORDS='Apple Arrow Baker Ball Bank Bark Bat Bear Bell Berry Bill Bird Block Board Bolt Bomb Bottle Bridge Brush Button Cake Camp Cap Card Carrot Castle Cat Chair Check Chest Church Circle Clock Cloud Club Coat Code Comb Cook Cotton Court Cow Crane Crown Cup Desk Diamond Doctor Dog Door Dragon Dress Drum Duck Eagle Engine Eye Fair Fan Farm Fence Field Fire Fish Flag Fly Foot Forest Fork Fox Frog Game Garden Gas Ghost Glass Glove Gold Grass Ham Hand Hawk Heart Hood Horn Horse Ice Iron Jack Jam Judge Key King Kite Knife Knight Lab Lamp Lead Leaf Lemon Light Line Lion Lock Mail Match Mine Mint Moon Mouse Nail Net Night Note Nut Oil Olive Opera Orange Palm Pan Paper Park Party Pass Pen Pie Pilot Pin Pipe Pitch Plane Plate Pool Post Press Queen Rabbit Ring River Robin Rock Rose Row Ruler Saw Scale School Screen Seal Ship Shoe Shop Sink Slip Snow Soldier Spider Spring Star Stick Stock Storm Table Tag Tail Temple Tick Tie Tower Track Train Trip Tube Wall Watch Wave Web Whale Wind Wing Wolf Yard'.split(' ');
const SEED={
 ogle:()=>({board:shuf(DICE).map(d=>{const c=d[rnd(6)];return c=='Q'?'Qu':c})}),
 categories:(prev=[])=>{const A=[...'ABCDEFGHIJKLMNOPRSTW'],ul=prev.map(p=>p.letter),uc=prev.flatMap(p=>p.cats||[]);const L=A.filter(l=>!ul.includes(l));let P=CATS.filter(c=>!uc.includes(c));if(P.length<10)P=CATS;return{letter:shuf(L.length?L:A)[0],cats:shuf(P).slice(0,10)}},
 codemaster:()=>({words:shuf(WORDS).slice(0,25).map(w=>w.toUpperCase())}),
 pinto:()=>({first:rnd(2)}),
 rabble:()=>({bag:shuf('A9B2C2D4E12F2G3H2I9J1K1L4M2N6O8P2Q1R6S4T6U4V2W2X1Y2Z1?2'.match(/[A-Z?]\d+/g).flatMap(x=>Array(+x.slice(1)).fill(x[0])))})};
const TWO=['codemaster','pinto'];
const CAT_SECS=60,OGLE_SECS=180,LIM=5,saved=()=>localStorage.getItem('rr_name')||'';
let me=null,G=null,PL=[],moves=[],disp=[],reveals=[],names={},key=null,timer=null,lastSig='',CUR=1,started=false;
// Live updates: while a shared game is open, Supabase tells us the instant the other player moves,
// so back-and-forth play feels immediate. Polling stays on as a safety net.
let RT=null,rtT=0;
const unlive=()=>{clearTimeout(rtT);try{if(RT)sb.removeChannel(RT)}catch(e){}RT=null};
const soon=()=>{clearTimeout(rtT);rtT=setTimeout(()=>{if(G&&!G.solo&&!document.hidden)draw()},40)};
const goLive=id=>{unlive();try{RT=sb.channel('wg-'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'wg_moves',filter:'game_id=eq.'+id},soon).on('postgres_changes',{event:'UPDATE',schema:'public',table:'wg_games',filter:'id=eq.'+id},soon).subscribe()}catch(e){RT=null}};
const svg=(k,h,c='o')=>{const o=ORN[k];return `<svg class="${c}" viewBox="0 0 ${o.w} ${o.h}" height="${h}" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${o.d}"/></svg>`};
const frame=(t,s,b)=>`<div class="pg"><div class="fr">${['tl','tr','bl','br'].map(c=>svg('cn',120,'cn k-'+c)).join('')}${svg('fl',60)}<h1${Object.values(KINDS).some(k=>k[0]==t)?' class="gname"':''}>${t}</h1><p class="sub">${s}</p>${svg('dv',44)}${b}${svg('dv',56)}</div></div>`;
const shell=b=>{const y=scrollY;document.documentElement.dataset.t=document.body.dataset.t=G.kind;app.innerHTML=frame(KINDS[G.kind][0],KINDS[G.kind][1],wbox()+b);scrollTo(0,y);tick()};
const nm=id=>esc(names[id]||'…'),opp=()=>(PL.find(x=>x.player!=me)||{}).player;
const fatal=m=>app.innerHTML=frame('Alas','something went wrong',`<div class="row"><div class="pn"><p>${esc(m)}</p><p><em>Check config.js, run wg_schema.sql, and enable anonymous sign-ins in Supabase.</em></p></div></div>`);
async function pushOn(){try{if(!('serviceWorker' in navigator&&'PushManager' in window))return false;const reg=await navigator.serviceWorker.getRegistration(),sub=reg&&await reg.pushManager.getSubscription();
 if(sub){const j=sub.toJSON();sb.from('wg_push_subs').upsert({endpoint:j.endpoint,player:me,sub:j},{onConflict:'endpoint'}).then(()=>{})}return !!sub}catch(e){return false}}

async function subscribe(){try{
 const reg=await navigator.serviceWorker.register('sw.js');if(await Notification.requestPermission()!='granted')return 'Notifications are blocked for this site. You can allow them in Settings → Notifications.';
 const u=VAPID_PUBLIC_KEY.replace(/-/g,'+').replace(/_/g,'/'),raw=atob(u+'='.repeat((4-u.length%4)%4));
 const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(raw,c=>c.charCodeAt(0))}),j=sub.toJSON();
 const {error}=await sb.from('wg_push_subs').upsert({endpoint:j.endpoint,player:me,sub:j},{onConflict:'endpoint'});return error?error.message:null}catch(e){return e.message||'Could not turn on alerts.'}}

/* ---------- phone prompts: add to home screen, then turn alerts (shown once in a while, never on a computer) ---------- */
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),PHONE=IOS||/Android/i.test(UA);
const STANDALONE=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let BIP=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e});
const snoozed=k=>+(localStorage.getItem('wg_snooze_'+k)||0)>Date.now(),snooze=(k,d)=>localStorage.setItem('wg_snooze_'+k,Date.now()+d*864e5);
const SHARE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
function sheet(h){closeSheet();const d=document.createElement('div');d.id='sheet';d.innerHTML=`<div class="sh-bg" data-a="sheetx"></div><div class="sh pn" role="dialog" aria-modal="true">${h}</div>`;document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'))}
const closeSheet=()=>{const d=document.getElementById('sheet');if(d)d.remove()};
async function nudge(on){
 if(!PHONE||document.getElementById('sheet'))return;
 const canPush='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
 if(!STANDALONE()&&!snoozed('install')){
  const how=IOS?`<ol class="sh-steps"><li>Tap the Share button ${SHARE} at the bottom of Safari.</li><li>Scroll down and tap <strong>Add to Home Screen</strong>.</li><li>Tap <strong>Add</strong>, then open Word Games from your home screen.</li></ol>`
   :BIP?'':`<ol class="sh-steps"><li>Tap the <strong>⋮</strong> menu at the top of the browser.</li><li>Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.</li></ol>`;
  return sheet(`<h2>Keep Word Games on Your Phone</h2><p>Put it on your home screen and it opens like an app, full screen. It’s also the only way your phone can tell you when it’s your turn.</p>${how}${BIP?'<button class="btn" data-a="install">Add to Home Screen</button>':''}<button class="btn ghost" data-a="later" data-v="install">Not Now</button>`)}
 if(on||!canPush||Notification.permission=='denied'||!VAPID_PUBLIC_KEY||VAPID_PUBLIC_KEY.startsWith('YOUR'))return;
 if(Notification.permission=='granted'){if(!await subscribe())lobby();return}   // already allowed once: switch alerts on quietly
 if(snoozed('alerts'))return;
 sheet(`<h2>Never Miss Your Turn</h2><p>Your phone will let you know when someone plays a word, joins your game, or the results are in. Nothing else.</p><button class="btn" data-a="alertson">Turn On Turn Alerts</button><button class="btn ghost" data-a="later" data-v="alerts">Not Now</button>`)}

/* ---------- solo games (Ogle, Categories): kept on this device only, never in the Hall of Winners ---------- */
const soloK=k=>'wg_solo_'+k,getSolo=k=>{try{return JSON.parse(localStorage.getItem(soloK(k)))}catch(e){return null}},putSolo=g=>localStorage.setItem(soloK(g.kind),JSON.stringify(g));
const newSolo=k=>{const g={id:'solo_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),kind:k,seed:SEED[k](),status:'active',max_players:1,code:'SOLO-'+k.toUpperCase(),solo:true,moves:[]};putSolo(g);return g};
const bestK=k=>'wg_best_'+k;
let joinedNow=false;
async function put(payload){if(G.solo){const g=getSolo(G.kind);if(!g||g.id!=G.id)return;g.moves.push({id:g.moves.length+1,game_id:g.id,player:me,payload});putSolo(g);G=g;return{}}return sb.from('wg_moves').insert({game_id:G.id,player:me,payload})}

/* ---------- login ---------- */
function showLogin(){clearInterval(timer);unlive();G=null;me=null;document.documentElement.dataset.t=document.body.dataset.t='lobby';
 app.innerHTML=frame('Welcome','who is playing?',`<div class="row"><div class="pn"><h2>Your Name</h2><p>Type your name to see all your games, on any device. There is no password, so use the same spelling every time.</p><label for="nm">Name</label><input id="nm" maxlength="20" value="${esc(saved())}" autocomplete="name" autocapitalize="words"><button class="btn" data-a="login">Enter</button></div></div>`)}
async function login(n){const {data,error}=await sb.rpc('wg_login',{p_name:n});if(error){alert(error.message);return false}me=data;localStorage.setItem('rr_name',n.trim());return true}
async function init(){
 try{let {data:{session}}=await sb.auth.getSession();if(!session){const r=await sb.auth.signInAnonymously();if(r.error)throw r.error}
  if(saved()&&await login(saved()))return start();showLogin()}catch(e){fatal(e.message||e)}}
const start=()=>{if(!started){started=true;addEventListener('hashchange',route)}route()};
async function route(){
 clearInterval(timer);unlive();if(!me)return showLogin();
 const c=location.hash.slice(1).toUpperCase();
 if(c.startsWith('SOLO-')){const g=getSolo(c.slice(5).toLowerCase());if(!g){location.hash='';return}G=g;key=null;lastSig='';return draw()}
 if(c.length!=4)return lobby();
 let {data:g}=await sb.from('wg_games').select('*').eq('code',c).maybeSingle();
 if(!g){const r=await sb.rpc('wg_join_game',{p_code:c,p_name:saved()});if(r.error){alert(r.error.message);location.hash='';return}g=r.data;joinedNow=true}
 G=g;key=null;lastSig='';RB.pend=new Map();RB.sel=null;RB.ex=null;RB.sig=-1;await draw();goLive(G.id);timer=setInterval(()=>{if(!document.hidden)draw()},G.kind=='pinto'?1500:4000);if(joinedNow){joinedNow=false;pingAlerts({joined:me})}
}

/* ---------- lobby ---------- */
const hidLocal=()=>{try{return JSON.parse(localStorage.getItem('rr_hid')||'[]')}catch(e){return[]}};
function turnOf(g,mv,pl){
 if(g.status=='finished')return'finished';
 if(g.status=='waiting')return`waiting for players (${pl.length}/${g.max_players})`;
 if(g.kind=='rabble'){const r=mv.filter(m=>m.payload.play||m.payload.pass||m.payload.exch).at(-1),i=r?pl.findIndex(x=>x.player==r.player):-1;return pl[(i+1)%pl.length].player==me?'your turn':"opponent's turn"}
 if(g.kind=='pinto'){const P=pstate(g,mv,pl);return P.over?'game over, play again?':P.turn==me?'your turn':"opponent's turn"}
 if(g.kind=='codemaster'){const lm=mv.at(-1),open=lm&&lm.payload.clue;return(open?g.p2==me:g.p1==me)?'your turn':"opponent's turn"}
 const c=rnds(g,mv,pl),n=c.cur.n,did=p=>sub(n,p,mv);
 if(!did(me))return'your turn';if(!pl.every(x=>did(x.player)))return'waiting on others';
 if(c.req)return c.req.by!=me&&!c.req.acc.has(me)?'your turn':'waiting on others';return'round complete'}
// Supabase hands back at most 1,000 rows per request. Busy players have far more moves than that across
// their games, and the cut-off used to drop the newest ones, so the lobby showed stale turns. Fetch in pages.
async function allMoves(ids){const out=[];for(let i=0;i<ids.length;i+=60){const part=ids.slice(i,i+60);for(let from=0;;from+=1000){
 const {data,error}=await sb.from('wg_moves').select('game_id,player,payload,id').in('game_id',part).order('id').range(from,from+999);if(error||!data)break;out.push(...data);if(data.length<1000)break}}
 return out.sort((a,b)=>a.id-b.id)}
// Before Play Again kept a running match at one table, each rematch made a brand-new game. Quietly close
// those old one-off Pinto games once they're over and a newer Pinto game with the same person exists.
const TIDIED=new Set();
function tidyPinto(vis,MV,GP){const seen=new Set();
 for(const x of vis){if(x.kind!='pinto'||x.status=='finished')continue;const pl=GP[x.id]||[],o=pl.find(p=>p.player!=me);if(!o)continue;
  if(!seen.has(o.player)){seen.add(o.player);continue}   // newest game with this person: keep it
  if(TIDIED.has(x.id))continue;let P;try{P=pstate(x,MV[x.id]||[],pl)}catch(e){continue}if(!P.over)continue;
  TIDIED.add(x.id);sb.rpc('wg_finish_game',{p_game:x.id,p_victors:null,p_score:null}).then(()=>{},()=>{})}}
// A tap that lands just as the lobby refreshes could open the row that slid under your finger. Hold refreshes briefly after any touch.
let TOUCH=0;['pointerdown','touchstart'].forEach(e=>addEventListener(e,()=>{TOUCH=Date.now()},{passive:true,capture:true}));
let PW=[];const askOf=x=>PW.find(q=>q.game_id==x.id&&q.added_by!=me);
let SENT={};const pname=id=>(AV[id]||{}).name||names[id]||'someone';
function rowLabel(x,mv,pl){const inv=(SENT[x.id]||[]).filter(id=>!pl.some(p=>p.player==id)),on=[...pl.filter(p=>p.player!=me).map(p=>esc(p.name)),...inv.map(id=>esc(pname(id)))].join(', '),t=turnOf(x,mv,pl),q=askOf(x);
 if(x.status=='waiting'&&inv.length)return `${KINDS[x.kind][0]} with ${on}<br><em>waiting for ${inv.map(id=>esc(pname(id))).join(' & ')} to start</em>`;
 if(q)return `${KINDS[x.kind][0]} with ${on}<br><span class="yt">Approve “${esc(q.word)}”</span>`;
 let sc='';if(x.kind=='pinto'&&x.status!='waiting'){try{const P=pstate(x,mv,pl),o=pl.find(p=>p.player!=me);if(o&&(P.round>1||P.over))sc=` <em>· ${x.status=='finished'?'final ':''}${P.score[me]||0}–${P.score[o.player]||0}</em>`}catch(e){}}
 return(on?`${KINDS[x.kind][0]} with ${on}`:`${KINDS[x.kind][0]} — invite ${x.code}`)+`<br>${t=='your turn'?'<span class="yt">Your turn</span>':`<em>${t}</em>`}${sc}`}
/* Hall of Winners: the single best result ever recorded for each game.
   Ogle, Rabble, Categories: the winner's points (first number of the score). Matches scored in rounds are skipped.
   Codemaster: the win with the most turns to spare. */
function best(x){const s=x.score||'';if(x.kind=='codemaster'){const m=/(\d+) turns? spare/.exec(s);return m?+m[1]:0}if(/rounds/.test(s)||!x.victors||x.victors=='A draw')return null;const m=/^\s*(\d+)/.exec(s);return m?+m[1]:null}
function hall(rows){return['ogle','rabble','categories','codemaster'].map(k=>{let top=null;for(const x of rows){if(x.kind!=k)continue;const v=best(x);if(v==null)continue;if(!top||v>top.v)top={x,v}}
 const what=top?(k=='codemaster'?`${top.v} turn${top.v==1?'':'s'} to spare`:`${top.v} point${top.v==1?'':'s'}`):'';
 return `<div class="hl"><div class="gm"><span><strong>${KINDS[k][0]}</strong></span>${top?`<em>${new Date(top.x.won_at).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</em>`:''}</div><p>${top?`${esc(top.x.victors)} — ${what}`:'No high score yet.'}</p></div>`}).join('')}
/* The lobby checks for news every 8 seconds while it's on screen, and right away when you come back to the app.
   A quiet check only redraws when something changed, and never while you're typing a code or a sheet is open.
   Games where it's your turn go to the top, and the count shows on the app icon (where the phone allows it). */
let LOBSIG='',MYTURN=new Set();
function turnBadge(n){document.title=(n?`(${n}) `:'')+TITLE0;try{if(navigator.setAppBadge)n?navigator.setAppBadge(n):navigator.clearAppBadge()}catch(e){}}
const TITLE0=document.title.replace(/^\(\d+\) /,'');
/* ---------- players, pictures and challenges ----------
   Everyone who has signed in appears in the Challenge panel with their picture. Pick one to three players,
   then a game: they get an invitation in their lobby (and a phone alert). Josh can hide people from the list. */
let PLAYERS=[],SELP=new Set();const AV={};
const isJosh=()=>((AV[me]||{}).name||saved()).trim().toLowerCase()==='josh';
const face=(id,s=34)=>{const p=AV[id]||{},n=(p.name||names[id]||'?').trim();return `<span class="av" style="--s:${s}px">${p.avatar?`<img src="${p.avatar}" alt="">`:`<i>${esc(n.slice(0,1).toUpperCase())}</i>`}</span>`};
const faces=ids=>ids.length?`<span class="avs">${ids.slice(0,3).map(id=>face(id,26)).join('')}</span>`:'';
function invitesHTML(L){return L.map(i=>`<div class="gm hl up"><a href="#${esc(i.code||'')}" style="color:inherit;text-decoration:none;flex:1"><span class="avs">${face(i.from_player,26)}</span>${esc((KINDS[i.kind]||[i.kind])[0]||'')} with ${esc(i.from_name||'Someone')}<br><span class="yt">New challenge · tap to play</span></a><button class="lnk" data-a="decline" data-v="${i.id}">No thanks</button></div>`).join('')}
function challengeHTML(){const J=isJosh(),L=PLAYERS.filter(x=>x.id!==me);const n=SELP.size;
 return `<div class="pn ch"><h2>Challenge</h2><div class="plist">
  <label class="pchip mine" title="Change your picture">${face(me,52)}<span>You</span><input type="file" accept="image/*" id="avf" hidden></label>
  ${L.map(x=>`<button class="pchip${SELP.has(x.id)?' sel':''}" data-a="pick" data-v="${x.id}" aria-pressed="${SELP.has(x.id)}">${face(x.id,52)}<span>${esc(x.name)}</span></button>`).join('')||'<p class="ex"><em>Nobody to challenge yet. Players appear here after their first game.</em></p>'}</div>
  <div class="chgo">${['rabble','ogle','categories','codemaster','pinto'].map(k=>`<button class="btn${n?'':' ghost'}" data-a="challenge" data-v="${k}"${!n||(TWO.includes(k)&&n!==1)?' disabled':''}>${KINDS[k][0]}</button>`).join('')}</div>${J?`<div class="chjo"${n===1?'':' hidden'}><button class="btn ghost" data-a="hidep">Delete Player</button><label class="btn ghost">${joPhoto()}<input type="file" accept="image/*" id="avo" hidden></label></div>`:''}</div>`}
const one=()=>SELP.size===1?[...SELP][0]:null;
const joPhoto=()=>{const p=AV[one()]||{};return p.avatar?'Change Photo':'Add Photo'};
function joSync(){const b=document.querySelector('.chjo');if(!b)return;b.hidden=!one();const l=b.querySelector('label');if(l&&l.firstChild)l.firstChild.textContent=joPhoto()}
const STY=()=>{try{return localStorage.getItem('wg_style')||'ornate'}catch(e){return'ornate'}};
const styleToggle=()=>`<div class="sty" role="group" aria-label="Look"><button class="${STY()=='ornate'?'on':''}" data-a="style" data-v="ornate">Ornate</button><button class="${STY()=='min'?'on':''}" data-a="style" data-v="min">Understated</button></div>`;
function applyStyle(){document.documentElement.classList.toggle('min',STY()=='min')}applyStyle();
async function setAvatar(file,who){if(!file)return;const id=who||me;const img=new Image(),url=URL.createObjectURL(file);img.src=url;await img.decode().catch(()=>{});
 const S=192,c=document.createElement('canvas');c.width=c.height=S;const k=Math.max(S/img.width,S/img.height),w=img.width*k,h=img.height*k;c.getContext('2d').drawImage(img,(S-w)/2,(S-h)/2,w,h);URL.revokeObjectURL(url);
 const d=c.toDataURL('image/jpeg',.82);const {error}=id==me?await sb.rpc('wg_set_avatar',{p_me:me,p_img:d}):await sb.rpc('wg_set_player_avatar',{p_me:me,p_id:id,p_img:d});if(error)return alert('Couldn’t save that picture. '+error.message);AV[id]={...(AV[id]||{}),avatar:d};LOBSIG='';lobby()}
document.addEventListener('change',e=>{const t=e.target;if(!t)return;if(t.id==='avf')setAvatar(t.files[0]);if(t.id==='avo'&&one())setAvatar(t.files[0],one())});
async function lobby(quiet){
 if(quiet&&(G||location.hash.length>1))return;
 if(!quiet){G=null;document.documentElement.dataset.t=document.body.dataset.t='lobby'}const on=quiet?true:await pushOn();
 const [g,w,h,pl,iv,mine,pw]=await Promise.all([sb.from('wg_games').select('*').order('created_at',{ascending:false}).limit(300),sb.from('wg_winners').select('*').order('won_at',{ascending:false}).limit(1000),sb.from('wg_hidden').select('game_id'),
  sb.rpc('wg_player_list'),sb.from('wg_invites').select('*').or(`player.eq.${me},from_player.eq.${me}`).order('created_at',{ascending:false}),sb.from('wg_players').select('id,name,avatar').eq('id',me).maybeSingle(),sb.from('wg_words').select('word,game_id,added_by').eq('status','pending')]);PW=pw&&!pw.error?pw.data||[]:[];
 if(!quiet)sb.rpc('wg_seen',{p_me:me}).then(()=>{},()=>{});
 if(!pl.error){PLAYERS=pl.data||[];PLAYERS.forEach(x=>{AV[x.id]=x})}if(mine&&mine.data)AV[me]={...(AV[me]||{}),...mine.data};const IVA=iv.error?[]:(iv.data||[]),INV=IVA.filter(i=>i.player==me);SENT={};IVA.filter(i=>i.from_player==me).forEach(i=>(SENT[i.game_id]=SENT[i.game_id]||[]).push(i.player));
 const solo=['ogle','categories'].map(getSolo).filter(x=>x&&x.status!='finished');
 const hid=new Set([...(h.data||[]).map(r=>r.game_id),...hidLocal()]),vis=(()=>{const a=(g.data||[]).filter(x=>!hid.has(x.id));return [...a.filter(x=>x.status!='finished'),...a.filter(x=>x.status=='finished').slice(0,8)]})(),MV={},GP={};
 if(vis.length){const ids=vis.map(x=>x.id),[m,p]=await Promise.all([allMoves(ids),sb.from('wg_game_players').select('*').in('game_id',ids).order('seat')]);
  m.forEach(x=>(MV[x.game_id]=MV[x.game_id]||[]).push(x));(p.data||[]).forEach(x=>(GP[x.game_id]=GP[x.game_id]||[]).push(x));tidyPinto(vis,MV,GP)}
 const TT={};for(const x of vis){try{TT[x.id]=turnOf(x,MV[x.id]||[],GP[x.id]||[])}catch(e){TT[x.id]=''}}
 vis.sort((a,b)=>(TT[b.id]=='your turn')-(TT[a.id]=='your turn'));
 const now=new Set(vis.filter(x=>TT[x.id]=='your turn').map(x=>x.code)),fresh=[...now].filter(c=>!MYTURN.has(c));
 const sig=vis.map(x=>x.id+':'+TT[x.id]).join()+'|'+solo.length+'|'+(w.data||[]).length+'|'+INV.map(i=>i.id).join()+'|'+PLAYERS.map(x=>x.id+(x.avatar||'').length).join()+(AV[me]&&AV[me].avatar||'').length;
 if(quiet){if(G||location.hash.length>1||sig===LOBSIG||Date.now()-TOUCH<4000)return;const ae=document.activeElement;
  if(document.getElementById('sheet')||SELP.size||(ae&&/INPUT|SELECT|TEXTAREA/.test(ae.tagName))||($('#jc')&&$('#jc').value))return}
 LOBSIG=sig;MYTURN=now;turnBadge(now.size+INV.length);
 app.innerHTML=frame('The Lobby','begin a game, or enter an invite code',`<p class="sub">Playing as <strong>${esc(saved())}</strong> <button class="lnk" data-a="logout">Not you?</button></p><div class="lg">
 <div class="pn"><h2>Your Games</h2>${invitesHTML(INV)}${solo.map(x=>{const m=x.moves.filter(v=>v.payload.words||v.payload.answers).length,R=1+x.moves.filter(v=>v.payload.rematch).length,up=m<R;return `<div class="gm hl${up?' up':''}"><a href="#${x.code}" style="color:inherit;text-decoration:none;flex:1">${KINDS[x.kind][0]} — solo practice<br>${up?'<span class="yt">Your turn</span>':'<em>round complete</em>'}</a><button class="lnk" data-a="hidesolo" data-v="${x.kind}">Remove</button></div>`}).join('')}${vis.map(x=>`<div class="gm hl${askOf(x)||turnOf(x,MV[x.id]||[],GP[x.id]||[])=='your turn'?' up':''}"><a href="#${x.code}" style="color:inherit;text-decoration:none;flex:1">${faces([...(GP[x.id]||[]).map(p=>p.player),...(SENT[x.id]||[])].filter((p,i,a)=>p!=me&&a.indexOf(p)==i))}${rowLabel(x,MV[x.id]||[],GP[x.id]||[])}</a><button class="lnk" data-a="hide" data-v="${x.id}">Remove</button></div>`).join('')||(solo.length?'':'<p><em>None yet.</em></p>')}${on?'':'<button class="btn ghost" data-a="push">Turn Alerts</button>'}</div>
${challengeHTML()}
 <div class="pn"><h2>Hall of Winners</h2>${hall(w.data||[])}</div>
</div><div class="lg low">
 <div class="pn"><h2>Join with a Code</h2><label for="jc">4-character code</label><input id="jc" class="cin" maxlength="4" autocapitalize="characters"><button class="btn" data-a="join">Enter the Game</button></div>
 <div class="pn"><h2>Start with an Invite Code</h2><label for="np">Players (Ogle, Rabble, Categories)</label><select id="np"><option value="1">1 · solo practice (Ogle, Categories)</option><option selected>2</option><option>3</option><option>4</option></select>${['ogle','rabble','categories','codemaster','pinto'].map(k=>`<button class="btn" data-a="new" data-v="${k}">${KINDS[k][0]}</button>`).join('')}</div>
</div>${styleToggle()}${on?'<p class="tst"><button class="lnk" data-a="testalert">Send Me a Test Alert</button></p>':''}`);
 if(quiet&&fresh.length){fresh.forEach(c=>{const a=document.querySelector(`a[href="#${c}"]`),r=a&&(a.closest('.gm')||a);if(r)r.classList.add('fresh')});try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}}
 if(!quiet){clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)lobby(true)},8000);setTimeout(()=>nudge(on),900)}
}

/* ---------- game loading ---------- */
async function load(){
 loadExt();
 if(G.solo){const g=getSolo(G.kind);if(g&&g.id==G.id)G=g;moves=G.moves;disp=[];reveals=[];WQ=[];PL=[{player:me,name:saved(),seat:1}];names={[me]:saved()};return}
 const id=G.id;
 if(G.kind=='pinto'&&PL.length==2){const [m,g]=await Promise.all([sb.from('wg_moves').select('*').eq('game_id',id).order('id'),sb.from('wg_games').select('*').eq('id',id).single()]);if(m.data)moves=m.data;if(g.data)G=g.data;return}
 const [m,d,r,g,p,wq]=await Promise.all([sb.from('wg_moves').select('*').eq('game_id',id).order('id'),sb.from('wg_disputes').select('*').eq('game_id',id).order('id'),sb.from('wg_cm_reveals').select('*').eq('game_id',id),sb.from('wg_games').select('*').eq('id',id).single(),sb.from('wg_game_players').select('*').eq('game_id',id).order('seat'),G.kind=='rabble'?sb.from('wg_words').select('word,status,added_by,decided_by').eq('game_id',id):Promise.resolve({data:[]})]);
 moves=m.data||[];disp=d.data||[];reveals=r.data||[];if(g.data)G=g.data;PL=p.data||[];names=Object.fromEntries(PL.map(x=>[x.player,x.name]));WQ=wq.data||[];WQ.forEach(q=>{if(q.status=='ok')EXT.add(q.word)});
 if(G.kind=='codemaster'&&G.p1==me&&!key){const {data:k}=await sb.from('wg_cm_keys').select('key').eq('game_id',id).maybeSingle();key=k&&k.key}
}
let drawing=false,drawAgain=false;
async function draw(){
 if(!G)return;if(drawing){drawAgain=true;return}drawing=true;
 try{await load()}finally{drawing=false}if(drawAgain){drawAgain=false;return draw()}if(!G)return;
 const sig=[moves.length,disp.map(d=>d.verdict).join(),WQ.map(q=>q.word+q.status).join(),reveals.length,G.status,PL.length,!!key].join('|');
 if(sig===lastSig)return;lastSig=sig;VIEW[G.kind]();
}
// After anything a player does in a shared game, ask the alert service to tell the others.
// (It works out who's up and never sends the same alert twice.)
const pingAlerts=(extra={})=>{if(!G||G.solo||!sb)return;try{sb.functions.invoke('wg-notify',{body:{ping:G.id,...extra}}).catch(()=>{})}catch(e){}};
const refresh=async()=>{lastSig='';pingAlerts();await draw()};
const wait=()=>shell(`<div class="row"><div class="pn"><h2>Invite Players</h2><p>${PL.length} of ${G.max_players} have joined.</p><div class="code">${G.code}</div><p>Send them this link, or the code:</p><input readonly value="${location.origin+location.pathname}#${G.code}"><button class="btn" data-a="copy">Copy Invite Link</button><a class="btn ghost" href="#">Return to Lobby</a></div></div>`);
const fk=i=>disp.some(d=>d.item==i&&d.verdict=='fake');
/* WORD LIST: ENABLE (public domain, ~173,000 words) plus the official two-letter words added since (QI, ZA, KI, OK, EW…).
   Rabble plays and Ogle words must be in it. If a word is refused, the player can look it up on Merriam-Webster's free Scrabble
   dictionary. In Rabble they can also tap "Ask to Allow It": the other player(s) then see the word and choose "Allow It" or
   "Not a Word". Once allowed it joins the shared list of extra words (Supabase table wg_words) for everyone. In solo Rabble there's
   nobody to ask, so an allowed word counts in your own solo games on this device only. Ogle is timed, so no exceptions there.
   Categories keeps its Dispute button. */
let DICT=null,EXT=new Set(JSON.parse(localStorage.getItem('wg_ok_words')||'[]')),SOLOW=new Set(JSON.parse(localStorage.getItem('wg_solo_words')||'[]')),WQ=[],extAt=0;
try{localStorage.removeItem('wg_extra')}catch(e){}
const LOOK=w=>'https://scrabble.merriam.com/finder/'+encodeURIComponent(w.toLowerCase());
async function loadExt(){if(Date.now()-extAt<30000||!sb||!me)return;extAt=Date.now();try{const {data,error}=await sb.from('wg_words').select('word').eq('status','ok');if(error)return;EXT=new Set((data||[]).map(x=>x.word.toUpperCase()));localStorage.setItem('wg_ok_words',JSON.stringify([...EXT]))}catch(e){}}
const others=()=>{const o=PL.filter(x=>x.player!=me).map(x=>esc(x.name));return o.length?o.join(' or '):'your opponent'};
const fixW=w=>{const W=w.toUpperCase(),look=`<a class="lnk" target="_blank" rel="noopener" href="${LOOK(w)}">Look It Up</a>`;
 if(G&&G.kind=='ogle')return look;   // Ogle is timed, so there's no waiting for an opponent: the word list decides
 if(!G||G.solo)return look+` <button class="lnk" data-a="realw" data-v="${esc(W)}">Allow It in My Solo Games</button>`;
 const q=WQ.find(x=>x.word==W);
 if(q&&q.status=='pending')return look+(q.added_by==me?` <em>Waiting for ${others()} to allow it.</em>`:` <em>${nm(q.added_by)} has asked about this word. See above.</em>`);
 if(q&&q.status=='no')return look+` <em>${nm(q.decided_by)} said it’s not a word.</em> <button class="lnk" data-a="realw" data-v="${esc(W)}">Ask Again</button>`;
 return look+` <button class="lnk" data-a="realw" data-v="${esc(W)}">Ask ${others()} to Allow It</button>`};
const wbox=()=>!G||G.solo||G.kind!='rabble'?'':WQ.filter(q=>q.status=='pending').map(q=>q.added_by==me
 ?`<div class="row"><div class="pn"><h2>Waiting on “${esc(q.word)}”</h2><p>You’ve asked ${others()} to allow it. Once they do, you can play it.</p></div></div>`
 :`<div class="row"><div class="pn"><h2>Is “${esc(q.word)}” a Word?</h2><p>${nm(q.added_by)} wants to play it. Look it up, then decide. If you allow it, it counts for everyone from now on.</p><a class="btn ghost" target="_blank" rel="noopener" href="${LOOK(q.word)}">Look It Up</a><button class="btn" data-a="wok" data-v="${esc(q.word)}">Allow It</button><button class="btn ghost" data-a="wno" data-v="${esc(q.word)}">Not a Word</button></div></div>`).join('');
const loadDict=()=>fetch('words.txt').then(r=>r.ok?r.text():Promise.reject()).then(t=>{DICT=new Set(t.split('\n').map(x=>x.trim().toUpperCase()).filter(Boolean));if(G&&G.kind=='rabble')VIEW.rabble()}).catch(()=>setTimeout(loadDict,5000));
loadDict();
const okW=w=>{if(!DICT)return false;const W=w.toUpperCase();return DICT.has(W)||EXT.has(W)||!!(G&&G.solo&&SOLOW.has(W))},WAIT='The word list is still loading. Try again in a moment.';
const dbtn=i=>G&&G.kind!='categories'?'':disp.some(d=>d.item==i)?'<em>disputed</em>':`<button class="lnk" data-a="dispute" data-v="${esc(i)}">Dispute</button>`;
const dbox=()=>disp.filter(d=>!d.verdict).map(d=>d.raised_by==me?`<div class="pn"><h2>Disputed: ${esc(d.item)}</h2><p>Look it up, then give your verdict.</p><a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/search?q=define+${encodeURIComponent(d.item)}">Look It Up</a><button class="btn" data-a="rule" data-v="real" data-id="${d.id}">It’s a Real Word</button><button class="btn ghost" data-a="rule" data-v="fake" data-id="${d.id}">It’s Not a Word</button></div>`:`<div class="pn"><h2>Disputed: ${esc(d.item)}</h2><p><em>${nm(d.raised_by)} is checking this one…</em></p></div>`).join('');
const lobbyBtn='<a class="btn ghost" href="#">Return to Lobby</a>';
const pts=w=>w.length>=8?11:[0,0,0,1,1,2,3,5][w.length];
const K=p=>p+G.id+'_'+CUR;
const finData=(m,unit)=>{const e=PL.map(x=>[x.name,m[x.player]||0]).sort((a,b)=>b[1]-a[1]),top=e.filter(x=>x[1]==e[0][1]);return{w:top.length>1?'A draw':e[0][0],s:e.map(x=>x[1]).join(' – ')+(unit?' '+unit:'')}};
const finBtn=v=>G.status=='finished'?'<p><em>Game over.</em></p>':`<button class="btn" data-a="finish" data-v="${esc(JSON.stringify(v))}">Finish Game</button>`;

/* ---------- rounds (Ogle and Categories) ---------- */
function rnds(g=G,mv=moves,pl=PL){const R=[{n:1,seed:g.seed}];let req=null,rej=null;
 for(const m of mv){const p=m.payload;
  if(p.rematch){req={by:m.player,n:p.rematch.n,seed:p.rematch.seed,acc:new Set()};rej=null;if(req.n==R.length+1&&pl.every(x=>x.player==req.by)){R.push({n:req.n,seed:req.seed});req=null}}
  else if(typeof p.accept=='number'&&req&&req.n==p.accept&&req.n==R.length+1&&req.by!=m.player){req.acc.add(m.player);if(pl.every(x=>x.player==req.by||req.acc.has(x.player))){R.push({n:req.n,seed:req.seed});req=null;rej=null}}
  else if(typeof p.reject=='number'&&req&&req.n==p.reject&&req.by!=m.player){rej={...req,rb:m.player};req=null}}
 return{R,req,rej,cur:R.at(-1)}}
const ctx=()=>{const c=rnds();CUR=c.cur.n;return c};
const sub=(n,p,mv=moves)=>mv.find(m=>m.player==p&&(m.payload.r||1)==n&&(m.payload.words||m.payload.answers));
const ogSc=(a,o)=>a.filter(w=>!o.includes(w)&&!fk(w)).reduce((s,w)=>s+pts(w),0);
const catSc=(a,os)=>a.reduce((s,x,i)=>s+(x&&!os.some(o=>(o[i]||'').toLowerCase()==x.toLowerCase())&&!fk(x.toLowerCase())?1:0),0);
function scores(n){const ss=PL.map(x=>sub(n,x.player));if(ss.some(s=>!s))return null;const out={};
 PL.forEach((x,i)=>{const o=ss.filter((_,j)=>j!=i).map(s=>s.payload);out[x.player]=G.kind=='ogle'?ogSc(ss[i].payload.words,o.flatMap(y=>y.words)):catSc(ss[i].payload.answers,o.map(y=>y.answers))});return out}
function tally(R){const t=Object.fromEntries(PL.map(x=>[x.player,0]));for(const r of R){const s=scores(r.n);if(!s)continue;const v=Object.values(s),mx=Math.max(...v);if(v.filter(x=>x==mx).length==1)t[Object.keys(s).find(k=>s[k]==mx)]++}return t}
function matchBox(c,done){
 const t=tally(c.R),sc=scores(c.cur.n);
 let h=G.solo?`<h2>Solo Practice</h2><p>Round ${c.cur.n} · Best on this device: ${+localStorage.getItem(bestK(G.kind))||0}</p>`:`<h2>Match</h2><p>Round ${c.cur.n} · ${PL.map(x=>`${x.player==me?'You':esc(x.name)} ${t[x.player]}`).join(' · ')}</p>`;
 if(G.status=='finished')return h+(G.solo?`<p><em>Practice over.</em></p><button class="btn" data-a="new" data-v="${G.kind}" data-solo="1">Play Again</button>`:'<p><em>Match over.</em></p>');
 if(!done)return h;
 const q=c.req;
 if(q){const wt=PL.filter(x=>x.player!=q.by&&!q.acc.has(x.player));
  if(q.by==me)h+=`<p><em>Waiting for ${wt.map(x=>esc(x.name)).join(', ')} to accept another round…</em></p>`;
  else if(!q.acc.has(me))h+=`<p>${nm(q.by)} wants another round.</p><button class="btn" data-a="racc">Accept</button><button class="btn ghost" data-a="rrej">Decline</button>`;
  else h+='<p><em>You accepted. Waiting for the others…</em></p>'}
 else h+=(c.rej&&c.rej.by==me?`<p><em>${nm(c.rej.rb)} declined another round.</em></p>`:'')+'<button class="btn" data-a="rnew">New Round</button>';
 if(G.solo)return h+'<button class="btn ghost" data-a="finish" data-v="solo">End Practice</button>';
 const v=c.R.length>1?finData(t,'rounds'):finData(sc);
 return h+`<button class="btn ghost" data-a="finish" data-v="${esc(JSON.stringify(v))}">End Match</button>`}
function solBest(sc){if(!G.solo)return'';const v=sc[me]||0,k=bestK(G.kind),seen='wg_seen_'+G.id+'_'+CUR,nw='wg_new_'+G.id+'_'+CUR;   // check each solo round once against the device best
 if(!localStorage.getItem(seen)){localStorage.setItem(seen,1);if(v>0&&v>(+localStorage.getItem(k)||0)){localStorage.setItem(k,v);localStorage.setItem(nw,1)}}
 return localStorage.getItem(nw)?'<p><em>A new personal best!</em></p>':''}
const waitNames=n=>PL.filter(x=>!sub(n,x.player)).map(x=>nm(x.player)).join(', ');

/* ---------- Ogle ---------- */
const OG={id:null,path:[]};
const ow=()=>JSON.parse(localStorage.getItem(K('rr_ow_'))||'[]'),adj=(a,b)=>Math.abs((a>>2)-(b>>2))<2&&Math.abs((a&3)-(b&3))<2;
function ogPaint(){const l=OG.path.at(-1);document.querySelectorAll('.g4 b[data-a="otap"]').forEach((e,i)=>{e.className=OG.path.includes(i)?(i===l?'u l':'u'):''});const c=document.querySelector('.curw');if(c)c.innerHTML=ocur()||'&nbsp;'}
const ocur=()=>OG.path.map(i=>rnds().cur.seed.board[i].toUpperCase()).join('');
const wl=(L,O,d)=>L.map(w=>{const sh=O.includes(w),f=fk(w),pt=sh||f?0:pts(w);return `<div class="gm"><span${pt?'':' style="text-decoration:line-through;opacity:.7"'}>${esc(w)}</span><span>${pt}${sh?' · both found':f?' · not a word':''} ${d&&!sh?dbtn(w):''}</span></div>`}).join('')||'<p><em>None.</em></p>';
const VIEW={};
VIEW.ogle=()=>{
 if(G.status=='waiting')return wait();
 const c=ctx();if(OG.id!=G.id+'_'+CUR){OG.id=G.id+'_'+CUR;OG.path=[]}
 const b=c.cur.seed.board,mine=sub(CUR,me),done=PL.every(x=>sub(CUR,x.player)),t0=+localStorage.getItem(K('rr_t_'))||0,live=!mine&&t0;
 const mb=CUR>1||G.status=='finished'?`<div class="pn">${matchBox(c,false)}</div>`:'';
 let p;
 if(!mine&&!t0)p=`<div class="pn"><h2>Ready?</h2><p class="ex">You will have ${OGLE_SECS/60} minutes once you start. Tap letters, or type words and press Enter. When the clock runs out, your words are sent automatically.</p><button class="btn" data-a="start">Start the Clock</button>${lobbyBtn}</div>`;
 else if(!mine){const w=ow();p=`<div class="pn"><h2>Your Word</h2><label for="ot">Type a word and press Enter, or tap tiles</label><input id="ot" autocomplete="off" autocapitalize="characters" spellcheck="false"><p id="oerr" style="min-height:1.2em;margin:4px 0"></p><div class="curw">${ocur()||'&nbsp;'}</div><button class="btn" data-a="oadd">Add Word</button><button class="btn ghost" data-a="oclr">Clear</button><h2 style="margin-top:20px">Words Found (${w.length})</h2>${w.map(x=>`<div class="gm"><span>${esc(x)}</span><button class="lnk" data-a="orm" data-v="${esc(x)}">Remove</button></div>`).join('')||'<p><em>None yet.</em></p>'}<button class="btn" data-a="words">Submit Words</button>${lobbyBtn}</div>`}
 else if(!done)p=`<div class="pn"><h2>Submitted</h2><p><em>Waiting on ${waitNames(CUR)}…</em></p>${lobbyBtn}</div>`;
 else{const sc=scores(CUR),nb=solBest(sc);
  p=`<div class="pn"><h2>Round ${CUR} Results</h2>${nb}${PL.map(x=>`<p>${x.player==me?'You':nm(x.player)} <span class="big">${sc[x.player]}</span></p>`).join('')}${PL.map(x=>{const L=sub(CUR,x.player).payload.words,O=PL.filter(y=>y.player!=x.player).flatMap(y=>sub(CUR,y.player).payload.words);return `<h2>${x.player==me?'Your':nm(x.player)+'’s'} Words</h2>${wl(L,O,x.player!=me)}`}).join('')}</div><div class="pn">${matchBox(c,true)}${lobbyBtn}</div>`}
 const last=OG.path.at(-1);
 const tiles=b.map((c,i)=>live?`<b class="${OG.path.includes(i)?(i===last?'u l':'u'):''}" data-a="otap" data-v="${i}">${c}</b>`:`<b>${t0||mine?c:'?'}</b>`).join('');
 shell(`<div class="row"><div class="bd" style="max-width:420px">${live?'<p class="big" id="cdown" style="text-align:center"></p>':''}<div class="g g4">${tiles}</div></div>${p}${done&&mine?'':mb}${dbox()}</div>`);
};

/* ---------- Categories ---------- */
VIEW.categories=()=>{
 if(G.status=='waiting')return wait();
 const c=ctx(),{letter,cats}=c.cur.seed,mine=sub(CUR,me),done=PL.every(x=>sub(CUR,x.player)),t0=+localStorage.getItem(K('rr_t_'))||0;
 const mb=CUR>1||G.status=='finished'?`<div class="pn">${matchBox(c,false)}</div>`:'';
 let p;
 if(!mine&&!t0)p=`<div class="pn" style="max-width:560px"><h2>Ready?</h2><p class="ex">You will have ${CAT_SECS} seconds once you start. When the clock runs out, your answers are sent automatically.</p><button class="btn" data-a="start">Start the Clock</button>${lobbyBtn}</div>`;
 else if(!mine){const dr=JSON.parse(localStorage.getItem(K('rr_d_'))||'[]');p=`<div class="pn" style="max-width:560px"><h2>Your Answers</h2>${cats.map((c,i)=>`<label for="a${i}">${i+1}. ${esc(c)}</label><input id="a${i}" class="ans" autocomplete="off" value="${esc(dr[i]||'')}">`).join('')}<button class="btn" data-a="answers">Seal &amp; Send</button>${lobbyBtn}</div>`}
 else if(!done)p=`<div class="pn"><h2>Sealed</h2><p><em>Waiting on ${waitNames(CUR)}…</em></p>${lobbyBtn}</div>`;
 else{const sc=scores(CUR),nb=solBest(sc);
  p=`<div class="pn" style="max-width:560px"><h2>Round ${CUR} Results</h2>${nb}${PL.map(x=>`<p>${x.player==me?'You':nm(x.player)} <span class="big">${sc[x.player]}</span></p>`).join('')}${cats.map((cat,i)=>`<div class="hl"><p><em>${esc(cat)}</em></p>${PL.map(x=>{const a=sub(CUR,x.player).payload.answers[i];return `<div class="gm"><span>${x.player==me?'You':nm(x.player)}: ${esc(a||'—')}</span>${a&&x.player!=me?dbtn(a.toLowerCase()):''}</div>`}).join('')}</div>`).join('')}</div><div class="pn">${matchBox(c,true)}${lobbyBtn}</div>`}
 shell(`<div class="row"><div class="pn" style="max-width:260px;text-align:center"><h2>The Letter Is</h2><div class="lt">${mine||t0?letter:'?'}</div>${!mine&&t0?'<p class="big" id="cdown"></p>':''}</div>${p}${done&&mine?'':mb}${dbox()}</div>`);
};

VIEW.codemaster=()=>{
 if(G.status=='waiting')return wait();
 const cm=G.p1==me,W=G.seed.words,rv=Object.fromEntries(reveals.map(r=>[r.idx,r.result])),clues=moves.filter(m=>m.payload.clue),lm=moves.at(-1),open=lm&&lm.payload.clue?lm.payload:null;
 const found=reveals.filter(r=>r.result=='a').length,over=G.status=='finished',lost=reveals.some(r=>r.result=='k');
 const cards=W.map((w,i)=>{const c=rv[i]||(cm&&key?key[i]:'');const go=!cm&&!rv[i]&&!over&&open;return `<button class="${c}${cm&&rv[i]?' r':''}" ${go?`data-a="guess" data-v="${i}"`:'disabled'}>${esc(w)}</button>`}).join('');
 function cmRematch(){const q=[...moves].reverse().find(m=>m.payload.rematch||m.payload.accept||m.payload.reject),o=nm(opp());
 if(q&&q.payload.accept)return`<a class="btn" href="#${esc(q.payload.code)}">Go to the Next Game</a>`;
 if(q&&q.payload.rematch)return q.player==me?`<p><em>Waiting for ${o} to accept another game…</em></p>`:`<p>${o} wants to play again.</p><button class="btn" data-a="cmacc">Accept</button><button class="btn ghost" data-a="cmrej">Decline</button>`;
 return(q&&q.payload.reject&&q.player!=me?`<p><em>${o} declined.</em></p>`:'')+'<button class="btn" data-a="cmrq">Play Again</button>'}
 const end=over?`<p><em>${found==9?'Victory — all nine agents found.':lost?'A killer was found. You both fall.':'Out of turns. You both fall.'}</em></p>${cmRematch()}${lobbyBtn}`:'';
 const side=cm?`<div class="pn"><h2>Codemaster</h2><p>Agents found <span class="big">${found}</span> of 9</p><p>Turns used ${clues.length} of ${LIM}</p>${over?end:open?`<p><em>${nm(G.p2)} is guessing: ${esc(open.clue)} · ${open.n}</em></p>`:clues.length>=LIM?'<button class="btn" data-a="finish" data-v="lost">Close the Book</button>':`<label for="cl">Your clue</label><input id="cl" autocomplete="off"><label for="cn">Number</label><input id="cn" type="number" min="1" max="9" value="1"><button class="btn" data-a="clue">Give Clue</button>`}${over?'':lobbyBtn}</div>`
 :`<div class="pn"><h2>Guesser</h2><p>Agents found <span class="big">${found}</span> of 9</p><p>Turn ${Math.min(open?clues.length:clues.length+1,LIM)} of ${LIM}</p>${over?end:open?`<h2>Current Clue</h2><p class="big">${esc(open.clue)} · ${open.n}</p><button class="btn" data-a="end">End Turn</button>`:'<p><em>Waiting for the clue…</em></p>'}${over?'':lobbyBtn}</div>`;
 shell(`<div class="row"><div class="bd" style="max-width:640px"><div class="cw">${cards}</div></div>${side}</div>`);
};


/* ---------- Rabble ---------- */
const TV={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10,'?':0};
const PREM=(()=>{const m={};[0,7,14,105,119,210,217,224].forEach(i=>m[i]='tw');for(let i=1;i<5;i++)[16*i,14*i+14,210-14*i,224-16*i].forEach(j=>m[j]='dw');m[112]='dw';[20,24,76,80,84,88,136,140,144,148,200,204].forEach(i=>m[i]='tl');[3,11,36,38,45,52,59,92,96,98,102,108,116,122,126,128,132,165,172,179,186,188,213,221].forEach(i=>m[i]='dl');return m})();
const RB={pend:new Map(),sel:null,ex:null,sig:-1};
/* Rabble replay. Every phone rebuilds the game from the list of moves, so the rules here decide the truth:
   - a move only counts if it's that player's turn (a double-tapped Play or a stale second phone can't sneak in a second move);
   - tiles are only placed on empty squares, and a rack can never hold more than 7 tiles;
   - every score is worked out again here from the board, not taken on trust from the phone that played it;
   - a play ruled "not a word" goes back to the player's rack and they lose the turn (the ruling always comes before
     the next move, so nobody else's draws shift). */
function rstate(){
 const ids=PL.map(x=>x.player),n=ids.length,bag=G.seed.bag,racks={},board=Array(225).fill(null),sc={},hist=[];
 ids.forEach((id,i)=>{racks[id]=bag.slice(i*7,i*7+7);sc[id]=0});
 const q=bag.slice(n*7);let passes=0,last=null,raw=null,turn=ids[0];
 const draw=(r,k)=>{r.push(...q.splice(0,k));while(r.length>7)q.push(r.pop())};
 for(const m of moves){const p=m.payload;if(!(p.play||p.pass||p.exch))continue;const r=racks[m.player];if(!r)continue;
  if(m.player!=turn){ // ignored. Older versions still drew tiles for it, so cycle the same number through the bag to keep everyone else's draws where they were
   const k=(p.play||p.exch||[]).length;q.push(...q.splice(0,k));if(p.play||p.exch)hist.push({player:m.player,kind:'ignored'});continue}
  raw=m;turn=ids[(ids.indexOf(m.player)+1)%n];
  if(p.pass){passes++;hist.push({player:m.player,kind:'pass'});continue}
  if(p.exch){const got=[];for(const l of p.exch){const i=r.indexOf(l);if(i>=0)got.push(...r.splice(i,1))}draw(r,got.length);q.push(...got);passes=0;hist.push({player:m.player,kind:'exch',n:got.length});continue}
  if(p.words&&p.words.some(fk)){hist.push({player:m.player,kind:'fake',words:p.words});continue} // tiles stay on the rack, turn is lost
  const pend=new Map();
  for(const t of p.play){const k=t.r*15+t.c;if(board[k]||pend.has(k))continue;const i=r.indexOf(t.b?'?':t.l);if(i>=0)r.splice(i,1);pend.set(k,{l:t.l,b:t.b})}
  const c=rcalc(board,pend);pend.forEach((t,k)=>board[k]=t);draw(r,p.play.length);
  passes=0;sc[m.player]+=c.score;last=m;hist.push({player:m.player,kind:'play',...c,saved:p.score,id:m.id})}
 const sum=r=>r.reduce((s,l)=>s+TV[l],0),out=q.length==0&&ids.find(id=>!racks[id].length),over=passes>=2*n||!!out,tot={...sc};
 if(over){ids.forEach(id=>{const v=sum(racks[id]);tot[id]-=v;if(v)hist.push({player:id,kind:'left',v:-v,tiles:racks[id].join('')})});
  if(out){const v=ids.reduce((s,id)=>s+(id==out?0:sum(racks[id])),0);tot[out]+=v;if(v)hist.push({player:out,kind:'bonus',v})}}
 return{board,racks,tot,left:q.length,over,passes,byPass:over&&!out,last,lastRaw:raw,turn,hist}
}
// Words made by tiles just placed, and what each is worth, with the working shown. No dictionary or placement checks.
const RUN=(at,i,d)=>{let s=i;while(d==1?s%15>0&&at(s-1):s>=15&&at(s-15))s-=d;const o=[];for(let k=s;k<225&&at(k);k+=d){o.push(k);if(d==1&&k%15==14)break}return o};
// Send a Rabble move once: ignore a second tap while the first is on its way, and re-check the turn against the
// latest moves first, so a phone that was looking at an old board can't move out of turn.
async function rsend(payload){if(RB.busy)return false;RB.busy=true;
 try{const {data}=await sb.from('wg_moves').select('*').eq('game_id',G.id).order('id');if(data)moves=data;
  if(rstate().turn!=me){alert('The board changed while you were looking. Here’s the latest.');refresh();return false}
  const {error}=await sb.from('wg_moves').insert({game_id:G.id,player:me,payload});if(error){alert('Couldn’t send that. '+error.message);return false}return true}
 finally{RB.busy=false}}
function rcalc(board,pend){
 const at=i=>pend.get(i)||board[i],idx=[...pend.keys()];if(!idx.length)return{score:0,words:[],bingo:0};
 const rs=idx.map(i=>i/15|0),d=idx.length>1?(rs.every(r=>r==rs[0])?1:15):0;
 let W=d?[RUN(at,idx[0],d),...idx.map(i=>RUN(at,i,d==1?15:1))]:[RUN(at,idx[0],1),RUN(at,idx[0],15)];
 W=W.filter(w=>w.length>1);
 const words=W.map(w=>{let s=0,m=1;const parts=w.map(k=>{const t=at(k),base=t.b?0:TV[t.l],p=pend.has(k)?PREM[k]:null;let v=base;if(p=='tl')v*=3;if(p=='dl')v*=2;if(p=='dw')m*=2;if(p=='tw')m*=3;s+=v;return{l:t.l,b:!!t.b,base,x:p=='tl'?3:p=='dl'?2:1}});
  return{word:parts.map(x=>x.l).join(''),parts,sum:s,wm:m,sub:s*m}});
 const bingo=idx.length==7?50:0;
 return{score:words.reduce((a,w)=>a+w.sub,0)+bingo,words,bingo}
}
function rscore(board,pend){
 const at=i=>pend.get(i)||board[i],idx=[...pend.keys()];if(!idx.length)return{err:'Place some tiles first.'};
 const rs=idx.map(i=>i/15|0),cs=idx.map(i=>i%15),sr=rs.every(r=>r==rs[0]),sc=cs.every(c=>c==cs[0]);
 if(!sr&&!sc)return{err:'Tiles must share a row or column.'};
 const run=(i,d)=>{let s=i;while(d==1?s%15>0&&at(s-1):s>=15&&at(s-15))s-=d;const o=[];for(let k=s;k<225&&at(k);k+=d){o.push(k);if(d==1&&k%15==14)break}return o};
 let W=[];
 if(idx.length==1)W=[run(idx[0],1),run(idx[0],15)].filter(w=>w.length>1);
 else{const d=sr?1:15,w=run(idx[0],d);if(!idx.every(i=>w.includes(i)))return{err:'Tiles must form one unbroken line.'};W=[w,...idx.map(i=>run(i,d==1?15:1)).filter(w=>w.length>1)]}
 if(!W.length||!W[0].length)return{err:'Make a word of two or more letters.'};
 if(board.every(x=>!x)){if(!pend.has(112)||idx.length<2)return{err:'The first word must cover the centre star.'}}
 else if(!W.some(w=>w.some(k=>!pend.has(k))))return{err:'Your word must connect to tiles already on the board.'};
 const total=rcalc(board,pend).score;
 const words=W.map(w=>w.map(k=>at(k).l).join(''));if(!DICT)return{err:WAIT};
 const bad=words.filter(w=>!okW(w));
 if(bad.length)return{err:`${bad.join(', ')} ${bad.length>1?'aren’t':'isn’t'} in the word list.`,bad};
 return{score:total,words}
}
VIEW.rabble=()=>{
 if(G.status=='waiting')return wait();
 const S=rstate(),mine=S.turn==me&&!S.over&&G.status!='finished';if(RB.sig!=moves.length){RB.pend=new Map();RB.sel=null;RB.ex=null;RB.sig=moves.length}
 const used=new Set([...RB.pend.values()].map(v=>v.ri)),open=disp.some(d=>!d.verdict&&d.raised_by==me),lw=S.lastRaw&&S.lastRaw.player!=me&&S.lastRaw.payload.play?S.lastRaw.payload:null;
 const cells=[...Array(225).keys()].map(i=>{const t=RB.pend.get(i);if(t)return `<b class="p" data-a="rpick" data-v="${i}">${t.l}<small>${t.b?0:TV[t.l]}</small></b>`;const b=S.board[i];if(b)return `<b>${b.l}<small>${b.b?0:TV[b.l]}</small></b>`;return `<i class="${PREM[i]||''}" data-a="rput" data-v="${i}"></i>`}).join('');
 const rack=(S.racks[me]||[]).map((l,ri)=>used.has(ri)?'':`<b class="${(RB.ex?RB.ex.has(ri):RB.sel===ri)?'s':''}" data-a="rsel" data-v="${ri}">${l=='?'?'_':l}<small>${TV[l]}</small></b>`).join('');
 const pv=mine&&!open&&!RB.ex&&RB.pend.size?rscore(S.board,RB.pend):null;   // live score while tiles sit on the board
 const pvl=pv?`<div class="pv${pv.err?' bad':''}">${pv.err?esc(pv.err)+(pv.bad?pv.bad.map(w=>`<div>${pv.bad.length>1?esc(w)+': ':''}${fixW(w)}</div>`).join(''):''):`${pv.words.map(esc).join(' + ')} <span>${pv.score} point${pv.score==1?'':'s'}</span>${RB.pend.size==7?' <em>(with the 50-point bonus)</em>':''}`}</div>`:'';
 let ctl;
 if(S.over||G.status=='finished')ctl=finBtn(finData(S.tot));
 else if(!mine)ctl=`<p><em>Waiting on ${nm(S.turn)}…</em></p>`;
 else if(open)ctl='<p><em>Settle your dispute first.</em></p>';
 else if(RB.ex)ctl=`<p>Tap the tiles you want to swap.</p><button class="btn" data-a="rexch">Swap ${RB.ex.size} Tile${RB.ex.size==1?'':'s'}</button><button class="btn ghost" data-a="rexc">Cancel</button>`;
 else ctl=`<button class="btn" data-a="rplay">${pv&&!pv.err?`Play for ${pv.score}`:'Play Word'}</button><button class="btn ghost" data-a="rrecall">Recall Tiles</button>${S.left>=7?'<button class="btn ghost" data-a="rexmode">Exchange Tiles</button>':'<p><em>Exchanging needs 7 or more tiles in the bag.</em></p>'}<button class="btn ghost" data-a="rpass">Pass Turn</button>`;
 const lp=S.lastRaw&&S.lastRaw.payload,lb=S.lastRaw&&S.lastRaw.player,lwho=lb==me?'You':nm(lb);
 let dl='';
 if(lp&&lp.play&&lp.words){const bad=lp.words.some(fk),hp=S.hist.find(h=>h.id==S.lastRaw.id),sc=bad?0:hp?hp.score:lp.score;
  dl=`<h2 style="margin-top:18px">Last Play</h2><p>${lwho} played <strong>${esc(lp.words[0])}</strong> for <span class="big lpn">${sc}</span> point${sc==1?'':'s'}${lp.play.length==7?' (all seven tiles, +50)':''}.</p>${bad?'<p><em>Ruled not a word, so no points.</em></p>':''}`
   +(mine&&!open&&lw?lp.words.map(w=>`<div class="gm"><span>${esc(w)}</span>${dbtn(w)}</div>`).join(''):lp.words.length>1?`<p><em>Also made ${lp.words.slice(1).map(esc).join(', ')}.</em></p>`:'')}
 else if(lp&&lp.exch)dl=`<p><em>${lwho} exchanged tiles.</em></p>`;
 else if(lp&&lp.pass)dl=`<p><em>${lwho} passed.</em></p>`;
 if(S.byPass)dl+=`<p><strong>Everyone passed twice in a row, so the game is over.</strong> Tiles left on each rack are taken off that player’s score.</p>`;
 else if(S.passes&&!S.over)dl+=`<p><em>${S.passes} pass${S.passes==1?'':'es'} in a row. The game ends after ${2*PL.length}.</em></p>`;
 shell(`<div class="row"><div class="bd" style="max-width:600px"><div class="g g15">${cells}</div><div class="key"><span><i class="tw"></i>Triple Word</span><span><i class="dw"></i>Double Word</span><span><i class="tl"></i>Triple Letter</span><span><i class="dl"></i>Double Letter</span></div><div class="rack">${rack}</div>${pvl}</div><div class="pn"><h2>Scores</h2>${PL.map(x=>`<p>${x.player==me?'You':nm(x.player)} — <span class="big">${S.tot[x.player]}</span>${S.turn==x.player&&!S.over?' (to play)':''}</p>`).join('')}<p>Tiles in bag: ${S.left}</p><button class="btn ghost" data-a="rbreak">Scoring Breakdown</button>${dl}${ctl}${lobbyBtn}</div>${dbox()}</div>`);
};


/* ---------- PINTO: Pente on a 19×19 grid. Five in a row wins, or five captures.
   A capture: two of your opponent's stones in a line, flanked at both ends by yours, come off the board.
   Stepping into a flanked spot yourself is safe. The first player opens on the centre point, and their
   second stone must be at least three points from it (the tournament rule, which tames the first-move edge). ---------- */
const PN=19,PC=9*PN+9,PD=[[0,1],[1,0],[1,1],[1,-1]];
function pstate(g=G,mv=moves,pl=PL){
 const ids=pl.map(x=>x.player),f=(g.seed&&g.seed.first)|0,order=ids.length>1?[ids[f%2],ids[1-f%2]]:ids,col={},caps={},board=Array(PN*PN).fill(null);
 order.forEach((id,i)=>{col[id]=i?'r':'y';caps[id]=0});
 let turn=order[0],n=0,over=false,winner=null,why='',line=[],last=null,gone=[],round=1;const score={};order.forEach(id=>score[id]=0);
 const at=(r,c)=>r>=0&&c>=0&&r<PN&&c<PN?board[r*PN+c]:undefined;
 for(const m of mv){const p=m.payload;
  // "Play Again" starts the next game at the same table: fresh board, and the other player opens.
  if(p.again){if(over&&p.again==round+1&&col[m.player]){round++;board.fill(null);order.forEach(id=>caps[id]=0);turn=order[(round-1)%2]||order[0];n=0;over=false;winner=null;why='';line=[];last=null;gone=[]}continue}
  if(over||!(p.st||p.resign))continue;
  if(m.player!=turn||!col[m.player])continue;
  if(p.resign){over=true;winner=order.find(x=>x!=m.player);why=`${names[m.player]||'They'} resigned`;score[winner]++;continue}
  const {r,c}=p.st,k=r*PN+c;if(!(r>=0&&c>=0&&r<PN&&c<PN)||board[k])continue;
  if(n==0&&k!=PC)continue;
  if(n==2&&Math.max(Math.abs(r-9),Math.abs(c-9))<3)continue;
  const me_=col[m.player],op=me_=='y'?'r':'y';board[k]=me_;gone=[];
  for(const [dr,dc] of PD)for(const s of [1,-1]){const a=[r+dr*s,c+dc*s],b=[r+2*dr*s,c+2*dc*s],e=[r+3*dr*s,c+3*dc*s];
   if(at(...a)==op&&at(...b)==op&&at(...e)==me_){board[a[0]*PN+a[1]]=null;board[b[0]*PN+b[1]]=null;gone.push(a[0]*PN+a[1],b[0]*PN+b[1]);caps[m.player]++}}
  n++;last=k;turn=order.find(x=>x!=m.player)||turn;
  for(const [dr,dc] of PD){const L=[k];for(const s of [1,-1]){let rr=r+dr*s,cc=c+dc*s;while(at(rr,cc)==me_){L.push(rr*PN+cc);rr+=dr*s;cc+=dc*s}}
   if(L.length>=5){over=true;winner=m.player;why=`${L.length} in a row`;line=L;break}}
  if(!over&&caps[m.player]>=5){over=true;winner=m.player;why='five captures'}
  if(over)score[winner]++}
 return{board,caps,col,order,turn,n,over,winner,why,line,last,gone,round,score}
}
const PT={ghost:null,sig:-1};
const stone=(x,y,R,c,extra='')=>`<g class="st ${c}" ${extra}><circle cx="${x}" cy="${y}" r="${R}" fill="url(#pg-${c})"/><circle cx="${x}" cy="${y}" r="${R}" fill="url(#pr-${c})"/><ellipse cx="${x-R*.32}" cy="${y-R*.38}" rx="${R*.42}" ry="${R*.26}" fill="url(#ps)" transform="rotate(-28 ${x-R*.32} ${y-R*.38})"/></g>`;
const PDEFS=`<defs>${[['y','#fff6b0','#ffd21a','#c98a00','#5a3a00'],['r','#ffb0a8','#ff2d2d','#b30012','#3d0006']].map(([c,a,b,d,e])=>
 `<radialGradient id="pg-${c}" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="${a}"/><stop offset=".35" stop-color="${b}"/><stop offset=".8" stop-color="${d}"/><stop offset="1" stop-color="${e}"/></radialGradient>
 <radialGradient id="pr-${c}" cx="62%" cy="72%" r="55%"><stop offset="0" stop-color="${a}" stop-opacity=".55"/><stop offset=".55" stop-color="${b}" stop-opacity="0"/></radialGradient>`).join('')}
 <radialGradient id="ps" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
VIEW.pinto=()=>{
 if(G.status=='waiting')return wait();
 const P=pstate(),mine=!P.over&&P.turn==me&&G.status!='finished',C=36,M=C,W=C*(PN-1)+2*M;
 if(PT.sig!=moves.length){PT.ghost=null;PT.sig=moves.length}
 const xy=k=>[M+(k%PN)*C,M+(k/PN|0)*C],R=C*.46;
 let g=`<svg class="pbd" viewBox="0 0 ${W} ${W}" data-a="pt" role="img" aria-label="Pinto board">${PDEFS}`;
 for(let i=0;i<PN;i++)g+=`<line x1="${M}" y1="${M+i*C}" x2="${W-M}" y2="${M+i*C}"/><line x1="${M+i*C}" y1="${M}" x2="${M+i*C}" y2="${W-M}"/>`;
 [3,9,15].forEach(r=>[3,9,15].forEach(c=>g+=`<circle class="sp" cx="${M+c*C}" cy="${M+r*C}" r="4.5"/>`));
 if(mine&&P.n==2)g+=`<rect class="nz" x="${M+7*C-C/2}" y="${M+7*C-C/2}" width="${5*C}" height="${5*C}" rx="6"/>`;
 P.gone.forEach(k=>{const [x,y]=xy(k);g+=`<circle class="gone" cx="${x}" cy="${y}" r="${R*.55}"/>`});
 P.board.forEach((c,k)=>{if(!c)return;const [x,y]=xy(k);g+=stone(x,y,R,c)});
 if(P.last!=null&&!P.over){const [x,y]=xy(P.last);g+=`<circle class="lm" cx="${x}" cy="${y}" r="${R*.28}"/>`}
 P.line.forEach(k=>{const [x,y]=xy(k);g+=`<circle class="wl" cx="${x}" cy="${y}" r="${R+3}"/>`});
 if(PT.ghost!=null){const [x,y]=xy(PT.ghost);g+=`<g opacity=".55">${stone(x,y,R,P.col[me])}</g>`}
 g+='</svg>';
 const chip=(id)=>`<div class="pp${P.turn==id&&!P.over?' on':''}"><svg viewBox="0 0 40 40" width="30" height="30">${PDEFS}${stone(20,20,17,P.col[id])}</svg><span>${id==me?'You':nm(id)}</span><span class="pc" aria-label="${P.caps[id]} of 5 captures">${[...Array(5)].map((_,i)=>`<i class="${i<P.caps[id]?'f':''}"></i>`).join('')}</span></div>`;
 let ctl;
 const o=opp(),tally=o?`<div class="pm"><span>Game ${P.round}</span><b>You ${P.score[me]||0} – ${P.score[o]||0} ${nm(o)}</b></div>`:'';
 if(G.status=='finished')ctl=`<p class="pw">Match over.</p><p>Final score: you ${P.score[me]||0}, ${nm(o)} ${P.score[o]||0}.</p><button class="btn ghost" data-a="prem">New Match</button>`;
 else if(P.over){const w=P.winner;ctl=`<p class="pw">${w==me?'You win':nm(w)+' wins'}, ${esc(P.why)}.</p><button class="btn" data-a="pagain">Play Again</button><button class="lnk" data-a="pstop">End Match</button>`}
 else if(!mine)ctl=`<p><em>Waiting on ${nm(P.turn)}…</em></p>`;
 else ctl=`<p>${P.n==0?'You open: your first stone goes on the centre point.':P.n==2?'Your second stone must land outside the marked square.':PT.ghost!=null?'Tap Place Stone, or tap another point.':'Tap a point to place your stone.'}</p><button class="btn" data-a="pplace"${PT.ghost==null?' disabled':''}>Place Stone</button>`;
 shell(`<div class="row"><div class="bd pbw">${g}</div><div class="pn">${tally}${P.order.map(chip).join('')}${ctl}${!P.over&&G.status!='finished'?'<button class="lnk" data-a="presign">Resign</button>':''}${lobbyBtn}</div></div>`);
};

/* ---------- actions ---------- */
const trace=(w,b)=>{const u=[],f=(k,l)=>{if(k==w.length)return true;for(let i=0;i<16;i++){if(u.includes(i)||(l>=0&&!adj(l,i)))continue;const t=b[i].toUpperCase();if(w.startsWith(t,k)){u.push(i);if(f(k+t.length,i))return true;u.pop()}}return false};return f(0,-1)?u:null};
// The working behind every score: each player's words, letter by letter, with running totals.
function breakdown(){const S=rstate(),X={dl:'double letter',tl:'triple letter'};
 const wordLine=w=>{const ps=w.parts.map(p=>`${p.b?`<span title="blank">${p.l.toLowerCase()}</span>`:p.l}&thinsp;${p.base}${p.x>1?`×${p.x}`:''}`).join(' + ');
  return `<div class="bk-w"><b>${esc(w.word)}</b><span>${ps}${w.parts.length>1?` = ${w.sum}`:''}${w.wm>1?` <em>× ${w.wm} (${w.wm==2?'double':w.wm==3?'triple':w.wm+'×'} word)</em>`:''}</span><span class="bk-n">${w.sub}</span></div>`};
 const sec=PL.map(x=>{let run=0;const H=S.hist.filter(h=>h.player==x.player);
  const rows=H.map((h,i)=>{let body='',v=0;
   if(h.kind=='play'){v=h.score;body=h.words.map(wordLine).join('')+(h.bingo?`<div class="bk-w"><b>Bingo</b><span>all seven tiles</span><span class="bk-n">50</span></div>`:'')}
   else if(h.kind=='pass')body='<div class="bk-x">Passed</div>';
   else if(h.kind=='exch')body=`<div class="bk-x">Swapped ${h.n} tile${h.n==1?'':'s'}</div>`;
   else if(h.kind=='fake')body=`<div class="bk-x">${h.words.map(esc).join(', ')}: ruled not a word, no points</div>`;
   else if(h.kind=='ignored')body='<div class="bk-x">A second, out-of-turn move (a double tap) was ignored</div>';
   else if(h.kind=='left'){v=h.v;body=`<div class="bk-w"><b>Tiles left</b><span>${h.tiles.replace(/\?/g,'_')} on the rack at the end</span><span class="bk-n">${v}</span></div>`}
   else if(h.kind=='bonus'){v=h.v;body=`<div class="bk-w"><b>Went out</b><span>everyone else’s leftover tiles</span><span class="bk-n">+${v}</span></div>`}
   run+=v;return `<div class="bk-t">${body}${h.kind=='play'&&h.words.length>1||h.bingo?`<div class="bk-s">Turn total <span class="bk-n">${v}</span></div>`:''}<div class="bk-r">Running total <span>${run}</span></div></div>`}).join('');
  return `<h3>${x.player==me?'You':esc(nm(x.player))} <span class="bk-n">${S.tot[x.player]}</span></h3>${rows||'<p><em>No turns yet.</em></p>'}`}).join('');
 sheet(`<h2>Scoring Breakdown</h2><p class="ex">Every score is worked out again from the board, on every phone. Letters show their points; ×2 and ×3 are double and triple letter squares. A lowercase letter is a blank, worth 0.</p><div class="bk">${sec}</div><button class="btn" data-a="sheetx">Close</button>`)}
async function psend(payload){if(PT.busy)return;PT.busy=true;
 if(payload.st){moves=[...moves,{id:Number.MAX_SAFE_INTEGER,game_id:G.id,player:me,payload,created_at:new Date().toISOString()}];PT.ghost=null;VIEW.pinto()}  // show my stone at once
 try{const {data}=await sb.from('wg_moves').select('*').eq('game_id',G.id).order('id');if(data)moves=data;const P=pstate();
  if(P.over||P.turn!=me){alert('The board changed. Here’s the latest.');lastSig='';return refresh()}
  const {error}=await sb.from('wg_moves').insert({game_id:G.id,player:me,payload});if(error){alert('Couldn’t send that. '+error.message);lastSig='';return draw()}
  PT.ghost=null;refresh()}finally{PT.busy=false}}
const ACT={
 pt(v,t,e){const P=pstate();if(P.over||P.turn!=me||G.status=='finished')return;const sv=document.querySelector('.pbd'),b=sv.getBoundingClientRect(),C=36,W=C*(PN-1)+2*C,sc=W/b.width;
  const c=Math.round(((e.clientX-b.left)*sc-C)/C),r=Math.round(((e.clientY-b.top)*sc-C)/C);if(r<0||c<0||r>=PN||c>=PN)return;const k=r*PN+c;
  if(P.board[k])return;if(P.n==0&&k!=PC)return void alert('The first stone goes on the centre point.');if(P.n==2&&Math.max(Math.abs(r-9),Math.abs(c-9))<3)return void alert('Your second stone must be at least three points from the centre, outside the marked square.');
  if(PT.ghost===k)return ACT.pplace();PT.ghost=k;VIEW.pinto()},
 async pplace(){if(PT.ghost==null)return;await psend({st:{r:PT.ghost/PN|0,c:PT.ghost%PN}})},
 async presign(){if(confirm('Resign this game?'))await psend({resign:true})},
 async pagain(){if(PT.busy)return;PT.busy=true;
  try{const {data}=await sb.from('wg_moves').select('*').eq('game_id',G.id).order('id');if(data)moves=data;const P=pstate();
   if(P.over&&G.status!='finished'){const {error}=await sb.from('wg_moves').insert({game_id:G.id,player:me,payload:{again:P.round+1}});if(error)alert('Couldn’t start the next game. '+error.message)}
   PT.ghost=null;await refresh()}finally{PT.busy=false}},
 async pstop(){const P=pstate(),o=opp();if(!confirm(`End this match? Final score: you ${P.score[me]||0}, ${names[o]||'them'} ${P.score[o]||0}.`))return;
  await sb.rpc('wg_finish_game',{p_game:G.id,p_victors:null,p_score:null});refresh()},
 async prem(){const o=opp();if(!o)return;const {data,error}=await sb.rpc('wg_create_game',{p_kind:'pinto',p_seed:SEED.pinto(),p_name:saved(),p_max:2});if(error)return alert(error.message);
  let gid=data&&data.id;if(!gid){const r=await sb.from('wg_games').select('id').eq('code',data.code).single();gid=r.data&&r.data.id}
  const c=await sb.rpc('wg_challenge',{p_game:gid,p_me:me,p_players:[o]});if(!c.error)try{sb.functions.invoke('wg-notify',{body:{ping:gid}}).catch(()=>{})}catch(e){}
  location.hash=data.code},
 rbreak(){breakdown()},
 async login(){const n=$('#nm').value.trim();if(!n)return alert('Please enter your name.');if(await login(n))start()},
 logout(){localStorage.removeItem('rr_name');showLogin()},
 async new(k,t){const np=TWO.includes(k)?2:t&&t.dataset.solo?1:+$('#np').value;
  if(np==1){if(!['ogle','categories'].includes(k))return alert(KINDS[k][0]+' needs at least 2 players. Solo practice is for Ogle and Categories.');const g=newSolo(k);if(location.hash=='#'+g.code)return route();location.hash=g.code;return}const {data,error}=await sb.rpc('wg_create_game',{p_kind:k,p_seed:SEED[k](),p_name:saved(),p_max:np});if(error)return alert(error.message);location.hash=data.code},
 pick(v,t){if(SELP.has(v))SELP.delete(v);else if(SELP.size<3)SELP.add(v);else return alert('Up to three players at a time.');t.classList.toggle('sel',SELP.has(v));t.setAttribute('aria-pressed',SELP.has(v));
  const n=SELP.size;document.querySelectorAll('.chgo .btn').forEach(b=>{b.disabled=!n||(TWO.includes(b.dataset.v)&&n!==1);b.classList.toggle('ghost',!n)});joSync()},
 async hidep(){const v=one();if(!v)return;const p=AV[v]||{};if(!confirm(`Remove ${p.name} for good? Their account and every game they’re in will be deleted. This can’t be undone.`))return;const {error}=await sb.rpc('wg_delete_player',{p_me:me,p_id:v});if(error)return alert(error.message);SELP.delete(v);LOBSIG='';lobby()},
 async challenge(k){const ids=[...SELP];if(!ids.length)return;const {data,error}=await sb.rpc('wg_create_game',{p_kind:k,p_seed:SEED[k](),p_name:saved(),p_max:ids.length+1});if(error)return alert(error.message);
  let gid=data&&data.id;if(!gid){const r=await sb.from('wg_games').select('id').eq('code',data.code).single();gid=r.data&&r.data.id}
  const c=await sb.rpc('wg_challenge',{p_game:gid,p_me:me,p_players:ids});if(c.error)alert('The game is ready, but the invitations didn’t go out: '+c.error.message);else try{sb.functions.invoke('wg-notify',{body:{ping:gid}}).catch(()=>{})}catch(e){}
  const who=ids.map(pname).join(' & ');SELP.clear();LOBSIG='';await lobby();
  sheet(`<h2>Challenge Sent</h2><p>${esc(who)} ${ids.length>1?'get':'gets'} an alert, and the game is waiting in ${ids.length>1?'their':'their'} list.</p><button class="btn" data-a="sheetx">OK</button><button class="btn ghost" data-a="copyc" data-v="${esc(data.code)}">Copy Invite Link</button>`)},
 async copyc(v){try{await navigator.clipboard.writeText(location.origin+location.pathname+'#'+v);closeSheet();alert('Invite link copied')}catch(e){prompt('Copy this link:',location.origin+location.pathname+'#'+v)}},
 accept(v){if(v)location.hash=v},
 async decline(v){await sb.rpc('wg_decline',{p_invite:+v,p_me:me});LOBSIG='';lobby()},
 style(v){try{localStorage.setItem('wg_style',v)}catch(e){}applyStyle();LOBSIG='';lobby()},
 join(){const c=$('#jc').value.trim().toUpperCase();if(c.length==4)location.hash=c},
 async copy(){await navigator.clipboard.writeText(location.origin+location.pathname+'#'+G.code);alert('Invite link copied')},
 hidesolo(v){if(!confirm('Remove this practice game?'))return;localStorage.removeItem(soloK(v));lobby()},
 async hide(v){if(!confirm('Remove this game from your list? Other players keep it.'))return;
  localStorage.setItem('rr_hid',JSON.stringify([...new Set([...hidLocal(),v])]));sb.from('wg_hidden').insert({game_id:v,player:me}).then(()=>{});lobby()},
 sheetx(){closeSheet()},
 later(v){snooze(v,v=='install'?5:7);closeSheet()},
 async install(){if(!BIP)return;BIP.prompt();const r=await BIP.userChoice;BIP=null;closeSheet();if(r.outcome!='accepted')snooze('install',5)},
 async alertson(){const b=document.querySelector('[data-a=alertson]');if(b){b.disabled=true;b.textContent='One moment…'}const e=await subscribe();if(e){sheet(`<h2>Alerts Are Off</h2><p>${esc(e)}</p><button class="btn" data-a="sheetx">OK</button>`);snooze('alerts',7)}else{sheet('<h2>You’re All Set</h2><p>We’ll tell you when it’s your turn.</p><button class="btn" data-a="sheetx">Lovely</button>');lobby()}},
 async testalert(){const b=document.querySelector('[data-a=testalert]');if(b){b.disabled=true;b.textContent='Sending…'}
  let ep='';try{const reg=await navigator.serviceWorker.getRegistration(),sub=reg&&await reg.pushManager.getSubscription();ep=sub?sub.endpoint:''}catch(e){}
  if(!ep){if(b)b.textContent='Send Me a Test Alert',b.disabled=false;return sheet('<h2>Alerts Are Off on This Phone</h2><p>Tap Turn Alerts in the lobby to switch them on.</p><button class="btn" data-a="sheetx">OK</button>')}
  try{const reg=await navigator.serviceWorker.getRegistration(),j=(await reg.pushManager.getSubscription()).toJSON();await sb.from('wg_push_subs').upsert({endpoint:j.endpoint,player:me,sub:j},{onConflict:'endpoint'})}catch(e){}
  const {data,error}=await sb.functions.invoke('wg-notify',{body:{test:true,endpoint:ep}});if(b){b.textContent='Send Me a Test Alert';b.disabled=false}
  const msg=error||!data?'The alert service didn’t answer. The wg-notify function in Supabase may need to be updated or deployed again.'
   :data.ok?'A test alert is on its way. If nothing shows up within a minute, check Settings → Notifications → Word Games and make sure alerts are allowed.'
   :data.why=='not-registered'?'This phone isn’t on the alert list yet. Close Word Games, open it again from your home screen, and try once more.'
   :`Your phone’s alert service refused the message (code ${data.code||'?'}). Tap Turn Alerts again, or remove Word Games from your home screen and add it back.`;
  sheet(`<h2>${data&&data.ok?'Test Alert Sent':'Alert Check'}</h2><p>${esc(msg)}</p><button class="btn" data-a="sheetx">OK</button>`)},
 async push(){if(!('serviceWorker' in navigator&&'PushManager' in window))return alert('On iPhone: tap Share → Add to Home Screen, then open the game from your home screen and try again.');
  if(!VAPID_PUBLIC_KEY||VAPID_PUBLIC_KEY.startsWith('YOUR'))return alert('Add your VAPID public key to config.js first.');
  const e=await subscribe();alert(e||'Turn alerts are on.');if(!e)lobby()},
 start(){localStorage.setItem(K('rr_t_'),Date.now());VIEW[G.kind]()},
 otap(v){const i=+v,l=OG.path.at(-1);if(OG.path.length&&i===l)OG.path.pop();else if(OG.path.includes(i))return;else if(!OG.path.length||adj(l,i))OG.path.push(i);else return;ogPaint()},
 oadd(){const w=ocur();if(w.length<3)return alert('Words need at least 3 letters.');if(!okW(w)){const e=$('#oerr');if(!DICT)return e?void(e.textContent=WAIT):alert(WAIT);if(e){e.innerHTML='“'+esc(w)+'” isn’t in the word list. '+fixW(w);return}return alert('“'+w+'” isn’t in the word list.')}const a=ow();if(!a.includes(w)){a.push(w);localStorage.setItem(K('rr_ow_'),JSON.stringify(a))}OG.path=[];VIEW.ogle()},
 oclr(){OG.path=[];VIEW.ogle()},
 orm(v){localStorage.setItem(K('rr_ow_'),JSON.stringify(ow().filter(w=>w!=v)));VIEW.ogle()},
 async words(v,t,auto){if(sub(CUR,me))return;const w=ow(),c=ocur();if(c.length>=3&&!w.includes(c)&&okW(c))w.push(c);
  await put({words:w,r:CUR});OG.path=[];refresh()},
 async answers(v,t,auto){if(!document.querySelector('.ans')||sub(CUR,me))return;const L=rnds().cur.seed.letter,inp=[...document.querySelectorAll('.ans')],a=inp.map(i=>i.value.trim()).map(x=>x&&x[0].toUpperCase()==L?x:'');
  if(inp.some((i,k)=>i.value.trim()&&!a[k])&&!auto&&!confirm('Some answers don’t start with '+L+' and will be dropped. Send anyway?'))return;
  await put({answers:a,r:CUR});refresh()},
 async realw(v){const w=String(v).toUpperCase();
  if(G&&!G.solo){const {data,error}=await sb.rpc('wg_ask_word',{p_word:w,p_game:G.id,p_player:me});
   if(error)return alert('Couldn’t send that. '+error.message);
   pingAlerts({word:w});lastSig='';await draw();
   if(!WQ.some(q=>q.word==w&&q.status=='pending')&&data=='pending')return alert('“'+w+'” is already waiting for an answer in another game.');
   if(data=='ok')return alert('“'+w+'” has already been allowed. Try playing it again.');
   return alert('Sent. '+others().replace(/&amp;/g,'&')+' will be asked to allow “'+w+'”. Once they do, you can play it.')}
  SOLOW.add(w);localStorage.setItem('wg_solo_words',JSON.stringify([...SOLOW]));
  if(G&&G.kind=='ogle'){const a=ow();if(!a.includes(w)){a.push(w);localStorage.setItem(K('rr_ow_'),JSON.stringify(a))}OG.path=[];VIEW.ogle();const t=$('#ot');if(t){t.value='';t.focus()}}else if(G&&G.kind=='rabble')VIEW.rabble()},
 async wok(v){const {error}=await sb.rpc('wg_rule_word',{p_word:v,p_ok:true,p_player:me});if(error)alert('Couldn’t save that. '+error.message);EXT.add(String(v).toUpperCase());pingAlerts({word:String(v).toUpperCase()});lastSig='';draw()},
 async wno(v){const {error}=await sb.rpc('wg_rule_word',{p_word:v,p_ok:false,p_player:me});if(error)alert('Couldn’t save that. '+error.message);pingAlerts({word:String(v).toUpperCase()});lastSig='';draw()},
 async dispute(v){await sb.from('wg_disputes').insert({game_id:G.id,item:v,raised_by:me});refresh()},
 async rule(v,t){await sb.rpc('wg_rule_dispute',{p_id:+t.dataset.id,p_verdict:v});refresh()},
 async rnew(){const n=rnds().R.length+1;await put({rematch:{n,seed:SEED[G.kind](rnds().R.map(r=>r.seed))}});refresh()},
 async racc(){const q=rnds().req;if(!q)return;await sb.from('wg_moves').insert({game_id:G.id,player:me,payload:{accept:q.n}});refresh()},
 async rrej(){const q=rnds().req;if(!q)return;await sb.from('wg_moves').insert({game_id:G.id,player:me,payload:{reject:q.n}});refresh()},
 async clue(){const c=$('#cl').value.trim().toUpperCase(),n=+$('#cn').value;
  if(!/^[A-Z'-]+$/.test(c)||G.seed.words.includes(c))return alert('One word, and not one on the board.');
  await sb.from('wg_moves').insert({game_id:G.id,player:me,payload:{clue:c,n}});refresh()},
 async end(){await sb.from('wg_moves').insert({game_id:G.id,player:me,payload:{end:true}});if(moves.filter(m=>m.payload.clue).length>=LIM)await sb.rpc('wg_finish_game',{p_game:G.id,p_victors:null,p_score:null});refresh()},
 async guess(v){const {data,error}=await sb.rpc('wg_cm_guess',{p_game:G.id,p_idx:+v});if(error){alert(error.message);return refresh()}if(data=='m')return ACT.end();refresh()},
 async cmrq(){await sb.from('wg_moves').insert({game_id:G.id,player:me,payload:{rematch:true}});refresh()},
 async cmrej(){await sb.from('wg_moves').insert({game_id:G.id,player:me,payload:{reject:true}});refresh()},
 async cmacc(){const {data,error}=await sb.rpc('wg_cm_rematch',{p_game:G.id,p_seed:SEED.codemaster()});if(error)return alert(error.message);location.hash=data.code},
 async finish(v){if(G.solo){const g=getSolo(G.kind);if(g&&g.id==G.id){g.status='finished';putSolo(g)}return refresh()}let w=null,s=null;if(v!='lost'){const o=JSON.parse(v);w=o.w;s=o.s}await sb.rpc('wg_finish_game',{p_game:G.id,p_victors:w,p_score:s});refresh()},
 rsel(v){const i=+v;if(RB.ex){RB.ex.has(i)?RB.ex.delete(i):RB.ex.add(i)}else RB.sel=RB.sel===i?null:i;VIEW.rabble()},
 rput(v){const S=rstate();if(RB.ex||RB.sel==null||S.turn!=me||S.over)return;let l=S.racks[me][RB.sel],b=0;if(l=='?'){l=(prompt('Which letter should the blank be?')||'').toUpperCase().slice(0,1);if(!/[A-Z]/.test(l))return;b=1}RB.pend.set(+v,{l,b,ri:RB.sel});RB.sel=null;VIEW.rabble()},
 rpick(v){RB.pend.delete(+v);VIEW.rabble()},
 rrecall(){RB.pend.clear();VIEW.rabble()},
 rexmode(){RB.ex=new Set();RB.pend.clear();RB.sel=null;VIEW.rabble()},
 rexc(){RB.ex=null;VIEW.rabble()},
 async rexch(){const S=rstate();if(!RB.ex||!RB.ex.size)return alert('Tap the tiles you want to swap first.');if(S.left<7)return alert('Exchanging needs 7 or more tiles in the bag.');
  const L=[...RB.ex].map(i=>S.racks[me][i]);if(!await rsend({exch:L}))return;RB.ex=null;refresh()},
 async rplay(){const S=rstate(),r=rscore(S.board,RB.pend);if(r.err)return alert(r.err);if(!await rsend({play:[...RB.pend].map(([i,t])=>({r:i/15|0,c:i%15,l:t.l,b:t.b})),words:r.words,score:r.score}))return;refresh()},
 async rpass(){const S=rstate(),last=S.passes+1>=2*PL.length;if(!confirm(last?'Everyone else has passed twice. If you pass too, the game ends now. Pass?':'Pass your turn?'))return;if(!await rsend({pass:true}))return;await refresh();
  if(last){const T=rstate();if(T.over&&G.status!='finished')await ACT.finish(JSON.stringify(finData(T.tot)))}}
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&!t.disabled)ACT[t.dataset.a](t.dataset.v,t,e)});
document.addEventListener('input',e=>{
 if(G&&e.target.classList&&e.target.classList.contains('ans'))localStorage.setItem(K('rr_d_'),JSON.stringify([...document.querySelectorAll('.ans')].map(i=>i.value)));
 if(e.target.id!='ot')return;const w=e.target.value.toUpperCase().replace(/[^A-Z]/g,''),p=w?trace(w,rnds().cur.seed.board):[],c=$('.curw');$('#oerr').textContent='';
 if(p){OG.path=p;ogPaint();c.classList.remove('bad')}else{OG.path=[];ogPaint();c.textContent=w;c.classList.add('bad')}});
document.addEventListener('keydown',e=>{
 if(e.key!='Enter')return;
 if(e.target.id=='nm'){e.preventDefault();return ACT.login()}
 if(e.target.id!='ot')return;e.preventDefault();const w=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');
 if(w.length<3)return void($('#oerr').textContent='Words need at least 3 letters.');
 if(!trace(w,rnds().cur.seed.board))return void($('#oerr').textContent='“'+w+'” isn’t on the board.');
 if(!okW(w)){const o=$('#oerr');if(!DICT)return void(o.textContent=WAIT);return void(o.innerHTML='“'+esc(w)+'” isn’t in the word list. '+fixW(w))}
 const a=ow();if(!a.includes(w)){a.push(w);localStorage.setItem(K('rr_ow_'),JSON.stringify(a))}OG.path=[];VIEW.ogle();$('#ot').focus()});
let sending=false;
function tick(){if(!G||!['categories','ogle'].includes(G.kind))return;const t0=+localStorage.getItem(K('rr_t_'))||0,el=$('#cdown');if(!t0||!el||sub(CUR,me))return;
 const left=Math.max(0,(G.kind=='ogle'?OGLE_SECS:CAT_SECS)-Math.floor((Date.now()-t0)/1000));el.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 if(left==0&&!sending){sending=true;ACT[G.kind=='ogle'?'words':'answers'](null,null,true).finally(()=>sending=false)}}
setInterval(tick,1000);
const comeBack=()=>{if(document.hidden||!me)return;if(G&&!G.solo)draw();else if(!G)lobby(true)};
addEventListener('visibilitychange',comeBack);addEventListener('pageshow',comeBack);addEventListener('focus',comeBack);
init();

// ---- Tiles drawn as pictures ----
// Some Android browsers repaint pages in their own dark mode: they lighten dark text but can leave the
// beige tile colour alone, which made letters vanish. A picture of the whole tile (beige + letter) is
// either left alone or flipped as a whole, so the letter always stays readable.
const TILE={};
function tileImg(txt,sc,bg,w,h,fs,ss){const dpr=Math.min(3,window.devicePixelRatio||1),k=[txt,sc,bg,w,h,fs,ss,dpr].join('|');if(TILE[k])return TILE[k];
 const c=document.createElement('canvas');c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);const x=c.getContext('2d');x.scale(dpr,dpr);
 const r=3;x.fillStyle=bg;x.beginPath();x.moveTo(r,0);x.arcTo(w,0,w,h,r);x.arcTo(w,h,0,h,r);x.arcTo(0,h,0,0,r);x.arcTo(0,0,w,0,r);x.closePath();x.fill();
 x.fillStyle='#1d0a0f';x.textAlign='center';x.textBaseline='middle';x.font=`700 ${fs}px 'Atkinson Hyperlegible',Arial,sans-serif`;x.fillText(txt,w/2,h/2+fs*.05);
 if(sc!==''){x.font=`700 ${ss}px 'Atkinson Hyperlegible',Arial,sans-serif`;x.textAlign='right';x.textBaseline='alphabetic';x.fillText(sc,w-2,h-1.5)}
 return TILE[k]=c.toDataURL('image/png')}
function paintTiles(){const root=document.getElementById('app');if(!root)return;
 for(const b of root.querySelectorAll('.g b,.rack b')){const w=b.clientWidth,h=b.clientHeight;if(!w||!h)continue;
  const sm=b.querySelector('small'),sc=sm?sm.textContent.trim():'',txt=[...b.childNodes].filter(n=>n.nodeType==3).map(n=>n.data).join('').trim();
  const bg=b.classList.contains('p')||b.classList.contains('u')?'#ffe7a8':'#f3e6c8',fs=parseFloat(getComputedStyle(b).fontSize)||16,ss=sm?parseFloat(getComputedStyle(sm).fontSize)||9:0;
  const k=[txt,sc,bg,w,h,fs,ss].join('|');if(b.dataset.tk===k)continue;b.dataset.tk=k;
  b.style.backgroundImage=`url(${tileImg(txt,sc,bg,w,h,fs,ss)})`;b.classList.add('pic')}}
let tileRaf=0;const tilesSoon=()=>{if(!tileRaf)tileRaf=requestAnimationFrame(()=>{tileRaf=0;paintTiles()})};
new MutationObserver(tilesSoon).observe(document.getElementById('app'),{childList:true,subtree:true,characterData:true});
addEventListener('resize',tilesSoon);
if(document.fonts)Promise.all([document.fonts.ready,document.fonts.load("700 20px 'Atkinson Hyperlegible'").catch(()=>0)]).then(()=>{for(const k in TILE)delete TILE[k];document.querySelectorAll('[data-tk]').forEach(b=>delete b.dataset.tk);paintTiles()});
tilesSoon();

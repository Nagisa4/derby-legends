(async()=>{try{
const {career,version,countRaces,publicRace}=await window.DL_ENGINE;
const $=id=>document.getElementById(id), main=$('main'),footer=$('footer'),dialog=$('dialog');
const K=['speed','stamina','power','grit','flex'], labels={speed:'速度',stamina:'持久',power:'力',grit:'根性',flex:'柔軟'},growth={early:'早熟',normal:'普通',sustained:'持続',late:'晩成'},style={front:'逃げ',press:'先行',mid:'差し',close:'追込'},apt={sprint:'短距離',mile:'マイル',middle:'中距離',long:'長距離',turf:'芝',dirt:'ダート'},weather={sunny:'晴',cloudy:'曇',rain:'雨',snow:'雪'},going={firm:'良',good:'稍重',soft:'重',heavy:'不良'},skill={SWIFT:'疾風の脚',HEART:'無尽蔵の心肺',KICK:'鬼脚',FRONT:'逃走本能',SAND:'砂の覇者',GRIT:'不屈の闘志',IRON:'鉄の身体',STAGE:'大舞台の心臓',UNREVEALED:'発現準備中'};
const routes={AGE_LIMIT_RETIRED:'年齢上限・5歳終了',VOLUNTARY_RETIRED:'自主引退',CENTRAL_UNWON_RETIRED:'中央未勝利・進路決定',CENTRAL_UNWON_LOCAL:'未勝利・地方へ',FARM_LOCAL:'育成牧場から地方へ',FARM_DEADLINE_LOCAL:'入厩期限・地方へ',FARM_RETIRED:'育成終了・引退'};
const classes=['新馬・未勝利','1勝クラス','2勝クラス','3勝クラス','オープン'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=m=>m===72?'5歳12月終了':Number.isFinite(m)?Math.floor(m/12)+'歳'+(m%12+1)+'月':'—';
const cash=n=>n>=1e8?(n/1e8).toFixed(2)+'億':Math.round(n/1e4).toLocaleString('ja-JP')+'万';
const art='./assets/pasture.jpg',farmArt='./assets/farm-panorama.webp',trainingArt='./assets/training-panorama.webp',story=['./assets/story-birth.jpg',farmArt],sprite='./assets/racehorse.png';
const sound=new Audio('./assets/pasture-theme.mp3?v=20270101r2');sound.loop=true;sound.preload='metadata';sound.volume=.30;
const audioKey='horse-preview-sound-v02';let soundOn=true,pageAway=false;
try{soundOn=localStorage.getItem(audioKey)!=='off'}catch{}
const syncSound=()=>{const active=soundOn&&!!state&&!document.hidden&&!pageAway;$('sound').textContent=soundOn?'音 ON':'音 OFF';$('sound').setAttribute('aria-pressed',String(soundOn));if(active){if(sound.paused)sound.play().catch(()=>{});}else{sound.pause();if(window.__ac?.state==='running')window.__ac.suspend().catch(()=>{})}};
document.addEventListener('visibilitychange',syncSound);window.addEventListener('pagehide',()=>{pageAway=true;syncSound()});window.addEventListener('pageshow',()=>{pageAway=false;syncSound()});document.addEventListener('freeze',()=>{pageAway=true;syncSound()});document.addEventListener('resume',()=>{pageAway=false;syncSound()});
const prefix=['アオノ','シロガネ','ミズノ','ホシノ','カゼノ','ハルノ','ツキノ','ユキノ','ソラノ','ミドリノ','ナナイロ','アサヒノ','コハク','ヒスイ','ルリノ','スズノ','カナデ','ノワール','フルール','リュミエル','ヴェール','フェリス','アステル','セレス','エルノ','モーヴ','オリオン'];
const suffix=['カナタ','ツバサ','シズク','ヒカリ','サザナミ','ユメ','ミナモ','ハーモニー','オト','ミライ','ブリーズ','パッセ','グレイス','ルーチェ','ステラ','サージ','ノート','リーヴ','アリア','レーヴ','クレール','アヴニール','レイ','ロンド','ノエル','アルク','レーヌ','シエル'];
function randomName(prev=''){let name;do{const a=crypto.getRandomValues(new Uint32Array(2));name=prefix[a[0]%prefix.length]+suffix[a[1]%suffix.length]}while(name===prev);return name.slice(0,16)}
let ui={interactiveLocal:true};
const storeKey='horse-preview-W2-v01',recordKey='horse-preview-records-v01';
let session=null,gen=null,state=null,auto=false,busy=false,scheduleId=0,epoch=0,raceFrame=0,raceDone=false,lastSlot=null,dialogView=null,storageOK=true,journal=[];
function read(key,def){try{return JSON.parse(localStorage.getItem(key)??'null')??def}catch{storageOK=false;return def}}
function put(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{storageOK=false;return false}}
function save(){if(session)put(storeKey,session)}
function toast(s){const t=$('toast');t.textContent=s;t.classList.remove('hide');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.add('hide'),1900)}
function tone(freq=520,duration=.1){if(!soundOn||document.hidden||pageAway||!state)return;try{const ac=window.__ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.055,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+duration);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+duration+.01)}catch{}}
$('sound').onclick=()=>{soundOn=!soundOn;try{localStorage.setItem(audioKey,soundOn?'on':'off')}catch{}syncSound();if(soundOn&&!state)toast('育成開始時にBGMを再生します')};
function btn(text,action,kind='primary',data=''){return '<button class="'+kind+'" data-action="'+action+'" '+data+'>'+text+'</button>'}
function clearTimers(){epoch++;clearTimeout(scheduleId);cancelAnimationFrame(raceFrame);busy=false}
function closeDialog(){if(dialog.open)dialog.close();dialogView=null}
function stage(n){return '<div class="stage" aria-label="進行段階">'+['誕生','牧場','厩舎','競走','引退'].map((x,i)=>'<span class="'+(i===n?'on':i<n?'past':'')+'"'+(i===n?' aria-current="step"':'')+'><i></i>'+x+'</span>').join('')+'</div>'}
function modeName(){return session?.localAuto?'地方・自動':session?.mode==='auto'?(session.autoPaused?'全自動・停止中':'全自動'):session?.mode==='stable'?'出走先おまかせ':session?.mode==='manual'?'手動管理':''}
function head(h){const mode=modeName();return '<div class="horsehead"><img class="thumb" src="'+art+'" alt=""><div class="horseidentity"><h1>'+esc(session.name)+'</h1><div class="row identityline"><span class="stars">'+'★'.repeat(h.rarity)+'☆'.repeat(5-h.rarity)+'</span><span class="muted">'+(growth[h.growth]??'')+'型 · '+(style[h.style]??'')+'</span></div></div><div class="age">'+date(h.age)+'<small>'+(mode?'<span class="mode-indicator '+(isAuto()?'live':'')+'">'+mode+'</span>':(apt[h.aptitude.primaryDistance]??''))+'</small></div></div>'}
function statGains(h,before){return Object.fromEntries(K.map(k=>[k,Math.floor(h.stats[k])-Math.floor(before.stats[k])]))}
function statTotal(d){return K.reduce((n,k)=>n+d[k],0)}
function signed(n){return n>=0?'＋'+n:String(n)}
function abilities(h,before=null){const delta=before?statGains(h,before):null;return '<section class="card abilities"><div class="row"><h2>能力</h2><span class="muted">各上限300</span></div><div class="stats">'+K.map(k=>'<div class="stat"><span>'+labels[k]+'</span><div class="stat-value"><strong>'+Math.floor(h.stats[k])+'</strong>'+(delta?'<em class="stat-delta '+(delta[k]>0?'positive':delta[k]<0?'negative':'zero')+'">'+signed(delta[k])+'</em>':'')+'</div><div class="meter"><i style="width:'+Math.max(0,Math.min(100,h.stats[k]/3))+'%"></i></div></div>').join('')+'</div><div class="fatigue row"><span>疲労 <b>'+Math.round(h.fatigue)+'</b></span><div class="meter"><i style="width:'+h.fatigue+'%;background:'+(h.fatigue>=55?'#b6534d':'#b6a66c')+'"></i></div><span>調子 <b>'+Math.round(h.condition)+'</b></span></div></section>'}
function scenePhoto(src,alt,label,kind=''){return '<div class="farm-photo scene-photo '+kind+'" style="--scene:url('+src+')"><img src="'+src+'" alt="'+alt+'"><span class="scene-caption">'+label+'</span></div>'}
function recordCompleted(s){
 if(!s)return;
 let r=null;
 if(s.type==='race'&&!session?.localAuto)r={month:s.result.month,kind:'race',label:s.race.name+' '+s.result.rank+'着'};
 if(s.type==='month'&&!s.local&&s.action!=='race'&&s.beforeHorse){
  const before=s.beforeHorse;const d=statGains(s.horse,before);
  r={month:before.age,kind:s.action,label:s.action==='train'?'調教　能力 '+signed(statTotal(d)):'休養　疲労 '+Math.round(before.fatigue)+' → '+Math.round(s.horse.fatigue)};
 }
 if(r){journal.unshift(r);journal=journal.slice(0,3)}
}
function recentActions(){return journal.length?'<div class="recent-actions"><h3>直近の行動</h3>'+journal.slice(0,2).map(x=>'<div class="recent-row"><span>'+date(x.month)+'</span><strong>'+esc(x.label)+'</strong></div>').join('')+'</div>':''}
function aptitude(h){return '<div class="aptitudes"><span class="tag">得意 '+h.aptitude.strong.map(x=>apt[x]??x).join('・')+'</span><span class="tag weak">苦手 '+h.aptitude.weak.map(x=>apt[x]??x).join('・')+'</span></div>'}
function careerStats(h){return '<div class="summary"><div><b>'+h.starts+'</b><small>出走</small></div><div><b>'+h.wins+'</b><small>勝利</small></div><div><b>'+cash(h.prize)+'</b><small>賞金（円）</small></div></div>'}
function rare(h){const parts=[];if(h.mutation)parts.push('突然変異');if(h.special)parts.push(skill[h.special]??h.special);return parts.length?'<div class="rareline">✦ '+esc(parts.join(' ／ '))+'</div>':''}
function phaseInfo(s){return s.type==='birth'?0:s.type==='farm'?1:s.type==='race'?3:s.type==='retired'?4:2}
function isAuto(){return session?.mode==='auto'&&!session.autoPaused&&!session.localAuto}
function footerSet(){if(!state||state.type==='retired'){footer.classList.add('hide');footer.innerHTML='';return}footer.classList.remove('hide');footer.innerHTML=(session.mode==='auto'&&!session.localAuto&&['decision','month','race'].includes(state.type)?btn(session.autoPaused?'全自動を再開':'全自動を一時停止','toggle-auto','ghost'):'')+btn('保存・タイトルへ','home','ghost');}
function scheduleAuto(){
 clearTimeout(scheduleId);
 if(!state||!session||busy||dialog.open||document.hidden||pageAway)return;
 const s=state,token=epoch;
 let delay=0,action=null;
 if(s.type==='local-progress'||session.localAuto&&s.type!=='transfer'&&s.type!=='retired'){delay=2000;action=()=>s.type==='local-progress'?next():advanceLegacyLocal()}
 else if(isAuto()){
  if(s.type==='decision'){delay=750;action=()=>next({action:'auto'});}
  if(s.type==='month'){
   if(s.action==='train'&&s.beforeHorse&&session.slotShownStep!==session.steps.length){delay=500;action=()=>slot();}
   else{delay=s.action==='train'?300:s.action==='rest'?750:160;action=()=>next();}
  }
  if(s.type==='race'&&raceDone){delay=1800;action=()=>next();}
 }
 if(action)scheduleId=setTimeout(()=>{if(token===epoch&&state===s&&!dialog.open&&!document.hidden&&!pageAway&&!busy)safe(action)},delay);
}
function advanceLegacyLocal(){
 clearTimers();closeDialog();
 const cutoff=session.localMilestone?72:Math.max(state.horse.age+1,Math.floor((state.horse.age+72)/2));
 for(let i=0;i<250&&state.type!=='retired';i++){
  const action={action:'auto'};
  ui.interactiveLocal=session.steps.length>=session.localGateFrom;
  session.steps.push(action);state=gen.next(action).value;
  if(state.type!=='retired'&&state.horse.age>=cutoff&&!session.localMilestone)break;
 }
 if(state.type==='retired')finish(state);else {session.localMilestone=true;save()}
 render();
}
function displayHome(){clearTimers();closeDialog();auto=false;state=null;gen=null;session=null;lastSlot=null;journal=[];const saved=read(storeKey,null),rec=read(recordKey,[]);main.className='home-screen';main.innerHTML='<div class="hero homehero"><img src="'+art+'" alt="架空の牧場の競走馬"><div class="overlay"><h1>一頭の物語を<br>育てよう。</h1><p>誕生から引退まで、自分だけの競走馬。</p></div></div><section class="card homecard"><label for="name">馬名（架空名・任意）</label><div class="name-row"><input id="name" maxlength="16" placeholder="例：ミドリノカナタ" value="'+esc(randomName())+'"><button type="button" class="ghost name-reroll" data-action="reroll" aria-label="名前をランダム生成">↻ 生成</button></div><div class="actions">'+btn('新しい競走馬を誕生させる','new')+(saved&&!saved.completed?btn('保存データから続ける','resume','ghost'):'')+btn('引退馬の記録 ('+rec.length+')','records','ghost')+'</div></section><small class="tiny">開発試作版　研究モデル '+version+'　競走番組 '+countRaces+'件</small>';footerSet();syncSound();fitLayout()}
function start(seed,name,steps=[],saved={},newGame=false){clearTimers();closeDialog();auto=false;lastSlot=null;journal=[];session={version,seed,name,balance:newGame||saved.balance==='farm-r3'?'farm-r3':'legacy',steps:[],completed:false,mode:['stable','manual','auto'].includes(saved.mode)?saved.mode:null,rules:newGame?'r6':['r4','r6'].includes(saved.rules)?saved.rules:'legacy',autoPaused:!!saved.autoPaused,localMilestone:!!saved.localMilestone,introCut:saved.introCut===1?1:0,localAuto:!!saved.localAuto,localGateFrom:Number.isInteger(saved.localGateFrom)?saved.localGateFrom:steps.length,slotShownStep:Number.isInteger(saved.slotShownStep)?saved.slotShownStep:steps.length};ui={interactiveLocal:session.localGateFrom===0,balance:session.balance,rules:session.rules};gen=career(seed,ui);state=gen.next().value;for(const action of steps){if(!state||state.type==='retired')throw Error('INVALID_REPLAY');ui.interactiveLocal=session.steps.length>=session.localGateFrom;recordCompleted(state);session.steps.push(action);state=gen.next(action).value;}if(state.type==='retired')finish(state);else{if(state.type==='transfer')session.localAuto=true;save()}render();syncSound()}
function finish(s){session.completed=true;save();const old=read(recordKey,[]);if(!old.some(x=>x.seed===s.seed&&x.name===session.name))old.push({...s,name:session.name});put(recordKey,old.slice(-200));auto=false}
function next(action={action:'auto'}){if(!state||state.type==='retired')return;clearTimers();closeDialog();ui.interactiveLocal=session.steps.length>=session.localGateFrom;recordCompleted(state);session.steps.push(action);const n=gen.next(action);if(n.done)throw Error('UNEXPECTED_END');state=n.value;if(state.type==='entry'){auto=false;lastSlot=null}if(state.type==='transfer'){auto=false;session.localAuto=true}if(state.type==='retired')finish(state);else save();render()}
function showDialog(title,content,nav=''){clearTimeout(scheduleId);dialog.innerHTML='<div class="row dialogtitle"><h2>'+title+'</h2>'+btn('閉じる','close','ghost')+'</div><div class="dialogbody">'+content+'</div>'+nav;if(!dialog.open)dialog.showModal()}
function paginate(kind,rows,make,title,page=0,per=4,empty='該当する記録はありません。'){const count=Math.max(1,Math.ceil(rows.length/per));page=Math.max(0,Math.min(count-1,page));dialogView={kind,page};showDialog(title,rows.slice(page*per,(page+1)*per).map(make).join('')||'<p class="muted">'+empty+'</p>','<div class="pages">'+btn('前へ','page','ghost','data-page="'+(page-1)+'" '+(page===0?'disabled':''))+'<span>'+(page+1)+' / '+count+'</span>'+btn('次へ','page','ghost','data-page="'+(page+1)+'" '+(page===count-1?'disabled':''))+'</div>')}
function records(page=0){const rows=read(recordKey,[]).slice().sort((a,b)=>(b.central.prize+(b.local?.prize??0))-(a.central.prize+(a.local?.prize??0)));paginate('records',rows,(r,i)=>'<div class="choice"><div><strong>'+esc(r.name)+'</strong><small>'+growth[r.horse.growth]+'型 / ★'+r.horse.rarity+' / '+(r.central.wins+(r.local?.wins??0))+'勝</small></div><b>'+cash(r.central.prize+(r.local?.prize??0))+'円</b></div>','引退馬の記録',page)}
function races(page=0){paginate('races',state.options,r=>'<div class="choice"><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.region)+' · '+esc(r.grade==='REGULAR'?'一般':r.grade)+' · '+(apt[r.surface]??'')+' '+r.distance+'m'+(r.day?' · '+r.month+'/'+r.day:'')+'</small>'+(r.stableAvoid?'<small class="race-advisory">G1実績馬：厩舎は重賞を推奨</small>':'')+'</div>'+btn('出走','race','primary','data-id="'+esc(r.id)+'"')+'</div>','出走候補 '+state.options.length+'件',page,4,'今月は出走可能な競走がありません。')}
function raceName(r){return ['REGULAR','regular'].includes(r.grade)?r.name:publicRace(r).name}
function history(page=0){paginate('history',state.history,x=>'<div class="choice"><div><strong>'+esc(raceName(x.race))+'</strong><small>'+date(x.month)+' · '+(apt[x.race.surface]??'')+' '+(x.race.distance??'')+'m</small></div><b>'+x.rank+'着<br><small>'+cash(x.prize)+'</small></b></div>','生涯の出走記録',page)}
function training(){dialogView={kind:'training',page:0};showDialog('重点調教を選ぶ','<div class="training-options">'+K.map(k=>btn(labels[k]+'を鍛える','train','ghost','data-stat="'+k+'"')).join('')+'</div>')}
function render(){
 if(!state){displayHome();return}
 const s=state,h=s.horse;
 main.className='play-screen screen-'+s.type;
 let html=stage(phaseInfo(s))+head(s.type==='race'?{...h,age:s.result.month}:s.type==='month'&&s.beforeHorse?{...h,age:s.beforeHorse.age}:h);
 if(s.type==='birth'){
  const cut=session.introCut;
  html+='<div class="story-cut cut-'+cut+'"><div class="story-picture" role="img" aria-label="'+(cut?'牧場を歩く若駒':'生まれたばかりの仔馬')+'" style="background-image:url('+story[cut]+')"><span class="story-glow"></span>'+(cut?'':'<div class="birth-reveal"><span>誕生</span><strong>'+esc(session.name)+'</strong><span class="birth-stars">'+'★'.repeat(h.rarity)+'☆'.repeat(5-h.rarity)+'</span></div>')+'</div><div class="story-copy"><div class="scene-meta"><span>0'+(cut+1)+' / 02</span><i></i><i class="'+(cut?'active':'')+'"></i></div><h2>'+(cut?'新しい世界へ':'新しい命、誕生')+'</h2><p>'+(cut?'草の香り、広い空。育成牧場で、競走馬への第一歩を踏み出す。':'朝日に包まれ、一頭の仔馬が生まれた。小さな脚が、いつか大舞台へ向かう。')+'</p></div></div>'+aptitude(h)+abilities(h)+'<div class="bottom-action">'+btn(cut?'育成牧場へ':'次の物語へ','story-next')+'</div>';
 }else if(s.type==='farm'){
  html+=scenePhoto(farmArt,'育成牧場で育つ若駒','育成牧場','farm-scene')+'<section class="card farmcard"><div class="row"><h2>育成スロット</h2><span class="tag">月ごとの成長</span></div><div class="slot-machine"><div class="slot-grid" id="slots">'+K.map(k=>'<div class="reel"><small>'+labels[k]+'</small><b>'+(lastSlot?'+'+lastSlot[k]:'—')+'</b><span class="reel-light"></span></div>').join('')+'</div><div id="slotmessage" class="slotmessage">'+(lastSlot?'前回の成長　合計 ＋'+K.reduce((n,k)=>n+lastSlot[k],0):'5つの能力が同時に成長')+'</div></div>'+btn('スロットを回す','slot','primary','id="spin"')+'</section>'+aptitude(h)+abilities(h)+rare(h);
 }else if(s.type==='entry'||(s.type==='decision'&&!session.mode&&!session.localAuto)){
  html+='<div class="hero entryhero"><img src="'+art+'" alt="育成牧場"><div class="overlay"><h2>中央厩舎へ入厩！</h2><p>いよいよ競走生活の始まりです。</p></div></div>'+aptitude(h)+abilities(h)+rare(h)+'<section class="card modecard"><h2>今後の育成方針を決める</h2><button class="modebutton primary" data-action="mode-stable"><strong>厩舎に任せる</strong><small>出走先のみ厩舎が選択・調教は自分で</small></button><button class="modebutton ghost" data-action="mode-manual"><strong>手動で管理</strong><small>出走先も調教も自分で選択</small></button><button class="modebutton ghost" data-action="mode-auto"><strong>全自動で管理</strong><small>調教・休養・出走をすべて厩舎に任せる</small></button></section>';
 }else if(s.type==='decision'){
  html+=careerStats(h)+aptitude(h)+abilities(h)+rare(h)+'<section class="card actioncard"><div class="row"><h2>今月の行動</h2><span class="tag">'+classes[h.classIndex]+'</span></div>';
  if(isAuto())html+='<div class="auto-planning" role="status"><span class="live-label"><i></i> 厩舎が判断中</span><strong>'+(s.trainingOnly?'基礎調教 '+s.trainingMonth+' / 2 か月':s.forced?'疲労が高いため休養へ':'今月の行動を選択中')+'</strong><p>'+(s.trainingOnly?'入厩後の基礎トレーニングを行います。':s.forced?'体調回復を優先します。':'能力・疲労・出走条件から調教／休養／出走を選びます。')+'</p><div class="auto-progress"><i></i></div></div>';
  else if(s.trainingOnly)html+='<div class="notice"><strong>入厩後の基礎調教 '+s.trainingMonth+' / 2 か月</strong><p>レースの前に厩舎で体を作ります。</p></div>'+btn('スロットを回す','train-start');
  else if(s.forced)html+='<div class="notice">疲労が高いため休養します。</div>'+btn('休養して進む','rest');
  else if(session.mode==='stable'||session.mode==='auto'||session.localAuto)html+=(s.options.some(r=>!r.stableAvoid)?'<div class="race-invite"><span class="invite-label">厩舎からの提案</span><strong>今月はレースに出てみませんか？</strong><small>出走先は馬の適性と条件から厩舎が選びます。</small>'+btn('出走する','stable-race')+'</div>':'<div class="notice">今月は次のレースに備えましょう。</div>')+'<div class="actions two">'+btn('スロットを回す','train-start',s.options.length?'ghost':'primary')+btn('休養する','rest','ghost')+'</div>';
  else html+=(s.options.length?'<div class="race-invite"><span class="invite-label">厩舎からの提案</span><strong>今月はレースに出てみませんか？</strong>'+btn('出走候補を見る ('+s.options.length+')','race-list')+'</div>':'<div class="notice">今月は次のレースに備えましょう。</div>')+'<div class="actions two four">'+btn('スロットを回す','train-start',s.options.length?'ghost':'primary')+btn('重点調教','train-list','ghost')+btn('休養する','rest','ghost')+'</div>';
  html+='</section>';
 }else if(s.type==='local-progress'||session.localAuto&&s.type!=='transfer'&&s.type!=='retired'){
  html+='<div class="farm-photo local-photo"><img src="'+art+'" alt="地方厩舎の競走馬"></div><section class="card monthcard"><span class="tag">地方の競走生活</span><h2>'+(s.returned?'中央へ再挑戦':'新たな舞台で走る')+'</h2><p>調教・休養・出走は厩舎に一任。引退までの競走生活を自動で進めます。</p></section>'+careerStats(h)+abilities(h)+rare(h)+'<div class="bottom-action">'+btn('次へ','local-continue')+'</div>';
 }else if(s.type==='local-decision'){
  html+=careerStats(h)+aptitude(h)+abilities(h)+rare(h)+'<section class="card actioncard"><div class="row"><h2>地方厩舎</h2><span class="tag">今月の行動</span></div><div class="race-invite"><span class="invite-label">厩舎からの提案</span><strong>今月はレースに出てみませんか？</strong><small>出走先は厩舎が選びます。</small>'+btn('出走する','local-race')+'</div><div class="actions two">'+btn('スロットを回す','local-train','ghost')+btn('休養する','local-rest','ghost')+'</div></section>';
 }else if(s.type==='month'&&s.action==='train'&&s.beforeHorse&&(session.slotShownStep!==session.steps.length||session.mode==='auto')){
  const before=s.beforeHorse,shown=session.slotShownStep===session.steps.length,autoMode=session.mode==='auto',displayHorse=shown?h:before,gains=statGains(h,before);
  main.classList.add('screen-training-slot');
  html=stage(2)+head(displayHorse)+scenePhoto(trainingArt,'調教走路でトレーニングする競走馬','厩舎 · トレーニング','training-scene')+'<section class="card farmcard trainingcard"><div class="row"><h2>調教スロット</h2><span class="tag '+(isAuto()?'auto-tag':'')+'">'+(isAuto()?'全自動調教':'ユーザー操作')+'</span></div><div class="slot-machine"><div class="slot-grid" id="slots">'+K.map(k=>'<div class="reel '+(shown?'stopped':'')+'"><small>'+labels[k]+'</small><b>'+(shown?signed(gains[k]):'—')+'</b><span class="reel-light"></span></div>').join('')+'</div><div id="slotmessage" class="slotmessage" aria-live="polite">'+(shown?'能力合計 '+signed(statTotal(gains))+'　調教完了！':s.excluded?'出走見送り・調教で成長':isAuto()?'厩舎が調教を開始します…':'今月の成長を確かめよう')+'</div></div>'+(shown?btn(isAuto()?'次月へ進みます…':'翌月へ','next','primary',isAuto()?'disabled':''):btn(isAuto()?'調教中…':'スロットを回す','slot','primary','id="spin" '+(isAuto()?'disabled':'')))+'</section>'+aptitude(displayHorse)+abilities(displayHorse,shown?before:null)+rare(displayHorse);
 }else if(s.type==='month'){
  if(session.mode==='auto'&&!session.localAuto){html+=scenePhoto(trainingArt,'厩舎の競走馬','厩舎','training-scene')+'<div class="auto-inline notice" role="status">'+(s.action==='rest'?'休養　疲労 '+Math.round(s.beforeHorse?.fatigue??h.fatigue)+' → '+Math.round(h.fatigue):'出走終了　翌月へ')+(s.event?' ／ '+(s.event==='mutation'?'突然変異！':'特殊能力獲得！'):'')+'</div>'+careerStats(h)+abilities(h)+rare(h)+(session.autoPaused?'<div class="bottom-action">'+btn('翌月へ','next')+'</div>':'');}else{
  const before=s.beforeHorse,d=before?statGains(h,before):null,sum=d?statTotal(d):0;
  const title=s.action==='train'?'調教完了':s.action==='rest'?'休養完了':'出走後の経過';
  const detail=s.action==='train'?(s.excluded?'出走見送り後の調教を終えました。':s.stat?labels[s.stat]+'を重点調教しました。':'5つの能力の成長を確かめましょう。'):s.action==='rest'?'疲労を回復し、次の出走へ備えました。':'レース後の疲労と調子を確認しました。';
  html+='<section class="card monthcard outcome outcome-'+s.action+'"><div class="row"><span class="tag">'+(isAuto()?'全自動の結果':'今月の結果')+'</span><span class="muted">次月 '+date(h.age)+'</span></div><div class="row outcome-head"><div><h2>'+title+'</h2><p>'+detail+'</p></div>'+(s.action==='train'&&d?'<div class="gain-total"><small>能力合計</small><b>'+signed(sum)+'</b></div>':'')+'</div>'+(before?'<div class="condition-change"><div><small>疲労</small><b>'+Math.round(before.fatigue)+' <i>→</i> '+Math.round(h.fatigue)+'</b></div><div><small>調子</small><b>'+Math.round(before.condition)+' <i>→</i> '+Math.round(h.condition)+'</b></div></div>':'')+(s.event?'<div class="rareline pulse">✦ '+(s.event==='mutation'?'突然変異が発生！':'特殊能力を獲得！')+'</div>':'')+(isAuto()?'<div class="auto-progress outcome-progress"><i></i></div>':'')+'</section>'+careerStats(h)+aptitude(h)+abilities(h,s.action==='train'?before:null)+rare(h)+'<div class="bottom-action">'+btn(isAuto()?'翌月へ進む（自動）':'翌月へ','next')+'</div>';
  }
 }else if(s.type==='race')html+=raceScreen(s);
 else if(s.type==='transfer')html+='<div class="hero entryhero"><img src="'+art+'" alt=""><div class="overlay"><h2>地方へ移籍</h2><p>新しい競走生活へ。</p></div></div><div class="notice">地方での調教・休養・出走は自動で進め、競走生活の途中経過と引退結果を表示します。</div>'+abilities(h)+'<div class="bottom-action">'+btn('地方の競走生活へ','transfer-go')+'</div>';
 else if(s.type==='retired'){
  const c=s.central,l=s.local;html+='<div class="hero endhero"><img src="'+art+'" alt=""><div class="overlay"><h2>おつかれさま。</h2><p>'+esc(l?'地方競走・中央復帰を含む':routes[s.route]??s.route)+'</p></div></div>'+careerStats({starts:c.starts+(l?.starts??0),wins:c.wins+(l?.wins??0),prize:c.prize+(l?.prize??0)})+abilities(h)+rare(h)+'<section class="card endcard"><div class="row"><h2>生涯成績</h2><span class="muted">中央 G1 '+c.g1+'勝</span></div><small>中央 '+c.starts+'戦 '+c.wins+'勝'+(l?' ／ 移籍後 '+l.starts+'戦 '+l.wins+'勝'+(l.returned?'（中央復帰）':''):'')+'</small><div class="actions two">'+btn('出走記録','history','ghost')+btn('JSON保存','export','ghost')+'</div></section><div class="bottom-action">'+btn('タイトルに戻る','home')+'</div>';
 }
 main.innerHTML=html;footerSet();fitLayout();if(s.type==='race'&&!session.localAuto)animateRace(s);scheduleAuto();
}
const colors=['#d5a84f','#a44d4a','#5b77a0','#b78338','#906c9e','#5197a0','#9b8066','#5e695f'];
function raceScreen(s){
 const ids=s.orders.finish.slice().sort((a,b)=>a-b);
 return '<section class="card racecard"><div class="row racehead"><span class="tag '+(s.race.grade==='G1'?'gold':'')+'">'+esc(s.race.grade==='REGULAR'?'一般':s.race.grade)+'</span>'+(isAuto()?'<span class="tag auto-tag">自動出走</span>':'')+'<span class="muted">'+date(s.result.month)+' · '+esc(s.race.region)+'</span></div><h2>'+esc(s.race.name)+'</h2><div class="racedetails">'+(apt[s.race.surface]??'')+' '+s.race.distance+'m · '+(weather[s.condition?.weather]??'')+' '+(going[s.condition?.going]??'')+' · 8頭立て</div><div class="race-phase">'+['スタート','中盤','直線','ゴール'].map((p,i)=>'<span id="phase'+i+'">'+p+'</span>').join('')+'</div><div class="race-track '+(s.race.surface==='dirt'?'dirt':'')+'" id="track">'+ids.map((id,i)=>'<div class="lane"><label style="background:'+colors[i]+'">'+(id===1?'自馬':i+1)+'</label><div class="line"><div class="runner '+(id===1?'player':'')+'" data-runner="'+id+'" style="--runner-color:'+colors[i]+';--hue:'+(i*43)+'deg"><img src="'+sprite+'" alt=""><span>'+(i+1)+'</span></div></div></div>').join('')+'</div><div class="raceprogress"><i id="racebar"></i></div><div class="race-status"><p id="racecomment" aria-live="polite">まもなく発走　金枠が自馬。</p><span class="race-position" id="raceposition">準備</span></div><div id="settle" class="hide"><div class="row result-row"><div class="rank-result '+(s.result.rank===1?'win':'')+'">'+s.result.rank+'<small>着</small></div><div class="right"><strong>'+cash(s.result.prize)+'円</strong><small>'+s.result.pop+'番人気'+(s.active?' ／ 特殊能力発動':'')+'</small></div></div><div class="finish8">'+s.orders.finish.map((id,i)=>'<span class="'+(id===1?'player':'')+'">'+(i+1)+'着<br>'+(id===1?'自馬':ids.indexOf(id)+1)+'</span>').join('')+'</div>'+btn('次へ','next')+'</div><div id="skiprow">'+btn('結果へスキップ','skiprace','ghost')+'</div></section>';
}
const RACE_DURATION=8000,GOAL=.8;
function putRunner(el,noseFraction){
 const lane=el.parentElement,img=el.querySelector('img');
 const w=lane.clientWidth,iw=Math.min(img.clientWidth,img.clientHeight*256/171);
 const nose=el.clientLeft+img.offsetLeft+(img.clientWidth-iw)/2+iw*(221/256);
 const left=Math.max(0,Math.min(w-el.offsetWidth,w*noseFraction-nose));
 el.style.left=left.toFixed(2)+'px';
}
function finalPosition(rank){return .97-rank*.018}
function racePosition(s,id,elapsed){
 const times=[0,1900,4100,5800],base=[.10,.31,.53,.70],phases=['opening','middle','stretch'];
 const point=i=>i===0?base[0]:base[i]-s.orders[phases[i-1]].indexOf(id)*.017;
 if(elapsed<times[3]){let leg=0;while(leg<2&&elapsed>=times[leg+1])leg++;const f=Math.max(0,(elapsed-times[leg])/(times[leg+1]-times[leg]));return point(leg)+(point(leg+1)-point(leg))*f}
 const rank=s.orders.finish.indexOf(id),cross=6250+rank*210;
 if(elapsed<=cross)return point(3)+(GOAL-point(3))*(elapsed-times[3])/(cross-times[3]);
 return GOAL+(finalPosition(rank)-GOAL)*Math.min(1,(elapsed-cross)/(RACE_DURATION-cross));
}
function animateRace(s){
 raceDone=false;const token=epoch,startAt=performance.now(),times=[0,1900,4100,5800,8000],phases=['opening','middle','stretch'],runners=Array.from(document.querySelectorAll('.runner'));let lastPhase=-1;
 function tick(now){if(token!==epoch||state!==s||!$('track'))return;const elapsed=Math.min(RACE_DURATION,now-startAt);let leg=0;while(leg<3&&elapsed>=times[leg+1])leg++;
 runners.forEach(el=>putRunner(el,racePosition(s,+el.dataset.runner,elapsed)));
 $('racebar').style.width=(elapsed/RACE_DURATION*100)+'%';$('track').classList.toggle('starting',elapsed<150);
 if(leg!==lastPhase){lastPhase=leg;for(let j=0;j<4;j++)$('phase'+j).classList.toggle('on',j<=leg);const rank=leg===0?s.orders.opening.indexOf(1)+1:s.orders[phases[leg-1]].indexOf(1)+1;$('racecomment').textContent=['一斉にスタート！','中盤・各馬が位置をうかがう','勝負どころ、ペースが上がる！','最後の直線、ゴールへ！'][leg];$('raceposition').textContent=leg===0?'発走':rank+'番手';tone(430+leg*65)}
 if(elapsed<RACE_DURATION)raceFrame=requestAnimationFrame(tick);else finishRace(s)
 }
 raceFrame=requestAnimationFrame(tick);
}
function finishRace(s){
 if(state!==s||raceDone||!$('settle'))return;raceDone=true;cancelAnimationFrame(raceFrame);$('track').classList.add('ended');$('track').classList.remove('starting');
 $('racebar').style.width='100%';$('racecomment').textContent=s.result.rank===1?'ゴール！　見事な勝利！':'ゴール！　おつかれさま。';$('raceposition').textContent=s.result.rank+'着';for(let j=0;j<4;j++)$('phase'+j).classList.add('on');$('settle').classList.remove('hide');$('skiprow').classList.add('hide');main.classList.add('race-finished');tone(s.result.rank===1?850:600,.25);fitLayout();
 const position=()=>{if(state!==s||!raceDone)return;document.querySelectorAll('.runner').forEach(el=>putRunner(el,finalPosition(s.orders.finish.indexOf(+el.dataset.runner))))};position();requestAnimationFrame(position);scheduleAuto();
}
function slot(){
 if(busy||!['farm','month'].includes(state?.type)||!$('slots'))return;busy=true;clearTimeout(scheduleId);const old=state,training=old.type==='month',gains=training?Object.fromEntries(K.map(k=>[k,Math.max(0,Math.floor(old.horse.stats[k])-Math.floor(old.beforeHorse.stats[k]))])):old.slot,token=epoch,el=$('slots'),cells=Array.from(el.querySelectorAll('.reel')),spin=$('spin'),message=$('slotmessage');spin.disabled=true;spin.textContent=training?'調教中…':'育成中…';el.classList.add('rolling');message.textContent=training?'厩舎で調教中…':'成長を確認中…';let stopped=0;const startAt=performance.now(),interval=setInterval(()=>{if(token!==epoch||state!==old){clearInterval(interval);return}const elapsed=performance.now()-startAt;cells.forEach((cell,i)=>{if(i>=stopped)cell.querySelector('b').textContent='+'+Math.floor((elapsed/70+i*2)%(Math.max(3,gains[K[i]]+1,training?3:session.balance==='farm-r3'?5:3)))});},75);
 function stop(i){if(token!==epoch||state!==old){clearInterval(interval);return}stopped=i+1;const cell=cells[i],value=gains[K[i]];cell.querySelector('b').textContent='+'+value;cell.classList.add('stopped');if(training?value>=5:value>=(session.balance==='farm-r3'?3:2))cell.classList.add('big');tone(480+i*80,.14);if(i===4){clearInterval(interval);el.classList.remove('rolling');const total=K.reduce((n,k)=>n+gains[k],0);message.textContent='能力合計 ＋'+total+'　'+(training?'調教完了！':'成長！');message.classList.add('winflash');if(old.event)toast(old.event==='mutation'?'突然変異が発生！':'特殊能力を獲得！');setTimeout(()=>{if(token!==epoch||state!==old)return;lastSlot={...gains};busy=false;safe(()=>{if(training){session.slotShownStep=session.steps.length;save();render()}else next()})},950)}}
 cells.forEach((_,i)=>setTimeout(()=>stop(i),650+i*220));
}
function safe(fn){try{fn()}catch(e){auto=false;if(session)session.autoPaused=true;clearTimeout(scheduleId);busy=false;console.error(e);toast('処理を停止しました。保存データは保持します。');footerSet()}}
function act(e){const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;const a=b.dataset.action;safe(()=>{
 if(a==='close'){closeDialog();return}if(a==='records'){records();return}if(a==='home'){if(state&&!session.completed)save();displayHome();return}
 if(a==='reroll'){$('name').value=randomName($('name').value);return}
 if(a==='new'){const old=read(storeKey,null);if(old&&!old.completed&&!confirm('途中の保存データを新しい競走馬で置き換えますか？'))return;start(crypto.getRandomValues(new Uint32Array(1))[0],$('name').value.trim()||randomName(),[],{},true);return}
 if(a==='resume'){const s=read(storeKey,null);if(!s||s.version!==version||!Array.isArray(s.steps))throw Error('SAVE_VERSION');start(s.seed,s.name,s.steps,s);return}
 if(a==='page'){const p=+b.dataset.page;if(dialogView?.kind==='records')records(p);else if(dialogView?.kind==='races')races(p);else if(dialogView?.kind==='history')history(p);return}
 if(a==='export'){const blob=new Blob([JSON.stringify({...state,name:session.name,version},null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),link=document.createElement('a');link.href=u;link.download='HORSE_CAREER.json';link.click();setTimeout(()=>URL.revokeObjectURL(u),5000);return}
 if(a==='history'){history();return}
 if(a==='toggle-auto'){session.autoPaused=!session.autoPaused;save();if(busy||state.type==='race'){const mode=document.querySelector('.mode-indicator');if(mode){mode.textContent=modeName();mode.classList.toggle('live',isAuto())}footerSet();scheduleAuto()}else render();return}
 if(busy)return;
 if(a==='story-next'){if(session.introCut===0){session.introCut=1;save();tone(595,.2);render()}else next();return}
 if(a==='mode-stable'||a==='mode-manual'||a==='mode-auto'){session.mode=a==='mode-stable'?'stable':a==='mode-auto'?'auto':'manual';session.autoPaused=false;auto=false;save();if(state.type==='entry')next();else render();return}
 if(a==='local-continue'){if(state.type==='local-progress')next();else advanceLegacyLocal();return}
 if(a==='slot'){slot();return}
 if(a==='skiprace'){finishRace(state);return}
 if(a==='transfer-go'){session.localAuto=true;auto=false;save();next();return}
 if(a==='race-list'){races();return}if(a==='train-list'){training();return}
 if(a==='next'){if(state.type==='month'&&state.action==='train'&&state.beforeHorse&&session.slotShownStep!==session.steps.length)return;next();return}
 if(a==='stable-race'){next({action:'stable-race'});return}
 if(a==='local-race'||a==='local-rest'||a==='local-train'){next({action:a});if(a==='local-train'&&state.type==='month'&&$('slots'))slot();return}
 if(a==='train-start'){next({action:'train-slot'});if(state.type==='month'&&$('slots'))slot();return}
 if(a==='train'){next({action:'train',stat:b.dataset.stat});if(state.type==='month'&&$('slots'))slot();return}
 if(a==='race'){next({action:'race',id:b.dataset.id});return}
 if(a==='rest'){next({action:'rest'});return}
})}
document.addEventListener('click',act);$('menu').onclick=()=>{clearTimeout(scheduleId);records()};dialog.addEventListener('close',()=>{dialogView=null;scheduleAuto()});document.addEventListener('visibilitychange',scheduleAuto);window.addEventListener('pageshow',scheduleAuto);document.addEventListener('resume',scheduleAuto);
let layoutRequest=0;
function fitLayout(){
 cancelAnimationFrame(layoutRequest);main.style.zoom='';main.classList.remove('fit-compact');
 layoutRequest=requestAnimationFrame(()=>{
  const over=()=>main.scrollHeight>main.clientHeight+2;
  if(!over())return;
  main.classList.add('fit-compact');
  if(!over())return;
  // Very short viewports: scale the game panel, not the header or the browser.
  if(CSS.supports('zoom','0.9')){let z=1;for(let i=0;i<10&&over();i++){z-=.035;main.style.zoom=String(Math.max(.65,z))}}
 });
}
window.addEventListener('resize',fitLayout);window.visualViewport?.addEventListener('resize',fitLayout);
displayHome();
}catch(e){console.error(e);document.getElementById('main').textContent='起動に失敗しました。ページを再読み込みしてください。';}})();

(() => {
'use strict'
const root = new URL('./', document.currentScript.src)
const en = document.documentElement.lang === 'en'
const tr = (zh, english) => en ? english : zh
const $ = s => document.querySelector(s), all = s => Array.from(document.querySelectorAll(s))
// A stationary sky behind the article. Draw only when the viewport changes.
function paintSky(){
 const sky=$('#sky'),w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1)
 if(sky.width===Math.round(w*d)&&sky.height===Math.round(h*d))return
 sky.width=Math.round(w*d);sky.height=Math.round(h*d)
 const c=sky.getContext('2d')
 if(!c)return
 c.scale(d,d)
 let seed=43819
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // Soft pools of light around the margins.
 function cloud(x,y,rx,ry,color,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry)
  const wash=c.createRadialGradient(0,0,0,0,0,1)
  wash.addColorStop(0,color);wash.addColorStop(1,'transparent')
  c.fillStyle=wash;c.fillRect(-1,-1,2,2);c.restore()
 }
 cloud(.07*w,.24*h,.59*w,.65*h,'#304c873d',-.47)
 cloud(.87*w,.78*h,.59*w,.51*h,'#45397542',-.35)
 cloud(.94*w,.15*h,.46*w,.33*h,'#19496938',-.61)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<80;i++){
  const x=rand()*w,y=h*(.75-.67*x/w+.19*Math.sin(4*x/w)+.23*(rand()-.5))
  cloud(x,y,40+rand()*200,6+rand()*46,i%2?'#25346509':'#26549208',-.65)
 }
 const palette=['#b2d8ff','#84bbff','#e7eeff','#bda6f1','#d8ffe9']
 const count=Math.max(460,Math.round(w*h/970))
 for(let i=0;i<count;i++){
  const x=rand()*w,y=rand()*h,mag=rand()**4,r=.23+mag*.77
  c.globalAlpha=(.21+mag*.61)*(.5+Math.abs(x/w-.5))
  c.fillStyle=palette[i%palette.length]
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
  if(mag>.94){
   cloud(x,y,8,8,'#679df364')
   cloud(x,y,6,.65,'#b5d4ffac')
   cloud(x,y,.65,6,'#b5d4ffac')
  }
 }
}
paintSky()
let skyTimer
window.addEventListener('resize',()=>{clearTimeout(skyTimer);skyTimer=setTimeout(paintSky,150)})

const {data, times, pics, cubes, catalog, balance, prompts, captures, series} = window.gameplayData
const asset = path => new URL(path, root).href
const src = id => asset('media/clip-' + id + '.mp4')
const switcher = $('#language')
if (location.protocol === 'file:') switcher.href += 'index.html'
function updateLanguageLink() {
 const section = all('main > section').findLast(node => node.getBoundingClientRect().top < 150)
 const detail = all('#detail,#deck,#examples,#rewards,#balancing,#balance,#ppo').findLast(node => {
   const box = node.getBoundingClientRect()
   return box.top < 150 && box.bottom > 0
 })
 const id = detail?.id || (section?.id === 'hero' ? '' : section?.id)
 switcher.hash = id ? '#' + id : ''
}
switcher.addEventListener('click',updateLanguageLink)
const sources={}, mono=s=>'<span class="mono">'+s+'</span>'
function setActive(list,i){list.forEach((b,j)=>{b.classList.toggle('on',i==j);b.setAttribute('aria-pressed',i==j)})}
function tabs(id,fn){let a=all('#'+id+' button');a.forEach((b,i)=>b.onclick=()=>{setActive(a,i);fn(i)})}
const wall=$('#wall'),ctx=wall.getContext('2d'), film=$('#montage'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let moving=!reduced, inHero=true
film.src=src('wall');film.muted=true
function paint(){
 if(film.readyState<2)return
 const w=wall.clientWidth,h=wall.clientHeight,d=Math.min(1.5,devicePixelRatio)
 if(wall.width!=Math.round(w*d)||wall.height!=Math.round(h*d)){wall.width=Math.round(w*d);wall.height=Math.round(h*d)}
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,wall.width,wall.height);ctx.setTransform(d,0,0,d,w*d/2,h*d/2);ctx.rotate(-.145)
 const cw=Math.min(345,Math.max(150,w/4.55)),ch=cw*.60, gap=cw*.025
 for(let r=-6;r<=6;r++) for(let c=-6;c<=6;c++){
 let j=((r+6)*5+(c+8)*4+Math.floor((r+6)/3)*3)%15,x=(c-.5+(r%2)*.31)*cw,y=(r-.5)*ch
 if(Math.abs(x)>w*.6+cw||Math.abs(y)>h*.65+ch)continue
 ctx.drawImage(film,j%5*320,Math.floor(j/5)*192,320,192,x,y,cw-gap,ch-gap)
 }}
function heroMotion(){if(moving&&inHero)film.play().catch(()=>{});else film.pause()
 $('#motion').textContent=moving?tr("Ⅱ  暂停背景","Ⅱ  Pause background"):tr("▶  播放背景","▶  Play background");$('#motion').setAttribute('aria-label',$('#motion').textContent)}
film.onloadeddata=paint;window.addEventListener('resize',paint);setInterval(()=>{if(inHero&&moving)paint()},100)
$('#motion').onclick=()=>{moving=!moving;heroMotion()}
new IntersectionObserver(([e])=>{inHero=e.isIntersecting;heroMotion()}).observe($('#hero'))
heroMotion()
const names=['Flappy','Temple Run','Dino','Tetris','Pac-Man','Cubefield']
const seeds=[20014,1008,930024,42011,932001,3822]
const scores=[['4','10',tr("根","pipes")],['3,014','15,651',tr("分","pts")],['230','538',tr("分","pts")],['20','43',tr("行","lines")],['1,780','4,180',tr("分","pts")],['69,469','150,028',tr("分","pts")]]
const jumps=[46,33,25,3,14,3]
const vid=$('#focus')
const verbs={Up:tr("向上","Up"),Down:tr("向下","Down"),Left:tr("向左","Left"),Right:tr("向右","Right"),Space:tr("按空格键","Press Space"),wait:tr("主动等待","No key press")}
const marks={Up:'↑',Down:'↓',Left:'←',Right:'→',Space:'␣',wait:'Ⅱ'}
const meaning=[{Space:tr("扇翅","Flap")},{Up:tr("跳跃","Jump"),Right:tr("向右转","Turn right"),Left:tr("向左转","Turn left"),Down:tr("滑行","Slide")},{Up:tr("起跳","Jump"),Down:tr("下蹲","Duck")},{Up:tr("旋转","Rotate"),Space:tr("快速落下","Hard drop"),Left:tr("左移","Move left"),Right:tr("右移","Move right")},{},{Left:tr("向左避让","Steer left"),Right:tr("向右避让","Steer right")}]


const guides=[
 tr("按空格扇翅，控制高度穿过水管间隙。","Tap Space to flap through gaps in the pipes."),
 tr("左右转弯或变道，上跳跨障碍，下滑过低门。","Turn with Left or Right. Jump with Up and slide with Down."),
 tr("上键跳过仙人掌，下键俯身躲开飞鸟。","Jump over cacti with Up. Duck under birds with Down."),
 tr("左右移动，上键旋转，空格落底，填满整行消除。","Move sideways, rotate with Up, and drop with Space to clear rows."),
 tr("方向键控制转向，沿迷宫吃豆并避开幽灵。","Use the arrow keys to eat dots and avoid ghosts."),
 tr("飞船自动前进，左右转向避开方块。","Steer left or right to dodge cubes as the ship flies forward.")
]
const pending=Object.entries(catalog).filter(([id,n])=>!names.includes(n))
const keyOf=s=>s.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g,'')
let fullList=false
$('#available').innerHTML=names.map(n=>'<button>'+n+'</button>').join('')
all('#available button').forEach((b,i)=>b.onclick=()=>{
 selectSlow();loadFilm(i,reelVariant);$('#detail').scrollIntoView({block:'start'})
})
function directory(){
 const query=keyOf($('#findGame').value)
 const items=pending.filter(([id,n])=>keyOf(n).includes(query)||keyOf(id).includes(query))
 const limit=fullList||query?items.length:8
 $('#gameCount').textContent=Object.keys(catalog).length+tr(" 个条目 · "," entries · ")+names.length+tr(" 款可播放"," with replays")
 all('#available button').forEach((b,i)=>b.hidden=!keyOf(names[i]).includes(query))
 $('#pending').innerHTML=items.slice(0,limit).map(([id,n])=>"<button disabled title=\""+tr("回放待上传","Replay pending")+"\">"+n+'</button>').join('')
 $('#pendingLabel').textContent=items.length?tr("回放待上传　·　","Replays pending · ")+items.length:$('#available button:not([hidden])')?'':tr("未找到对应游戏","No matching games")
 $('#expandList').hidden=!!query||items.length<=8
 $('#expandList').textContent=fullList?tr("收起 ↑","Show less ↑"):tr("查看全部 ","Show all ")+items.length+tr(" 项 ↓"," ↓")
 $('#expandList').setAttribute('aria-expanded',fullList)
}
$('#findGame').oninput=directory
$('#expandList').onclick=()=>{fullList=!fullList;directory()}
directory()
$('#frameBefore').src=asset(pics[0][0]);$('#frameAfter').src=asset(pics[0][1])
let reelVariant=1,reelPaused=reduced,visibleReels=false
$('#reels').innerHTML=names.map((n,i)=>"<button class=\"reel\" aria-label=\""+tr("查看","Inspect the current")+" "+n+" "+tr("当前决策\"><span class=\"reelScreen\"><video muted loop playsinline preload=\"none\"></video><span class=\"inspect\">逐步查看","decision\"><span class=\"reelScreen\"><video muted loop playsinline preload=\"none\"></video><span class=\"inspect\">Inspect step")+" ↘</span></span><span class=\"reelMeta\"><b>"+n+'</b><span class="liveKey"></span></span><span class="guide">'+guides[i]+'</span><span class="tally" aria-hidden="true"></span></button>').join('')
const reels=all('.reel').map((el,i)=>{
 const v=el.querySelector('video')
 v.muted=true
 const item={el,v,tally:el.querySelector('.tally'),label:el.querySelector('.liveKey')}
 el.onclick=()=>{
   refreshReel(item)
   const t=item.records[Math.max(item.pos,0)][0]
   selectSlow()
   loadFilm(i,reelVariant,t)
   $('#detail').scrollIntoView({block:'start'})
 }
 return item
})
function refreshReel(item){
 const {v,records,tally,label}=item
 if(!records)return
 const t=v.currentTime*1000,n=records.findLastIndex(r=>r[0]+r[4]<=t)
 if(n===item.pos)return
 item.pos=n
 const key=n<0?'…':records[n][2]
 label.textContent=key
 label.dataset.kind=n<0?'pending':key==='wait'?'skip':'key'
 for(let i=0;i<tally.children.length;i++){
  const bar=tally.children[i]
  if(i<=n)bar.className=records[i][2]==='wait'?'skip':'key'
  else bar.className=''
 }
}
function syncReels(){
 const show=visibleReels&&!document.hidden
 const play=show&&!reelPaused
 $('#reelPlay').textContent=reelPaused?tr("播放全部","Play all"):tr("暂停全部","Pause all")
 $('#reelPlay').setAttribute('aria-pressed',!reelPaused)
 for(const [i,item] of reels.entries()){
  const {v}=item,id=i+(reelVariant?0:18)
  if(show&&item.id!==id){
   item.id=id;item.records=times[id];item.pos=null
   item.tally.innerHTML='<i></i>'.repeat(item.records.length)
   v.src=sources[id]??(sources[id]=src(id))
   v.preload='auto'
   v.onloadeddata=()=>refreshReel(item)
   refreshReel(item)
  }
  if(play){
   v.play().catch(e=>{if(e.name==='NotAllowedError'&&!reelPaused){reelPaused=true;syncReels()}})
  }else v.pause()
 }
}
setInterval(()=>{if(visibleReels&&!reelPaused&&!document.hidden)reels.forEach(refreshReel)},60)
new IntersectionObserver(([e])=>{visibleReels=e.isIntersecting;syncReels()}).observe($('#reels'))
document.addEventListener('visibilitychange',syncReels)
$('#reelPlay').onclick=()=>{reelPaused=!reelPaused;syncReels()}
tabs('reelModel',i=>{reelVariant=i;syncReels()})
setActive(all('#reelModel button'),1)
function selectSlow(){rate=0;setActive(all('#rates button'),0)}
function trace(span,call,b,end){
 const shot=captures[game+(variant?0:18)][step]
 const show=shot&&shot[0]>=b&&shot[1]<=span
 $('#snapRow').hidden=!show
 $('#snapRange').textContent=show?shot[0].toFixed(2)+' – '+ms(shot[1]):''
 $('.traceBreakdown').hidden=!end
 if(!end)return
 const parts=[[tr("模型调用","Model call"),call,'#3766c1'],[tr("返回至提交完成","Response to submission"),b-call,'#2ab999']]
 const bars=[[0,call,'#3766c1'],[call,b,'#2ab999']]
 if(show){
   parts.push([tr("浏览器取图","Browser capture"),shot[1]-shot[0],'#a376ea'],[tr("其他处理","Other work"),span-b-shot[1]+shot[0],'#9aa9bd'])
   bars.push([shot[0],shot[1],'#a376ea'])
 }else parts.push([tr("提交后至下一步","Submission to next step"),span-b,'#9aa9bd'])
 $('#traceTitle').textContent=names[game]+'　#'+seq[step][3]+' → #'+seq[step+1][3]
 $('#traceTotal').textContent=tr("两次推理起点间隔　","Time between requests · ")+ms(span)
 $('#traceLine').innerHTML=bars.map(([x,y,c])=>'<i style="background:'+c+';left:'+x/span*100+'%;width:'+(y-x)/span*100+'%"></i>').join('')
 $('#traceKey').innerHTML=parts.map(([s,n,c])=>'<span style="--chip:'+c+'">'+s+' <b>'+ms(n)+'</b></span>').join('')
}


let resumeNarration=false,game=0,variant=1,seq=[],step=0,rate=0,running=false,elapsed=0,started=0,frame,blockStart=0,phaseId='',revision=0
const ms=n=>n.toFixed(2)+' ms', sec=t=>(t/1000).toFixed(2)+' s'
const atTime=t=>Math.max(0,seq.findLastIndex(a=>a[0]<=t))
const cap=t=>Math.min(vid.duration||18,Math.max(0,t/1000))
const controls=()=>{ $('#play').innerHTML=running?tr("Ⅱ　暂停","Ⅱ Pause"):rate===0?tr("▶　慢放讲解","▶ Walkthrough"):tr("▶　播放","▶ Play");$('#play').setAttribute('aria-pressed',running) }
function stop(){
 resumeNarration=running&&!rate
 running=false;cancelAnimationFrame(frame);vid.pause();controls()
}
let comparisonTime
function slide(n){
 comparisonTime=undefined
 step=Math.max(0,Math.min(seq.length-1,n))
 let [t,call,key,id,a,b]=seq[step],end=seq[step+1]?.[0],span=end?+(end-t).toFixed(2):b
 trace(span,call,b,end)
 $('#step').textContent=tr("决策 #","Step #")+id
 $('#lap').textContent=end?tr("周期 ","Cycle ")+ms(span):tr("片段尾部","Clip end")
 $('#shot').textContent='OBS. '+String(id).padStart(3,'0')
 $('#seek').value=step;$('#elapsed').textContent=sec(t)
 $('#begin').textContent='0.00 ms'
 $('#respond').textContent='+'+ms(call)
 $('#send').textContent= a.toFixed(2)+' – '+ms(b)
 $('#next').textContent=end?'+'+ms(span):tr("无后续记录","No next step")
 $('#back').disabled=!step;$('#forward').disabled=step===seq.length-1
 $('#jumpKey').disabled=!seq.some((x,j)=>j>step&&x[2]!='wait')
 let left=Math.min(Math.max(0,step-4),seq.length-9)
 $('#tape').innerHTML=seq.slice(left,left+9).map((row,i)=>'<button class="'+(row[2]=='wait'?'skip':'key')+(step==i+left?' here':'')+'" data-index="'+(i+left)+"\" aria-label=\""+tr("第","Step")+" "+row[3]+tr(" 步 "," · ")+row[2]+'"><span>#'+row[3]+'</span><b>'+row[2]+'</b></button>').join('')
 let from=Math.max(0,Math.min(4,step-left-2))
 all('#tape button').forEach((el,j)=>{el.classList.toggle('hideSmall',j<from||j>=from+5);el.onclick=()=>freeze(+el.dataset.index)})
 phaseId=''
}
function phase(dt){
 const [t,call,key,id,a,b]=seq[step],span=(seq[step+1]?.[0]??t+b)-t
 $('#ticker').textContent='+'+ms(Math.max(0,dt))
 let pending=dt<call,waiting=key=='wait',submitted=dt>=a
 let typ=pending?'pending':waiting?'wait':'key'
 let point=pending?0:submitted?2:1
 const capture=captures[game+(variant?0:18)][step]
 if(!$('#snapRow').hidden&&dt>=capture[0])point=3
 let tag=typ+point+(dt>=b?'done':'')
 if(tag!==phaseId){
  phaseId=tag
  $('#answer').className='answer '+typ
  $('#glyph').textContent=pending?'···':key==='Space'?'↑':marks[key]||'↗'
  $('#decision').textContent=pending?tr("正在计算","Processing"):waiting?tr("主动等待","No key press"):meaning[game][key]||verbs[key]||key
  $('#decisionNote').textContent=pending?tr("尚未收到模型回答","Awaiting response"):(dt>=b?tr("已提交","Submitted"):submitted?tr("提交中","Submitting"):tr("已返回","Received"))+'　'+key
  $('#description').textContent=point===3?(dt<capture[1]?tr("客户端正在获取下一张画面。游戏仍按原生时钟运行。","The client is capturing the next frame. The game clock is still running."):tr("截图已返回，客户端准备下一步推理请求。","The screenshot is ready. The client is preparing the next request.")):pending?tr("游戏仍在运行。模型还没有给出这一步的指令。","The game keeps moving while the model computes an action."):waiting?tr("模型已经回答 wait。这一步不发起新按键，之前的动作仍可能影响游戏。","The model chose wait. No new key is pressed. Earlier inputs can still affect the game."):submitted?tr("客户端已开始提交 ","The client has started submitting ")+key+tr("。游戏何时处理这次输入，要看它自己的调度队列。",". The game processes this input on its own schedule."):tr("已经收到 ","The client received ")+key+tr("，客户端还没有开始提交。"," and has yet to submit it.")
  all('.stages>div').forEach((e,i)=>{e.classList.toggle('seen',i<=point);e.classList.toggle('current',i===point)})
 }
 $('.phase span').style.width=Math.min(100,100*dt/span)+'%'
 $('.phase i').style.left=(100*call/span)+'%'
}
function still(n,begin=false){
 slide(n);let [t,call,k,id,a,b]=seq[step]
 resumeNarration=false;elapsed=begin?0:3200
 if(vid.readyState>0)vid.currentTime=cap(t+Math.min(38,call*.6))
 phase(begin?0:b)
}
function freeze(n){stop();still(n)}
function loadFilm(g,m,relative){
 stop();const run=++revision;game=g;variant=m
 let id=g+(m?0:18)
 seq=times[id]
 $('#chosenModel').textContent=m?'PPO':'SFT'
 $('#modelNote').textContent=m?tr("强化学习后 · ","After RL · ")+names[g]:tr("监督微调后 · ","After SFT · ")+names[g]
 $('#gameGuide').textContent=names[g]+'　·　'+guides[g]
 $('#seedtag').textContent=names[g]+'　·　Seed '+seeds[g]
 $('#outcome').textContent=tr("整局 ","Episode · ")+scores[g][m]+' '+scores[g][2]
 setActive(all('#model button'),m);setActive(all('#pickGame button'),game)
 $('#seek').max=seq.length-1;$('#length').textContent=sec(seq.at(-1)[0])
 vid.onloadeddata=null;vid.onloadedmetadata=()=>{if(run===revision&&!running)vid.currentTime=cap(seq[step][0]+35)}
 vid.src=sources[id]??(sources[id]=src(id))
 vid.onerror=()=>{$('#description').textContent=tr("视频无法解码，请使用支持 H.264 的浏览器。","This browser could not decode the video. Use a browser with H.264 support.")}
 let position=relative==null?jumps[g]:atTime(relative)
 if(relative==null&&m===0)position=Math.max(0,seq.findLastIndex(r=>r[0]<=times[g][jumps[g]][0]))
 still(position)
 comparisonTime=relative
}
function narrate(now){
 if(!running)return
 elapsed=now-started
 if(elapsed>=4000){
  if(step===seq.length-1){freeze(step);return}
  still(step+1,true);started=now
 }
 const [t,call,k,id,a,b]=seq[step],end=seq[step+1]?.[0]??t+b
 const dt=elapsed<1400?elapsed/1400*call:elapsed<2350?call+(a-call)*(elapsed-1400)/950:a+(end-t-a)*(elapsed-2350)/1650
 phase(dt);frame=requestAnimationFrame(narrate)
}
function normal(){
 if(!running)return
 let t=vid.currentTime*1000,n=atTime(t)
 if(n!==step)slide(n)
 phase(t-seq[step][0]);$('#elapsed').textContent=sec(t)
 if(vid.ended){stop();return}
 frame=requestAnimationFrame(normal)
}
function start(resume=false){
 if(vid.readyState===0){vid.onloadeddata=()=>{vid.onloadeddata=null;start(resume)};return}
 if(step>=seq.length-1&&!resume)still(0)
 running=true;controls()
 if(!rate){
  if(!resume||elapsed>=4000)elapsed=0
  started=performance.now()-elapsed;narrate(performance.now())
 }else{
  if(!resume&&vid.readyState)vid.currentTime=cap(seq[step][0])
  vid.playbackRate=rate===1?.25:1
  const v=revision
  vid.play().catch(()=>{if(v===revision&&running&&rate){stop();$('#description').textContent=tr("请再次点击播放。","Press play again to resume.")}})
  normal()
 }
}
$('#pickGame').innerHTML=names.map((n,i)=>'<button><span>0'+(i+1)+'</span>'+n+'</button>').join('')
tabs('pickGame',g=>loadFilm(g,variant))
tabs('model',m=>{if(m!==variant)loadFilm(game,m,comparisonTime??seq[step][0])})
tabs('rates',i=>{let keep=running;freeze(step);rate=i;controls();if(keep||i)start()})
$('#play').onclick=()=>{if(running)stop();else start(rate?vid.currentTime>0&&!vid.ended:resumeNarration)}
$('#back').onclick=()=>freeze(step-1)
$('#forward').onclick=()=>freeze(step+1)
$('#jumpKey').onclick=()=>freeze(seq.findIndex((x,j)=>j>step&&x[2]!='wait'))
$('#seek').oninput=e=>freeze(+e.target.value)

loadFilm(0,1)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&running)stop()}).observe($('#deck'))
const events=[{name:'Dino',id:'930001',ms:[0,100,202],fire:121,key:'Up',call:'75.34',desc:[tr("恐龙还在地面，模型选择起跳。","The dinosaur is on the ground. The model chooses to jump."),tr("第二张画面仍在地面，早于跳键派发。","The second image precedes dispatch. The dinosaur is still grounded."),tr("第三张画面里，恐龙已经离地。","The jump is visible in the third image.")]},{name:'Flappy',id:'20003',ms:[0,187,363],fire:135,key:'Space',call:'73.95',desc:[tr("小鸟正在下落，模型选择扇翅。","The bird is falling. The model chooses to flap."),tr("小鸟已经抬头，距离派发约 52 毫秒。","The bird tilts up about 52 ms after dispatch."),tr("小鸟的位置已经升高。","The bird has gained altitude.")]}]
$('#lanes').innerHTML=events.map((g,i)=>'<div class="lane"><div class="preview"><img alt="'+g.name+" "+tr("实录","replay")+"\"><div><b>"+g.name+'</b><span class="mono"></span></div></div><div><h3>'+g.key+tr("　·　客户端调用 "," · Client call ")+g.call+' ms</h3><div class="axis">'+[...g.ms,g.fire].map((m,k)=>'<div class="tick '+['start','',i?'end':'','fire'][k]+'" data-m="'+m+'" style="left:'+m/3.9+'%"><b>'+(k==3?tr("派发","Dispatch"):'F'+k)+' '+(i&&m?'≈':'')+m+'</b></div>').join('')+'<div class="cursor"></div></div><p></p></div></div>').join('')
function clock(t){
 $('#time').textContent=t+' ms';$('#timer').value=t
 all('.lane').forEach((el,i)=>{
 let g=events[i],k=g.ms.findLastIndex(m=>t>=m)
 if(el.dataset.frame!=k){el.querySelector('img').src=asset(pics[i][k]);el.dataset.frame=k}
 el.querySelector('span').textContent='F'+k+'  ·  '+(i&&k?'≈':'')+g.ms[k]+' ms'
 el.querySelector('p').textContent=g.desc[k]+(t>=g.fire?tr("　已派发"," · Dispatched"):tr("　尚未派发"," · Awaiting dispatch"))
 el.querySelector('.cursor').style.left=t/3.9+'%'
 el.querySelectorAll('.tick').forEach(a=>a.classList.toggle('future',+a.dataset.m>t))
 })
}
let anim
function stopClock(){clearInterval(anim);anim=null;$('#clockPlay').textContent=tr("慢放","Replay")}
$('#clockPlay').onclick=()=>{setActive(all('#snap button'),-1);if(anim){stopClock();return}setActive(all("#snap button"),-1);let t=0;$('#clockPlay').textContent=tr("暂停","Pause");clock(0);anim=setInterval(()=>{clock(++t);if(t>=390)stopClock()},14)}
$('#timer').oninput=e=>{stopClock();clock(+e.target.value);setActive(all('#snap button'),-1)}
tabs('snap',i=>{stopClock();clock([0,190,365][i])});clock(190);setActive(all('#snap button'),1)
const colors=['#7552d8','#3766c1','#db5322','#027b69','#77869d']
function meter(name,arr,max){
return '<div class="meter"><div class="caption">'+name+'</div><div class="rail">'+arr.filter(x=>x[1]).map(([title,n,c])=>'<span class="seg" style="background:'+colors[c]+';width:'+n/max*100+'%">'+(n/max>.15?Math.round(n):'')+'</span>').join('')+'</div><div class="swatches">'+arr.map(([title,n,c])=>'<span><i style="background:'+colors[c]+'"></i>'+title+' '+n+' ms</span>').join('')+'</div></div>'
}
function parallel(){
 const t=+$('#wallms').value
 $('#reqms').textContent=t+' ms'
 const ready=Math.max(t,80)
 const lane=(title,n,wait,kind)=>'<div class="syncLane"><div class="caption '+kind+'">'+title+'</div><div class="rail"><div class="syncWork '+kind+'" style="width:'+n/3+'%">'+n+'</div><div class="syncWait" style="width:'+(ready-n)/3+'%"></div><i style="left:'+ready/3+'%"></i></div><div class="syncNote">'+(ready>n?wait+' '+(ready-n)+' ms':tr("完成后即可提交","Submit on completion"))+'</div></div>'
 $('#parallel').innerHTML=lane(tr("推理请求 · 实际耗时","Inference request · Wall time"),t,tr("动作暂存","Action held for"),'wallTime')+lane(tr("模拟器 · 推进 80 ms 游戏时间","Simulator · Advance 80 ms of game time"),80,tr("游戏时钟暂停","Clock paused for"),'gameTime')+"<div class=\"syncLegend\"><span>"+tr("斜纹表示等待</span><b>绿色竖线　提交新动作　","Hatching marks waiting time</span><b>Green line · Submit at ")+"+"+ready+' ms</b></div>'
 $('#explain').innerHTML=(t>80?tr("模拟器先完成预算，游戏时钟暂停","The simulator finishes first. Its clock pauses for")+" <b class=\"wallTime\">"+(t-80)+" ms</b>"+tr("，直到动作返回。"," until the action arrives. "):t<80?tr("动作先返回，模拟器继续推进剩余的","The action arrives first. The simulator advances the remaining")+" <b class=\"gameTime\">"+(80-t)+" ms</b>"+tr("，随后提交动作。"," before submission. "):tr("推理与模拟推进同时完成，动作立即提交。","Both finish together. The client submits immediately. "))+tr("游戏内的决策耗时始终为 <b class=\"gameTime\">80 ms</b>。本例假定两路同时开始，推进预算也花费 80 ms 实际时间。","The game always advances <b class=\"gameTime\">80 ms</b> during this decision. Here both processes start together and the simulated advance takes 80 ms of wall time.")
}
$('#wallms').oninput=parallel;parallel()
let preset=0
const configs=[['Flappy',80,45,55,0,0,tr("前一张图的回传和后一张图的采样前等待分属两次截图。","The return time belongs to the current capture. The delay before sampling belongs to the next.")],['Dino',80,10,0,97,0,tr("按需起跳的非空计划需满足 97 ms 的提交下限。提交后立即取图，尚未派发的跳键要等后续推进。","A jump must wait at least 97 ms before submission. The next capture is immediate. Dispatch must wait for another game update.")],['Tetris',90,20,0,0,150,tr("本轮最短周期是 150 ms。只补足差额，已有的截图和决策开销不会再计算一次。","The minimum cycle is 150 ms. Only the remaining time is added, so capture and inference count once.")],['Pac-Man',150,35,35,0,200,tr("一次截图的 70 ms 平分在取样前后，下一次取样前的 35 ms 也会影响动作反馈。","Each 70 ms capture splits evenly around sampling. The 35 ms before the next sample can affect which inputs appear.")]]
function budget(){
 let [name,center,c,b,min,m,desc]=configs[preset],p=+$('#pms').value
 let l=Math.max(0,min-c-p),r=Math.max(0,m-b-c-p-l),pre=c+p+l,post=r+b
 $('#predms').textContent=p+' ms'
 $('#budgetDraw').innerHTML=meter(tr("当前画面","Current frame")+' → <span class="clockEvent">+'+pre+tr(" ms 提交动作"," ms submit")+'</span> → <span class="clockEvent">+'+(pre+post)+tr(" ms 取下一张图"," ms next frame")+'</span>',[[tr("图像回传","Image return"),c,0],[tr("决策预算","Decision budget"),p,1],...(min?[[tr("提交前补齐","Submission delay"),l,2]]:[]),...(m?[[tr("周期余量","Cycle remainder"),r,4]]:[]),[tr("下次取样前","Before sampling"),b,3]],pre+post)
 $('#budgetText').innerHTML="<b>"+tr("提交后，距下一张图还有","Time from submission to the next observation is")+" "+post+tr(' ms。</b>',' ms.</b> ')+desc
}
$('#games').innerHTML=configs.map(x=>'<button>'+x[0]+'</button>').join('')
tabs('games',i=>{preset=i;let p=$('#pms'),c=configs[i][1];p.min=c-15;p.max=c+15;p.value=c;budget()});$('#pms').oninput=budget;$('#games button').click()
let mode=0,target=1
function drawSeed(){
 let y=cubes[target]
 $('#seedinfo').textContent='Seed '+y[0]+'　 · 　20 ± 5 ms　'+y[1].toLocaleString()+'　 /　30 ± 10 ms　'+y[2].toLocaleString()
 all('#seeds button').forEach((b,k)=>b.classList.toggle('marked',target==k))
}
function cube(i){
 mode=i;let n=0,avg=0
 $('#seeds').innerHTML=cubes.map((y,k)=>{
 let v=y[i+1],good=v>=150000;n+=good;avg+=Math.min(v/150000,1)
 return "<button aria-label=\""+tr("种子","Seed")+" "+y[0]+tr(" 得分 "," score ")+v+'" title="Seed '+y[0]+' · '+v+'" class="'+(good?'yes':'')+'">'+y[0]+'</button>'
 }).join('')
 $('#pass').textContent=n+'/50';$('#mean').textContent=tr("均分 ","Mean ")+(avg/50).toFixed(4)
 all('#seeds button').forEach((b,k)=>b.onclick=()=>{target=k;drawSeed()});drawSeed()
}
tabs('cubeModes',cube);cube(0)
const formatScore = new Intl.NumberFormat('en-US',{minimumFractionDigits:4,maximumFractionDigits:4}).format
function overview(){
 const key='<div class="scoreRow key"><b>'+tr('游戏','Game')+'</b><i><small>0</small><small>0.5</small><small>1</small></i><span>SFT</span><span>PPO</span></div>'
 $('#graph').innerHTML=key+data.map(([n,k,s,p])=>'<button class="scoreRow" title="'+tr('查看单步回放','Inspect replay')+'"><b>'+n+'</b><i class="track" style="--sft:'+s*100+'%;--ppo:'+p*100+'%"></i><span>'+formatScore(s)+'</span><span>'+formatScore(p)+'</span><em>↘</em></button>').join('')
 all('button.scoreRow').forEach((row,i)=>row.onclick=()=>{
   selectSlow();loadFilm(names.indexOf(data[i][0]),1)
   $('#detail').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})
 })
 $('#graphHelp').textContent=tr('按各自有效局计算均分。点击游戏名，查看该游戏的单步实录。','Means use each policy’s valid episodes. Select a game to inspect its replay.')
}
// Without JS the full text remains visible. Only complete items are collapsed.
function setPreview(group,expanded){
 const button=group.querySelector('.moreToggle')
 group.toggleAttribute('data-closed',!expanded)
 button.setAttribute('aria-expanded',String(expanded))
 button.querySelector('span').textContent=expanded?'View less':'View more'
}
for(const group of all('.fold')){
 const button=group.querySelector('.moreToggle')
 button.hidden=false
 setPreview(group,false)
 button.addEventListener('click',()=>{
  const opening=group.hasAttribute('data-closed')
  const top=button.getBoundingClientRect().top
  setPreview(group,opening)
  if(!opening){
   const now=button.getBoundingClientRect().top
   if(now<72)window.scrollBy({top:now-Math.min(top,innerHeight-72),behavior:'instant'})
  }else if(group.id==='sys'){
   $('#systemText').scrollTop=0
  }
 })
}
function revealAnchor(){
 const node=document.getElementById(location.hash.slice(1))
 const group=node?.closest('.fold')
 if(!group)return
 setPreview(group,true)
 requestAnimationFrame(()=>node.scrollIntoView({block:'start',behavior:'instant'}))
}
window.addEventListener('hashchange',revealAnchor)
window.addEventListener('beforematch',e=>{
 const group=e.target.closest('.fold')
 if(group)setPreview(group,true)
})
revealAnchor()
// Valid non-initial PPO steps on H20. Policy call P50/P95, observation cycle P50/P95 (ms).
const nativeTimes=[[77.7, 84.5, 180.3, 202.8], [80.1, 87.0, 101.4, 115.7], [103.0, 171.2, 238.8, 274.8], [98.0, 103.0, 231.3, 251.3], [95.8, 158.0, 186.6, 201.4], [88.0, 94.1, 150.4, 162.9]]
function graph(i){
 if(i===0)return overview()
 $('#graph').innerHTML='<div class="latGrid"><div><b>'+tr('游戏','Game')+'</b><b>'+tr('模型调用','Policy call')+'</b><b>'+tr('决策周期','Full cycle')+'</b></div>'+
 data.map(([name],k)=>{
  const [a,b,c,d]=nativeTimes[k].map(n=>n.toFixed(1))
  return '<div class="latRow"><b>'+name+'</b><span>'+a+' / '+b+'</span><span>'+c+' / '+d+'</span></div>'
 }).join('')+'</div>'
 $('#graphHelp').textContent=tr('P50 / P95，单位 ms。NVIDIA H20 上 PPO 有效局的常规步骤，首步另计。模型调用包含服务端等待，决策周期按相邻观测的时间间隔统计。','P50 / P95 in ms on NVIDIA H20, excluding first steps and invalid PPO episodes. Policy calls include server wait. A cycle spans consecutive observations.')
}
tabs('views',graph);graph(0)
window.addEventListener('scroll',()=>{
 $('#read').style.width=100*scrollY/(document.body.scrollHeight-innerHeight)+'%'
 let a=all('nav a'),j=a.findLastIndex(x=>$(x.hash).getBoundingClientRect().top<130)
 a.forEach((x,i)=>x.classList.toggle('active',i==j))
},{passive:true})

$('#stalls').innerHTML=[[92,32],[29,26],[42,20],[55,14]].map(([a,b],i)=>"<div class=\"gline\"><b>"+tr("按键","Input")+" "+(i+1)+'</b><div class="plot"><i style="top:5px;background:var(--blue);width:'+a+'%"></i><i style="top:17px;background:#a5b1c8;width:'+b+'%"></i></div><span class="mono">'+a+' / '+b+' ms</span></div>').join('')
const routes=[
 [[tr("获取画面与状态","Capture frame and state"),tr("Oracle 选择动作","Oracle picks action"),tr("解析并核对输入","Parse and verify"),tr("写入 SFT 样本","Save SFT example")], tr("例如 OvO 的 Oracle 选择向右起跳。采集器将按键计划写为 0-1 Up+Right，核对动作与持续区间，再将当时的画面、Prompt 和标签配对。","In OvO the Oracle jumps to the right. The collector encodes the plan as 0-1 Up+Right, verifies the keys and interval, and pairs the frame and prompt with that label.")],
 [[tr("SGLang 生成动作","SGLang inference"),tr("推进游戏","Advance game"),tr("SlimeCUA 整理轨迹","SlimeCUA trajectories"),tr("PPO 更新","PPO update")], tr("策略根据已保存的画面回答。游戏按预算推进，记录输入回执、进度差和回答概率。更新后的策略进入下一轮采样。","The policy acts on a saved observation. The simulator advances by its budget and records input receipts, changes in progress, and response probabilities. The next rollout uses the updated policy.")],
 [[tr("留出种子","Held-out seeds"),tr("浏览器实跑","Browser rollout"),tr("核对回执","Check receipts"),tr("终局验证","Verify final state")], tr("换回浏览器的原生时钟，按实际耗时运行。验证器读取终局状态，分别记录是否达标、评分是否有效以及结束原因。","The browser runs on its native clock. The verifier checks the terminal state and separately records target completion, score validity, and the reason for termination.")]
]
tabs('routes',i=>{
 $('#flowDetail').dataset.route=i
 $('#flowSteps').innerHTML=routes[i][0].map((s,k)=>'<b>'+s+'</b>').join('<i>→</i>')
 $('#flowText').textContent=routes[i][1]
})
$('#routes button').click()


// Share one native dialog between the atlas and the training observations.
const viewer=document.createElement('dialog')
viewer.className='shotViewer'
viewer.setAttribute('aria-labelledby','shotTitle')
viewer.innerHTML='<div><b id="shotTitle"></b><button type="button" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg></button></div><img alt="">'
document.body.append(viewer)
const closeShot=viewer.querySelector('button')
closeShot.setAttribute('aria-label',tr('关闭大图','Close image'))
closeShot.onclick=()=>viewer.close()
viewer.onclick=e=>{
 if(e.target===viewer || e.target.tagName==='IMG')viewer.close()
}
function zoomable(img){
 const button=document.createElement('button')
 button.type='button'
 button.className='zoomShot'
 button.setAttribute('aria-haspopup','dialog')
 button.title=tr('点击放大','Enlarge screenshot')
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6m0-6-6.5 6.5M4 14v6h6m-6 0 6.5-6.5"/></svg>'
 button.prepend(img)
 button.onclick=()=>{
  if(!img.naturalWidth)return
  viewer.querySelector('img').src=img.src
  $('#shotTitle').textContent=img.alt
  viewer.style.setProperty('--ratio',img.naturalWidth/img.naturalHeight)
  viewer.showModal()
 }
 return button
}
const thumb=$('#inspectorFrame')
$('.mapInspect').prepend(zoomable(thumb))

$('#promptGames').innerHTML=prompts.map(r=>'<button>'+catalog[r.id]+'</button>').join('')
function findSamples(){
 const q=keyOf($('#findPrompt').value)
 const buttons=all('#promptGames button')
 buttons.forEach((b,i)=>b.hidden=![b.textContent,prompts[i].id].some(n=>keyOf(n).includes(q)))
 const visible=buttons.filter(b=>!b.hidden)
 $('#promptCount').textContent=(q?tr("匹配 ","Matches · ")+visible.length+tr(" 款　·　"," of "):'')+tr("共 ","")+buttons.length+tr(" 款游戏"," games")
 $('#sampleHead').hidden=$('.exampleGrid').hidden=$('#sys').hidden=!visible.length
 if(visible.length&&!visible.some(b=>b.classList.contains('on')))visible[0].click()
}
tabs('promptGames',i=>{
 const row=prompts[i]
 $('#sampleHead').textContent=catalog[row.id]
 $('#framePicker').innerHTML=row.images.length>1?row.images.map((_,k)=>"<button>"+tr("图像","Frame")+" "+(k+1)+'</button>').join(''):''
 function display(k){
  const img=new Image()
  img.id='exampleImg';img.alt=catalog[row.id]+tr(" 训练观测 "," training observation ")+(k+1);img.src=asset(row.images[k])
  $('#exampleFrames').replaceChildren(zoomable(img))
  setActive(all('#framePicker button'),k)
 }
 tabs('framePicker',display);display(0)
 $('#question').textContent=row.prompt;$('#question').scrollTop=0
 $('#systemText').textContent=row.system;$('#systemText').scrollTop=0
 const promptBox=$('#sys')
 const promptButton=promptBox.querySelector('.moreToggle')
 function checkPromptSize(){
  const text=$('#systemText')
  promptButton.hidden=text.scrollHeight<=Number.parseFloat(getComputedStyle(text).lineHeight)*3+1
  promptBox.classList.toggle('brief',promptButton.hidden)
 }
 if(!promptBox._observed){
  new ResizeObserver(checkPromptSize).observe($('#systemText'))
  promptBox._observed=true
 }
 checkPromptSize()
 $('#target').textContent=row.action
 const picsLabel=row.images.length>1?row.images.length+tr(" 张图像"," images"):tr("图像","Image")
 $('#order').textContent=row.imageFirst?picsLabel+tr(" → 文本"," → Text"):tr("文本 → ","Text → ")+picsLabel
})
$('#findPrompt').oninput=findSamples
findSamples()
const chartNames=[tr("六款等权","Six-game mean"),...names],average=a=>a.reduce((t,x)=>t+x,0)/a.length
let metric=0, fromZero=false
const chartLength=series[0].length
$('#curves').innerHTML=chartNames.map(n=>'<button>'+n+'</button>').join('')
function plot(){
 const values=series[metric],last=values.length-1
 const smooth=values.map((_,i)=>i<4?null:average(values.slice(i-4,i+1)))
 const width=Math.max(250,$('#rewardPlot').clientWidth),ht=Math.max(255,Math.min(420,Math.round(width*.58)))
 const inc=Math.max(...values)-Math.min(...values)>.55?.2:.1
 const min=fromZero?0:Math.max(0,Math.floor((Math.min(...values)-.019)/inc)*inc)
 const max=Math.ceil((Math.max(...values)+.019)/inc)*inc
 const x=i=>43+i*(width-62)/last,y=v=>ht-37-(v-min)/(max-min)*(ht-70)
 const line=s=>s.map((a,k)=>a==null?'':(k===0||s[k-1]==null?'M':'L')+x(k).toFixed(2)+' '+y(a).toFixed(2)).join(' ')
 let markup='<svg role="img" aria-label="'+chartNames[metric]+" "+tr("训练奖励曲线","reward curve")+"\" viewBox=\"0 0 "+width+' '+ht+"\"><text x=\"0\" y=\"14\">"+tr("单局奖励","Episode reward")+"</text>"
 for(let v=min;v<=max+.001;v+=inc)markup+='<path stroke="#2c415e" d="M43 '+y(v)+'H'+(width-19)+'"/><text x="7" y="'+(y(v)+4)+'">'+v.toFixed(1)+'</text>'
 for(let k of (width<490?[0,Math.round(chartLength/3),Math.round(2*chartLength/3),last]:[0,1,2,3,4,5].map(i=>i*chartLength/6).concat(last)))markup+='<text text-anchor="middle" x="'+x(k)+'" y="'+(ht-13)+'">'+k+'</text>'
 markup+='<path fill="none" stroke="#597baf" stroke-width="1.35" d="'+line(values)+'"/><path fill="none" stroke="#77d9ff" stroke-linejoin="round" stroke-width="3" d="'+line(smooth)+'"/><line id="rule" y1="29" y2="'+y(min)+'" stroke="#b8d1f5" stroke-dasharray="4 4"/><circle id="point" r="5" fill="#77d9ff" stroke="white" stroke-width="2"/></svg>'
 $('#rewardPlot').innerHTML=markup
 $('#metricTitle').textContent=chartNames[metric]
 $('#first5').textContent=average(values.slice(0,5)).toFixed(4)
 $('#last5').textContent=average(values.slice(-5)).toFixed(4)
 $('#endWindow').textContent=tr("第 ","Rounds ")+(last-4)+'–'+last
 $('#roundEnd').textContent=last+tr(" 轮","")
 const range=$('#round')
 range.max=last
 function selectRound(n){
  $('#whichRound').textContent=n
  $('#roundReward').textContent=values[n].toFixed(4)
  $('#rule').setAttribute('x1',x(n));$('#rule').setAttribute('x2',x(n))
  $('#point').setAttribute('cx',x(n));$('#point').setAttribute('cy',y(values[n]))
 }
 range.oninput=e=>selectRound(+e.target.value)
 $('#rewardPlot').onpointermove=$('#rewardPlot').onpointerdown=e=>{
  const k=Math.max(0,Math.min(last,Math.round((e.clientX-$('#rewardPlot').getBoundingClientRect().left-43)*last/(width-62))))
  range.value=k;selectRound(k)
 }
 selectRound(+range.value)
}
tabs('curves',i=>{metric=i;plot()})
$('#axisToggle').onclick=()=>{fromZero=!fromZero;$('#axisToggle').setAttribute('aria-pressed',fromZero);$('#axisToggle').textContent=fromZero?tr("纵轴自动缩放","Auto-scale y-axis"):tr("纵轴从零开始","Start y-axis at zero");plot()}
$('#curves button').click()
new ResizeObserver(plot).observe($('#rewardPlot'))
const gamesByShare=Object.keys(balance.at(-1)).sort((a,b)=>balance.at(-1)[b][2]-balance.at(-1)[a][2])
const extent=Math.ceil(Math.max(...balance.flatMap(row=>Object.values(row).flatMap(r=>r.slice(2))))/5)*5
function drawBalance(){
 const n=+$('#balanceSlider').value,rows=balance[n]
 $('#balanceRound').textContent=tr("12 款游戏　/　第 ","12 games / Round ")+n+tr(" 轮","")
 $('#balanceId').textContent=n+' / 58'
 $('#shares').innerHTML=gamesByShare.map(g=>{
  const [count,w,a,b]=rows[g]
  return '<div class="shareRow" title="'+catalog[g]+' · '+count+tr(" tokens · 权重 "," tokens · weight ")+w+'"><b>'+catalog[g]+'</b><div class="shareRail"><i style="width:'+a/extent*100+'%"></i><i style="width:'+b/extent*100+'%"></i><em style="left:'+100/12/extent*100+'%"></em></div><span>'+a.toFixed(2)+'% → <strong>'+b.toFixed(2)+'%</strong></span></div>'
 }).join('')
 $('#balanceNote').textContent=['mario','doodle_jump'].map(g=>{
 const [count,w,a,b]=rows[g]
 return catalog[g]+tr(" 有 "," contributed ")+count.toLocaleString('en-US')+tr(" 个有效回答词元，权重为 "," valid response tokens. With a weight of ")+w.toFixed(2)+tr("，占比从 ",", its share changed from ")+a.toFixed(2)+tr("% 调至 ","% to ")+b.toFixed(2)+tr('%。','%.')
 }).join(' ')
}
$('#balanceSlider').oninput=drawBalance;drawBalance()


// The outer ring is the task catalog. Stages describe the protocol, not coverage claims.
const gallery = $('#gameOrbit'), network = $('#net'), galaxy = $('.galaxy')
const items = Object.keys(catalog).sort((a,b)=>catalog[a].localeCompare(catalog[b],'en'))
const entry = id=>prompts.find(x=>x.id===id)
const shotFor = id=>asset(entry(id)?.images[0] || window.gameplayData.diagnostic[id])
let chosen=items.indexOf('flappy')
const tiles = items.map((id,k)=>{
 const tile=document.createElement('button')
 const frame=document.createElement('img')
 frame.alt=''
 frame.src=shotFor(id)
 tile.append(frame)
 tile.setAttribute('aria-label',catalog[id])
 tile.title=catalog[id]
 tile.className='orbitTile'
 tile.onclick=()=>pickTile(k)
 tile.onkeydown=e=>{
  if(!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key))return
  e.preventDefault()
  pickTile(k+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
  tiles[chosen].focus({preventScroll:true})
 }
 gallery.append(tile)
 return tile
})
function pickTile(k){
 chosen=(k+tiles.length)%tiles.length
 const id=items[chosen]
 tiles.forEach((tile,i)=>{
  tile.tabIndex=i===chosen?0:-1
  tile.setAttribute('aria-pressed',String(i===chosen))
 })
 all('#net .thread').forEach((w,i)=>w.classList.toggle('bright',i===chosen))
 $('#inspectorFrame').src=shotFor(id)
 $('#inspectorFrame').alt=catalog[id]
 $('#inspectorName').textContent=catalog[id]
 $('#inspectorNumber').textContent=String(chosen+1).padStart(2,'0')+' / '+items.length
 renderGame(id)
}
$('#mapPrev').onclick=()=>pickTile(chosen-1)
$('#mapNext').onclick=()=>pickTile(chosen+1)
const ns='http://www.w3.org/2000/svg'
function paintAtlas(){
 const w=galaxy.clientWidth,h=galaxy.clientHeight
 if(!w||!h)return
 const upright=matchMedia('(max-width:620px)').matches
 network.replaceChildren()
 network.setAttribute('viewBox','0 0 '+w+' '+h)
 const svg=(name,attrs)=>{
  const el=document.createElementNS(ns,name)
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
  network.append(el)
  return el
 }
 const cx=w/2,cy=h/2
 const rx=w*.455, ry=h*(upright?.464:.447)
 const pt=t=>[cx+rx*Math.sin(t),cy-ry*Math.cos(t)]
 const points=[pt(0)],arc=[0]
 for(let i=1;i<=1440;i++){
  const a=points.at(-1),b=pt(i*Math.PI/720)
  points.push(b);arc.push(arc.at(-1)+Math.hypot(b[0]-a[0],b[1]-a[1]))
 }
 const spacing=arc.at(-1)/tiles.length
 galaxy.style.setProperty('--orb',Math.min(56,spacing*.82)+'px')
 const radius=(factor,cls)=>svg('ellipse',{cx,cy,rx:rx*factor,ry:ry*factor,class:cls})
 radius(1,'ring');radius(.9,'innerRing');radius(.955,'innerRing')
 const coords=el=>{
  const r=el.getBoundingClientRect(),g=galaxy.getBoundingClientRect()
  return {x:r.x-g.x+r.width/2,y:r.y-g.y+r.height/2,dx:r.width/2,dy:r.height/2}
 }
 const stages=all('.hub').map(coords),top=coords($('.taskHub'))
 const wire=(d,cls)=>svg('path',{d,class:cls})
 const link=(x,y,X,Y,cls='mainPipe')=>{
  const V=Math.abs(X-x)<2
  wire('M'+x+' '+y+'L'+X+' '+Y,cls)
  const arrow=V?(Y>y?'l-4 -6h8Z':'l-4 6h8Z'):'l-6 -4v8Z'
  wire('M'+X+' '+Y+arrow,'tip')
 }
 for(const [k,tile] of tiles.entries()){
  const [x,y]=points[arc.findIndex(a=>a>=k*spacing)]
  tile.style.left=x+'px';tile.style.top=y+'px'
  const tx=top.x+(x-cx)*.12,ty=top.y
  const curve=(x-cx)*.23
  const a='M'+x+' '+y+' Q'+(cx+curve)+' '+(y+(cy-y)*.23)+' '+tx+' '+ty
  wire(a,'thread'+(k===chosen?' bright':''))
 }
 stages.forEach((p,i)=>{
  if(i>0&&upright)return
  const start=top.y+top.dy, stop=p.y-p.dy-7
  const line='M'+top.x+' '+start+' C'+top.x+' '+(start+stop)/2+' '+p.x+' '+(start+stop)/2+' '+p.x+' '+stop
  wire(line,'branch');wire(line,'pulse')
 })
 for(let i=0;i<2;i++){
  const a=stages[i],b=stages[i+1]
  if(upright)link(a.x,a.y+a.dy+3,b.x,b.y-b.dy-3)
  else link(a.x+a.dx+3,a.y,b.x-b.dx-4,b.y)
 }
 // Each clock belongs to its own runtime. The Oracle replays measured model latencies.
 const [,rl,ev]=stages
 const sim=coords($('.simTime')),real=coords($('.realTime'))
 for(const [stage,clock,color] of [[rl,sim,'simWire'],[ev,real,'nativeWire']]){
  const end=clock.y-clock.dy
  const y=stage.y+stage.dy+7
  const elbow=(y+end)/2
  const path=upright && stage===rl
    ? 'M'+(stage.x-stage.dx-3)+' '+stage.y+' H'+w*.185+' V'+(end-10)+' H'+clock.x+' V'+end
    : 'M'+stage.x+' '+y+' C'+stage.x+' '+elbow+' '+clock.x+' '+elbow+' '+clock.x+' '+end
  wire(path,color);wire(path,color+' traceGlow')
  svg('circle',{cx:clock.x,cy:end,r:2.5,class:color+' anchor'})
 }
}
// Show the recorded episode and its task score in the existing inspector.
const guide = window.gameplayData.profiles
const local = pair=>pair[en?1:0]
function renderGame(id){
 const p=guide[id], paired=p.source==='paired'
 $('#genre').textContent=local(p.genre)
 $('#impact').textContent=p.turnBased?tr('弱','Low'):tr('强','High')
 $('#impact').classList.toggle('low',p.turnBased)
 $('#playBrief').textContent=local(p.play)
 $('#formulaTrain').textContent=p.reward?local(p.reward):tr('该任务的奖励规则待补充。','Reward details pending.')
 $('#formulaTrain').classList.toggle('pending',!p.reward)
 const title=paired?tr('同种子实录','Matched runs')+' · Seed '+p.seed:
  p.source==='oracle'?tr('Oracle 示范局','Oracle demonstration'):
  p.source==='sft'?tr('SFT 原生评测 · 与截图不同局','SFT evaluation · Separate from image'):
  tr('仅展示规则 · 暂无有效局','Scoring rule · No verified score')
 $('#sourceLabel').textContent=title+(p.event?' · '+local(p.event):'')
 const grid=$('#rawGrid')
 grid.replaceChildren()
 function line(labels,score){
  const row=document.createElement('div')
  for(const label of labels){
   const cell=document.createElement('span')
   cell.textContent=label
   row.append(cell)
  }
  if(score!=null){
   row.className='scoreValue'
   row.style.setProperty('--score',100*score+'%')
  }
  grid.append(row)
 }
 if(p.rows){
  line([tr('策略','Policy'),local(p.unit),tr('归一化任务分','Task score')])
  p.rows.forEach(([raw,score],i)=>{
   const name=paired?['SFT','PPO'][i]:p.source==='oracle'?'Oracle':'SFT'
   line([name,typeof raw==='number'?raw.toLocaleString('en-US',{maximumFractionDigits:4}):raw,formatScore(score)],score)
  })
 }
 $('#formulaNative').textContent=local(p.rule)+(p.goal!=null&&!paired?tr(' · 目标 ',' · Target ')+p.goal:'')
}

pickTile(chosen)
new ResizeObserver(paintAtlas).observe(galaxy)
document.fonts.ready.then(paintAtlas)

})()

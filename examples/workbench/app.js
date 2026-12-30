'use strict'
const $ = s => document.querySelector(s)
const root = document.body
const icons = {
 fold:'M5 6l-4 6 4 6M21 6H10m11 6H8m13 6H10', list:'M3 5h18M3 12h18M3 19h18',
 chat:'M3 4h18v13H9l-6 4zM7 9h10M7 13h6', board:'M3 4h18v16H3zM9 4v16m6-16v16',
 moon:'M19 16A9 9 0 0 1 8 4a9 9 0 1 0 11 12Z', x:'M5 5l14 14M5 19L19 5',
 panel:'M3 4h18v16H3zM14 4v16', search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 tune:'M3 7h5m4 0h9M3 17h9m4 0h5M8 4h4v6H8zM12 14h4v6h-4z', up:'M12 21V3M4 11l8-8 8 8'
}
for(const e of document.querySelectorAll('[data-i]')){
 e.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[e.dataset.i]+'"/></svg>')
 if(e.ariaLabel)e.title=e.ariaLabel
}
const sessions = [
 ['在工作台检索历史会话','请核对历史会话的搜索范围，列出验收结果。','我用同一个关键词分别检查了标题与全文。两次结果相差一条，来自《整理周报》的正文。','待独评'],
 ['检索结果的键盘导航','不用鼠标能回到结果吗？','用 Tab 选择结果，按回车打开。点击返回结果后焦点应落在原来的会话上。','开发中'],
 ['空检索词的处理','如果只输入空格呢？','忽略首尾空格，空词显示全部四条会话，顺序保持不变。','已验收'],
 ['整理周报','汇总本周进度。','周三已完成会话检索的键盘测试，周五将复核可见范围。','已归档']
]
const titles = sessions.map(s=>s[0])
const q=$('#query'), input=$('textarea'), modal=$('dialog')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const btn=(id,label,cls='')=>'<button class="'+cls+'" data-act="'+id+'">'+label+'</button>'
const press=(id,value)=>$(id).setAttribute('aria-pressed',String(value))
const on=(id,fn)=>$(id).onclick=fn
let project='A', revoked=false, full=false, composing=false, epoch=0, status='', selected=0, board=false, list=false, showPanel=true, returned=false
let queues=[['补充跨项目同名会话的回归用例'],[],[],[]], drafts=['','','','']
const spaces={A:{read:true,rows:sessions},B:{read:false,rows:[[titles[0],'同名反例','仅限 B 的检索记录','草稿']]}}
const allowed=()=>spaces[project].read&&!revoked
const term=()=>q.value.trim()
const highlight=s=>term()?s.split(term()).map(esc).join('<mark>'+esc(term())+'</mark>'):esc(s)
const narrow=matchMedia('(max-width:1080px)')
const steps=['待独评','退回修复','待复审','待验收','已验收']
let phase=0, paused=false, notice=''
const history=['陈禾退回 → 林舟修复','林舟提交 C2 → 陈禾重审','独评完成 → 许宁验收','许宁签认 C2 · 模拟']
const stage=()=>paused?'证据不足':steps[phase]
const badge=(s,c='')=>'<span class="chip '+c+'">'+s+'</span>'
const evidence=()=>'<h3>交付检查　'+badge(stage(),paused||phase===1?'warn':phase===4?'good':'')+'</h3>'+
 '<dl><dt>任务</dt><dd>S-02 · 全文检索</dd><dt>风险</dt><dd>高 · 跨项目权限</dd><dt>轮次 / 候选</dt><dd>'+(phase<2?'01 / C1':'02 / C2')+'</dd><dt>实现</dt><dd>林舟</dd><dt>独立评审</dt><dd>陈禾 · 只读</dd><dt>验收</dt><dd>许宁</dd></dl><hr>'+
 '<h3>候选证据</h3><p>'+badge('S-01','warn')+'　C1 / E1 · 标题预期 3，记录 4。正文误入，不能验收。</p>'+
 (phase>=2?'<p>'+badge('S-02','good')+'　C2 / E2 · 标题 3，全文 4，末条回到原文。B 不可读。</p><small>任何 C1 批准均已失效 · 保留 E1</small>':'')+
 (phase?'<details><summary>交接记录 · '+phase+'</summary><ol>'+history.slice(0,phase).map(v=>'<li>'+v+'</li>').join('')+'</ol></details>':'')+
 '<p role="status">'+(notice||'检查历史失败记录，按角色推进模拟。')+'</p><div class="actions">'+
 (paused?btn('resume','补齐证据','primary'):phase<4?btn('step',['独评退回','修复并提交 C2','独评通过','验收签认'][phase],'primary')+btn('pause','缺少证据'):'')+
 (phase>=2?btn('old','尝试沿用 C1 批准'):'')+(phase===4?btn('again','重复签认')+btn('reset','重新演练'):'')+'</div>'+
 '<small>角色与记录为模拟。真实隔离、身份及并发均未验证，高风险交付仍受阻。</small>'
function dialog(title,html){
 $('#label').textContent=title
 $('#content').innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function search(fail=false){
 const id=++epoch
 status=''
 returned=false
 press('#titles',!full);press('#all',full)
 if(!allowed())status='无权访问此项目'
 else if(full&&q.value.length>100)status='最多输入 100 个 UTF-16 单元'
 else if(full&&term()||fail){
   status='正在查找…'
   setTimeout(()=>{if(epoch===id){status=fail?'加载失败':'';results()}},260)
 }
 results()
}
function results(){
 let html='', n=0
 if(!status&&allowed())spaces[project].rows.forEach(([title,user,body,state],i)=>{
   const hit=title.includes(term())
   if(!hit&&!(full&&(body.includes(term())||user.includes(term()))))return
   n++
   const sub=term()?(hit?'标题':(body.includes(term())?'助手正文 · ':'用户正文 · ')+highlight(body.includes(term())?body:user)):(i?state:stage())
   html+='<button data-act="show'+i+'" aria-pressed="'+(!board&&selected===i)+'">'+highlight(title)+'<small>'+sub+'</small></button>'
 })
 $('#count').textContent=status||(n?'当前项目 · '+n+' 条会话':'没有匹配的会话')
 $('#results').innerHTML=html+(status==='加载失败'?btn('retry','重试'):!status&&!n?btn('empty','清空搜索'):'')
}
function navigate(open){
 root.classList.toggle('open',open)
 if(open)q.focus()
 else $('h1').focus()
}
function render(){
 const ok=allowed()
 $('#project').textContent='研发空间 / 项目 '+project
 for(const p of ['A','B'])press('#'+p,project===p)
 press('#sessions',!board);press('#tasks',board)
 $('#chat').hidden=board||!ok
 $('#board').hidden=!board&&ok
 $('#switch').hidden=!board||!ok
 $('#inspect').hidden=!ok
 $('#panel').hidden=!ok||board||!showPanel
 $('#panel').innerHTML=ok?evidence():''
 $('h1').textContent=!ok?'访问受限':board?'项目任务':sessions[selected][0]
 $('#switch').textContent=list?'看板视图':'列表视图'
 $('article').innerHTML=$('#board').innerHTML=$('#queue').innerHTML=''
 input.value=''
 if(!ok){
   $('#board').innerHTML='<h2>当前项目不可读</h2><p>旧结果已失效，无法查看原文。</p>'+btn('restore',project==='A'?'恢复模拟权限':'返回项目 A','primary')
 }else if(board)drawBoard()
 else{
   const [title,user,body]=sessions[selected]
   const show=returned&&full?highlight:esc
   $('article').innerHTML=(returned?btn('back','← 返回结果','link'):'')+
    '<div class="user">'+show(user)+'</div><div class="row"><span class="avatar">研</span><b>研发助手</b><time>10:26</time></div><div class="reply">'+show(body)+'</div>'+
    (selected===0?'<div class="proof"><div class="row"><b class="grow">会话检索 · 当前示例</b>'+badge('项目 A')+'</div><hr><p>标题匹配　<b>'+sessions.filter(s=>s[0].includes('检索')).length+' 条</b>　仅查会话名</p><p>全文匹配　<b>4 条</b>　包含消息正文</p>'+btn('source','查看《整理周报》原文 →','link')+'</div><p>「检查」中保留了首次提交的失败结果。请核对候选版本后再决定是否退回。</p>':'')+
    (queues[selected].sent||[]).map(s=>'<div class="user">'+esc(s)+'</div>').join('')
   input.value=drafts[selected]
   drawQueue()
 }
 results()
}
function drawQueue(){
 $('#queue').innerHTML=queues[selected].map((s,i)=>'<div class="row"><small>排队</small>'+btn('expand'+i,esc(s),'grow cut')+btn('edit'+i,'编辑')+btn('run'+i,'执行')+btn('cancel'+i,'取消')+'</div>').join('')
 for(const e of document.querySelectorAll('#queue .cut')){
   e.disabled=e.scrollWidth<=e.clientWidth
   e.setAttribute('aria-expanded','false')
 }
 for(const e of document.querySelectorAll('#queue [data-act^=edit]'))e.disabled=!!input.value.trim()
 $('#send').disabled=!input.value.trim()||queues[selected].length>=5
 if(queues[selected].length>=5)$('#queue').insertAdjacentHTML('beforeend','<small>队列已满，请先执行或取消。</small>')
}
function drawBoard(){
 const names=['待安排','进行中','评审中','待验收','已完成']
 const cards=[['S-03','评估索引成本',0,'协调者'],['S-04','结果键盘导航',1,'林舟'],['S-02','全文检索',[2,1,2,3,4][phase],stage()],['S-01','标题扫描',3,'许宁'],['S-05','空词处理',4,'已验收']]
 $('#board').innerHTML='<div class="'+(list?'list':'lanes')+'">'+names.map((n,i)=>{
   const group=cards.filter(c=>c[2]===i)
   return '<div class="'+(list?'':'lane')+'"><h3>'+n+'　'+group.length+'</h3>'+group.map(([id,t,,who])=>btn(id,'<small>'+id+'</small><b>'+t+'</b>'+badge(who,i===4?'good':''),'ticket')).join('')+'</div>'
 }).join('')+'</div>'
}
function scope(p,deny=false){
 if(deny){
   queues=[[],[],[],[]]
   drafts=['','','','']
 }
 composing=false
 project=p;revoked=deny;selected=0;full=board=false;q.value=''
 modal.close();$('#content').innerHTML=''
 search();render();navigate(false)
}
function openSession(i){
 if(!allowed())return
 selected=i;board=false;returned=!!term()
 modal.close();render();navigate(false)
 $('#stream').scrollTop=0
 if(returned)($('article mark')||$('article')).scrollIntoView({block:'nearest'})
}
function review(){
 dialog('S-02 · 全文检索',evidence()+btn('origin','回到关联会话','link'))
}
const actions={
 retry:()=>search(),empty:()=>$('#clear').click(),restore:()=>scope('A'),
 back:()=>{navigate(matchMedia('(max-width:700px)').matches);($('[data-act=show'+selected+']')||q).focus()},
 source:()=>{full=true;q.value='检索';search();openSession(3)},
 origin:()=>openSession(0),
 fail:()=>{modal.close();navigate(matchMedia('(max-width:700px)').matches);search(true)},
 revoke:()=>scope('A',true),
 rename:()=>{sessions[0][0]=sessions[0][0]===titles[0]?'历史会话':titles[0];modal.close();search();render()},
 pause:()=>{paused=true;notice='暂停。由林舟补交当前轮次的条件记录。'},
 resume:()=>{paused=false;notice='记录已补齐，继续当前轮次。'},
 step:()=>{if(!paused&&phase<4)notice=['标题误收正文。陈禾退回林舟修复，限一次。','林舟已修复字段选择，等待陈禾复审。','陈禾已重查 E2，等待许宁签认。','许宁已签认 C2，仅本次演练有效。'][phase++]},
 old:()=>notice='拒绝。候选或轮次已变，请重读 C2。',
 again:()=>notice='已有决定，未重复派发。',
 reset:()=>{phase=0;notice=''}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b)return
 const a=b.dataset.act,i=Number(a.slice(-1))
 if(a.startsWith('show'))return openSession(i)
 if(a==='S-02')return review()
 if(a.startsWith('S-'))return dialog(b.innerText.split('\n').join(' · '),'<p>'+['','低风险本地扫描。搜索「检索」应命中前三条，清空恢复四条。','', '只做规划。持久化须先评估恢复路径。','按 Tab 选结果，回车打开，再返回原位置。','空格与清空均显示四条。'][i]+'</p>'+btn('show'+[0,0,0,0,1,2][i],'查看关联会话','link'))
 if(a.startsWith('expand')){
   b.setAttribute('aria-expanded',String(!b.classList.toggle('cut')))
   return
 }
 if(a.startsWith('edit')){
   if(input.value.trim())return
   input.value=queues[selected].splice(i,1)[0]
   input.oninput();input.focus();return
 }
 if(a.startsWith('run')||a.startsWith('cancel')){
   const queue=queues[selected],s=queue.splice(i,1)[0]
   if(a.startsWith('run')){(queue.sent??=[]).push(s);render();$('#stream').scrollTop=$('#stream').scrollHeight}
   else drawQueue()
   input.focus();return
 }
 actions[a]()
 if(['pause','resume','step','old','again','reset'].includes(a)){
   const parent=modal.open?'#content':'#panel'
   const fromBoard=board&&modal.open
   const offset=$('.lanes')?.scrollLeft
   render()
   if(offset&&$('.lanes'))$('.lanes').scrollLeft=offset
   if(modal.open)review()
   if(fromBoard)modal.onclose=()=>{
     modal.onclose=null
     if(board)$('[data-act="S-02"]')?.focus()
   }
   $(parent+' button').focus()
 }
})
on('#close',()=>modal.close())
new ResizeObserver(()=>{
 for(const e of document.querySelectorAll('#queue .cut'))e.disabled=e.scrollWidth<=e.clientWidth
}).observe($('#queue'))
on('#A',()=>scope('A',revoked));on('#B',()=>scope('B',revoked))
on('#sessions',()=>openSession(selected))
on('#tasks',()=>{board=true;render();navigate(false)})
on('#linked',review)
on('#inspect',()=>{if(narrow.matches||board)review();else{showPanel=!showPanel;$('#panel').hidden=!showPanel}})
on('#switch',()=>{list=!list;render()})
on('#scenario',()=>dialog('模拟条件','<p>所有内容均为合成数据，只保存在当前页面。全文扫描标题和初始消息，排队内容不参与搜索。B 代表含同名记录的无权项目。</p><div class="actions">'+(allowed()?btn('fail','下次加载失败')+btn('revoke','撤销 A 权限')+btn('rename',sessions[0][0]===titles[0]?'首条改名':'恢复标题'):btn('restore','恢复 A 并返回'))+'</div>'))
on('#titles',()=>{full=false;search();q.focus()})
on('#all',()=>{full=true;search();q.focus()})
on('#clear',()=>{q.value='';search();q.focus()})
q.addEventListener('compositionstart',()=>{composing=true;epoch++})
q.addEventListener('compositionend',()=>{composing=false;search()})
q.oninput=e=>{if(!composing&&!e.isComposing)search()}
input.oninput=()=>{drafts[selected]=input.value;drawQueue()}
$('form').onsubmit=e=>{
 e.preventDefault()
 if($('#send').disabled)return
 queues[selected].push(input.value.trim());input.value='';input.oninput();input.focus()
}
on('#fold',()=>{const small=root.style.getPropertyValue('--dock')==='48px';root.style.setProperty('--dock',small?'64px':'48px');press('#fold',!small);$('#fold').title=$('#fold').ariaLabel=small?'折叠项目栏':'展开项目栏'})
on('#openNav',()=>navigate(true));on('#dismiss',()=>navigate(false))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&root.classList.contains('open'))navigate(false)})
matchMedia('(max-width:700px)').onchange=()=>root.classList.remove('open')
for(const [key,value] of [['theme','dark'],['density','compact']]){
 const toggle=()=>{const enabled=root.dataset[key]!==value;root.dataset[key]=enabled?value:'';press('#'+key,enabled)}
 on('#'+key,toggle);press('#'+key,false)
 if(key==='theme'&&matchMedia('(prefers-color-scheme:dark)').matches)toggle()
}
search();render()

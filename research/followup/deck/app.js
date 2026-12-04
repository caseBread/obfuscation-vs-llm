const $ = id => document.getElementById(id)
const slides = [...document.querySelectorAll('.slide')]
const titles = ['실험 개요','블록 복원','복원 시연','비용 비교','실행 기록']
const configs = {
  input: ['총 입력', r=>r.usage.input_tokens, '토큰', '요청마다 번들 전문과 도구 문맥이 포함된다. 긴 번들을 전달하는 비용도 들어 있다.'],
  fresh: ['비캐시 입력', r=>r.usage.input_tokens-r.usage.cached_input_tokens, '토큰', '실행마다 총 입력에서 캐시 입력을 뺀 후 중앙값을 구했다. 실제 청구액은 수집하지 않았다.'],
  output: ['출력', r=>r.usage.output_tokens, '토큰', '모델이 소비한 출력 토큰이다. 짧은 제출로 끝난 실패도 포함했다.'],
  time: ['경과 시간', r=>r.elapsedSeconds, '초', 'REA 도구 기동부터 제출까지 걸린 시간이다. 같은 정확도에 도달할 때까지 재시도하는 시간은 측정하지 않았다.']
}
const fmt = n => n.toLocaleString('ko-KR',{maximumFractionDigits:1})
const armRows = l => DATA.rows.filter(r=>r.game==='10block' && r.level===l)
function median(values){const s=[...values].sort((a,b)=>a-b);return (s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2}
function button(parent,label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;parent.append(b);return b}
function press(parent,i){[...parent.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
const levels = ['B','D','E']
function arm(i){
  press($('arms'),i)
  const rs=armRows(levels[i])
  $('score').textContent=rs.filter(r=>r.exactPieces===37 && r.catalogLength===37).length+'/'+rs.length
  $('scoreNote').textContent='회 · 카탈로그 전체 복원 성공'
  $('pieces').textContent='정확히 복원한 블록 중앙값 '+median(rs.map(r=>r.exactPieces))+' / 37개'
}
;['B 일반','D 로직 VM','E 데이터 VM'].forEach((n,i)=>button($('arms'),n,()=>arm(i)));arm(2)
function cost(key){
  const [label,get,unit,note]=configs[key]
  press($('measures'),Object.keys(configs).indexOf(key))
  const values=levels.map(l=>median(armRows(l).map(get)))
  $('bars').innerHTML=values.map((v,i)=>'<div class="bar"><b>'+levels[i]+'</b><div class="track"><div class="fill" style="width:'+100*v/Math.max(...values)+'%"></div></div><span>'+fmt(v)+' '+unit+'</span></div>').join('')
  const d=100*(values[2]/values[0]-1)
  $('delta').textContent=(d>0?'+':'')+d.toFixed(1)+'%'
  $('explain').textContent=note
}
Object.entries(configs).forEach(([key,[name]])=>button($('measures'),name,()=>cost(key)));cost('input')
function game(){
  const rs=DATA.rows.filter(r=>r.game===$('game').value)
  $('runs').replaceChildren()
  function show(i){
    press($('runs'),i)
    const r=rs[i],u=r.usage
    const vals=[['총 입력',fmt(u.input_tokens)],['비캐시 입력',fmt(configs.fresh[1](r))],['출력',fmt(u.output_tokens)],['경과 시간',fmt(r.elapsedSeconds)+'초'],['시나리오 통과',r.passed+'/'+r.total],['REA 호출',r.reaCalls+'회']]
    if(r.game==='10block') vals.push(['블록 일치',r.exactPieces+'/37'])
    const base='../rea/runs/'+encodeURIComponent(r.name)+'/'
    $('record').innerHTML='<div class="ey">'+r.name.toUpperCase()+'</div><div class="values">'+vals.map(([k,v])=>'<div><small class="label">'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div><div class="links"><a href="'+base+'calls.json">REA 분석 기록 ↗</a><a href="'+base+'answer.mjs">모델 제출물 ↗</a></div>'
  }
  rs.forEach((r,i)=>button($('runs'),r.level+' · '+r.repeat,()=>show(i))); show(0)
  $('gameNote').textContent=$('game').value==='10block'?'B·D·E 각 5회, A·C 각 1회. 게임 로직과 37개 블록 카탈로그를 함께 복원했다.':'B·D·E 각 3회, A·C 각 1회. 이 게임은 가상화할 표가 없어 D와 E 번들이 바이트 단위로 일치한다.'
}
$('game').onchange=game; game()
DATA.catalog.forEach((p,i)=>$('shape').add(new Option(p.id,i)))
$('shape').value=String(Math.min(21,DATA.catalog.length-1))
let page=-1, renderer, scene, camera, group, frame=0, dragging=false
let yaw=.55, pitch=.16, lastX=0,lastY=0,lastTime=0
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const palette=['#ff7138','#ee8150','#efddbb','#373c34','#9fa399']
function blocks(){
  if(page===1){
    const p=DATA.catalog[+$('shape').value]
    return p.cells.map(([y,x])=>[x-(p.bbox.w-1)/2,(p.bbox.h-1)/2-y,0,0])
  }
  const list=[]
  for(let y=0;y<5;y++)for(let z=0;z<5;z++)for(let x=0;x<5;x++){
    if(x>0&&x<4&&y>0&&y<4&&z>0&&z<4)continue
    const layer=(y>2?y-2:0)*Number($('explode').value)/45,cut=x+z+y
    if(cut>=11)continue
    list.push([x-2+layer*.32,y-2+layer*.39,z-2-layer*.19,cut>=9?0:y===4?2:cut===8?1:y===0?3:4])
  }
  return list
}
function fallback(host,points){
  const sorted=[...points].sort((a,b)=>(a[0]+a[2]-a[1])-(b[0]+b[2]-b[1]))
  const size=page===0?23:32
  host.innerHTML='<svg viewBox="-200 -180 400 360" role="img" aria-label="블록 입체도">'+sorted.map(([x,y,z,c])=>{
    const a=(x-z)*size,b=((x+z)*.45-y)*size,w=size*.92,h=w*.48
    return '<g transform="translate('+a+' '+b+')" fill="'+palette[c]+'" stroke="#22251e" stroke-width="1"><path d="M0 '+(-h)+' L'+w+' 0 0 '+h+' '+(-w)+' 0Z"/><path d="M'+(-w)+' 0 L0 '+h+' v'+w+' l'+(-w)+' '+(-h)+'Z" style="filter:brightness(.8)"/><path d="M0 '+h+' L'+w+' 0 v'+w+' l'+(-w)+' '+h+'Z" style="filter:brightness(.6)"/></g>'
  }).join('')+'</svg>'

}
function init3D(){
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
  scene=new THREE.Scene()
  camera=new THREE.PerspectiveCamera(32,1,.1,100)
  camera.position.set(8,6.4,10);camera.lookAt(0,0,0)
  scene.add(new THREE.HemisphereLight(0xfff2d8,0x56614f,2))
  const sun=new THREE.DirectionalLight(0xffdfbd,3.2);sun.position.set(-4,9,6);scene.add(sun)
  const rim=new THREE.DirectionalLight(0xff8245,2);rim.position.set(5,0,-2);scene.add(rim)
  const el=renderer.domElement
  el.setAttribute('role','img');el.setAttribute('aria-label','드래그하여 회전하는 입체 블록')
  el.onpointerdown=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;el.setPointerCapture(e.pointerId)}
  el.onpointermove=e=>{if(dragging){yaw+=(e.clientX-lastX)*.012;pitch=Math.max(-1.1,Math.min(1.1,pitch+(e.clientY-lastY)*.008));lastX=e.clientX;lastY=e.clientY;draw()}}
  el.onlostpointercapture=()=>dragging=false
}
function draw(){if(renderer&&group&&page<2){group.rotation.set(pitch,yaw,0,'YXZ');renderer.render(scene,camera)}}
function loop(t){
  if(!motion.matches&&!dragging)yaw+=Math.min(t-lastTime,40)*.00009
  lastTime=t;draw()
  if(!motion.matches && !document.hidden && page<2)frame=requestAnimationFrame(loop)
}
function size(){if(!renderer||page<0||page>1)return;const host=$(page===0?'hero':'piece');if(!host.clientWidth)return;camera.aspect=host.clientWidth/host.clientHeight;camera.zoom=Math.min(1,camera.aspect/.96)*(page===0?.97:1.35);camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight,false);draw()}
function exhibit(){
  cancelAnimationFrame(frame)
  if(page>1)return
  const host=$(page===0?'hero':'piece'),points=blocks()
  try{if(!renderer)init3D()}catch{fallback(host,points);return}
  host.replaceChildren(renderer.domElement)
  if(group){scene.remove(group);const resources=new Set();group.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material)});resources.forEach(x=>x.dispose())}
  group=new THREE.Group()
  const cube=new THREE.BoxGeometry(.93,.93,.93),edges=new THREE.EdgesGeometry(cube)
  const line=new THREE.LineBasicMaterial({color:0x282b22,transparent:true,opacity:.5})
  const mats=palette.map(color=>new THREE.MeshStandardMaterial({color,roughness:.62,metalness:.17}))
  for(const [x,y,z,c] of points){const box=new THREE.Mesh(cube,mats[c]);box.position.set(x,y,z);box.add(new THREE.LineSegments(edges,line));group.add(box)}
  scene.add(group);size();lastTime=performance.now();frame=requestAnimationFrame(loop)
}
$('explode').oninput=exhibit
$('shape').onchange=exhibit
window.addEventListener('resize',size)
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);if(!document.hidden&&page<2&&renderer)frame=requestAnimationFrame(loop)})
motion.addEventListener('change',()=>{if(page<2)exhibit()})
const samples=DATA.samples
const compare=$('comparePiece')
DATA.catalog.forEach((p,i)=>compare.add(new Option((i+1)+' / 37 · '+p.id,i)))
const tour=[0,11,15,20]
let timer=null,step=0
function stopTour(){
  clearTimeout(timer);timer=null
  $('playTour').textContent='▶ 자동 시연'
}
function renderComparison(index){
  compare.value=String(index)
  const ref=DATA.catalog[index]
  const base=new Set(ref.cells.map(String))
  const e=samples.E.catalog[index]
  const actual=new Set(e.cells.map(String))
  const missing=[...base].filter(k=>!actual.has(k)).length, extra=[...actual].filter(k=>!base.has(k)).length
  const columns=[['원본 정답',ref,null],...['A','B','E'].map((l,i)=>[['A · 난독화 전 복원','B · 일반 난독화 복원','E · 데이터 VM 복원'][i],samples[l].catalog[index],samples[l]])]
  const extent=Math.max(3,...columns.flatMap(([,p])=>p.cells.flat().map(v=>v+1)))
  $('boards').replaceChildren()
  for(const [title,p,sample] of columns){
    const card=document.createElement('article')
    const correct=!sample||sample.matches[index]
    card.className='board'+(correct?'':' bad')
    const got=new Set(p.cells.map(String))
    let grid=''
    for(let row=0;row<extent;row++)for(let col=0;col<extent;col++){
      const k=[row,col].join(','),before=base.has(k),after=got.has(k),x=col*20,y=row*20
      const color=before&&after?'#dcdccb':after?'#ff7846':'#24271f'
      grid+='<rect x="'+(x+1)+'" y="'+(y+1)+'" width="18" height="18" rx="2" stroke="'+(before&&!after?'#ff7846':'#45473d')+'" fill="'+color+'"/>'
      if(before!==after)grid+='<text x="'+(x+10)+'" y="'+(y+14)+'" text-anchor="middle" font-size="13" fill="'+(after?'#151612':'#ff956f')+'">'+(after?'+':'×')+'</text>'
    }
    card.innerHTML='<strong>'+title+'</strong><span class="cap">'+(sample?sample.run+' · '+sample.correct+'/37':'10Block · 기준 좌표')+'</span><svg role="img" aria-label="'+p.id+' 블록 '+p.cells.length+'칸" viewBox="0 0 '+extent*20+' '+extent*20+'">'+grid+'</svg><span class="cap">'+(sample?(correct?'✓ 항목 일치':'× 항목 불일치'):'원본 블록')+' · '+p.cells.length+'칸</span>'
    $('boards').append(card)
  }
  const detail=missing||extra?'원본에서 '+missing+'칸이 빠지고 '+extra+'칸이 추가됐다.':samples.E.matches[index]?'원본과 정확히 일치한다.':JSON.stringify(ref.cells)!==JSON.stringify(e.cells)?'모양은 같지만 좌표의 나열 순서가 달라졌다.':'모양은 같지만 블록 속성이 달라졌다.'
  $('verdict').textContent=ref.id+'  /  E 복원본은 '+detail
  $('cellCode').textContent=columns.map(([title,p])=>title+'  '+JSON.stringify(p)).join('\n')
}
function playTour(){
  stopTour(); step=0
  function advance(){
    renderComparison(tour[step++]);$('playTour').textContent='Ⅱ 일시 정지 · '+step+'/'+tour.length
    timer=setTimeout(step===tour.length?stopTour:advance,4200)
  }
  advance()
}
$('playTour').onclick=()=>timer?stopTour():playTour()
compare.onchange=()=>{stopTour();renderComparison(Number(compare.value))}
$('codeView').ontoggle=()=>{if($('codeView').open)stopTour()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()})

function go(i){
  stopTour()
  page=Math.max(0,Math.min(slides.length-1,i));slides.forEach((s,j)=>s.hidden=j!==page)
  const buttons=[...document.querySelector('footer nav').children]
  buttons.forEach((b,j)=>{b.classList.toggle('current',j===page);b.setAttribute('aria-current',j===page?'step':'false')})
  $('pos').textContent='0'+(page+1);$('prev').disabled=page===0;$('next').disabled=page===slides.length-1
  yaw=page===0?.05:-.18;pitch=0;exhibit();if(page===2){if(motion.matches)renderComparison(15);else playTour()}window.scrollTo(0,0)
}
titles.forEach((t,i)=>button(document.querySelector('footer nav'),t,()=>go(i)))
$('prev').onclick=()=>go(page-1);$('next').onclick=()=>go(page+1)
document.addEventListener('keydown',e=>{if(e.target.tagName==='SELECT'||e.altKey||e.metaKey||e.ctrlKey)return;if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?3:page+(e.key==='ArrowLeft'?-1:1))}})
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').textContent='전체 화면 사용 불가'}}
document.addEventListener('fullscreenchange',()=>$('full').textContent=document.fullscreenElement?'전체 화면 종료 ⛶':'전체 화면 ⛶')
window.addEventListener('hashchange',()=>{if(location.hash==='#replay')go(2)})
go(location.hash==='#replay'?2:0)

import {loadAnimations,clips} from './engine/Animation.js';
import {Fighter} from './entities/Fighter.js';
const $=id=>document.getElementById(id),canvas=$('stage'),ctx=canvas.getContext('2d'),keys=new Set(),pointers=new Map();ctx.imageSmoothingEnabled=false;
let fighter,last=null;const ground=460,controls={a:-1,ArrowLeft:-1,d:1,ArrowRight:1};
const key=e=>e.key.length===1?e.key.toLowerCase():e.key;
function clear(){keys.clear();pointers.clear()}
addEventListener('keydown',e=>{if(['INPUT','SELECT'].includes(e.target.tagName))return;const k=key(e);if([' ','ArrowUp','w'].includes(k)){e.preventDefault();if(!e.repeat)fighter?.jump();return}if(['Shift','j','k','l','u','q','e','r'].includes(k)){e.preventDefault();if(!e.repeat)fighter?.start(k);return}if(k in controls||['s','ArrowDown','b','c'].includes(k)){e.preventDefault();keys.add(k)}});
addEventListener('keyup',e=>keys.delete(key(e)));addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
for(const [id,dir] of [['left',-1],['right',1]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,dir)});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>pointers.delete(e.pointerId))}
$('jump').onclick=()=>fighter?.jump();$('reset').onclick=()=>{clear();fighter?.reset()};
for(const name of Object.keys(clips)){const option=document.createElement('option');option.value=name;option.textContent=name;$('preview').append(option)}
$('play').onclick=()=>{const name=$('preview').value;if(!fighter||!clips[name])return;clear();fighter.height=0;fighter.vy=0;fighter.landing=0;fighter.play(name)};
function tick(t){requestAnimationFrame(tick);const dt=last===null?0:Math.min((t-last)/1000,.05);last=t;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#35465c';ctx.fillRect(0,ground,800,2);if(!fighter)return;const dirs=[...Array.from(keys,k=>controls[k]).filter(Boolean),...pointers.values()];fighter.update(dt,{dir:Number(dirs.includes(1))-Number(dirs.includes(-1)),crouch:keys.has('s')||keys.has('ArrowDown'),guard:keys.has('b'),charge:keys.has('c'),speed:Number($('speed').value)});const frame=fighter.draw(ctx,ground);$('state').textContent=fighter.state.toUpperCase()+' · Frame '+(frame+1)+' / '+clips[fighter.state].frames}
loadAnimations().then(images=>{fighter=new Fighter(images);$('status').textContent='All 24 sprites loaded. Ready to play.'}).catch(e=>$('status').textContent=e.message);requestAnimationFrame(tick);

import {frameAt} from '../engine/Animation.js';
export class Fighter {
constructor(clips,x=400){this.clips=clips;this.spawn=x;this.reset()}
reset(){Object.assign(this,{x:this.spawn,facing:1,state:'idle',elapsed:0,height:0,vy:0,landing:0,action:null,actionTime:0,cooldown:0,airDashUsed:false})}
jump(){if(!this.action&&!this.height&&!this.landing){this.vy=690;this.height=.01;this.setState('jump')}}
setState(name){if(this.state!==name){this.state=name;this.elapsed=0}}
play(name){if(!this.clips[name])return;this.action=name;this.actionTime=0;this.state=name;this.elapsed=0}
start(key){if(this.action||this.landing)return;const air=this.height>0;let name;if(key==='Shift'){if(this.cooldown||(air&&this.airDashUsed))return;name=air?'air_dash':'dash';this.cooldown=.45;if(air)this.airDashUsed=true}else name=air?(key==='j'?'air_attack':null):({j:'punch',k:'kick',l:'heavy_attack',u:'combo',q:'dodge',e:'energy_blast',r:'ultimate'}[key]);if(name)this.play(name)}
update(dt,{dir=0,crouch=false,guard=false,charge=false,speed=420}={}){this.cooldown=Math.max(0,this.cooldown-dt);if(this.action){this.actionTime+=dt;const c=this.clips[this.action];if(this.actionTime>=c.frames/c.fps)this.action=null}
if(this.height>0&&this.action!=='air_dash'){this.height+=this.vy*dt;this.vy-=1800*dt;if(this.height<=0){this.height=0;this.vy=0;this.landing=4/18;this.airDashUsed=false;this.action=null}}else if(!this.height)this.landing=Math.max(0,this.landing-dt);
const held=!this.height&&(guard?'block':charge?'charge':crouch?'crouch':null);const next=this.action||(this.height?(this.vy>0?'jump':'fall'):this.landing?'land':held|| (dir?'run':'idle'));if(next!==this.state)this.setState(next);else this.elapsed+=dt;
if(this.action==='dash'||this.action==='air_dash')this.x+=this.facing*1050*dt;else if(dir&&!this.action&&!this.landing&&!held){this.facing=dir;this.x+=dir*speed*dt}this.x=Math.max(110,Math.min(690,this.x))}
draw(ctx,ground){const c=this.clips[this.state],frame=frameAt(c,this.elapsed,['idle','run'].includes(this.state));ctx.save();ctx.translate(Math.round(this.x),ground-Math.round(this.height));ctx.scale(this.facing,1);ctx.drawImage(c.image,frame*256,0,256,256,-128,-248,256,256);ctx.restore();return frame}
}

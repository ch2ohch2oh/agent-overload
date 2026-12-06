import scene from './scene.json';
const canvas=document.querySelector<HTMLCanvasElement>('#film')!;
const c=canvas.getContext('2d',{alpha:false})!;
const slider=document.querySelector<HTMLInputElement>('#time')!;
const clock=document.querySelector<HTMLOutputElement>('#clock')!;
const button=document.querySelector<HTMLButtonElement>('#play')!;
const renderMode=new URLSearchParams(location.search).has('render');
if(renderMode) document.body.classList.add('render');
const audio=renderMode?null:new Audio('/web/preview-audio.m4a');
const assetNames=['macos-wallpaper.jpg','finder.png','notes.png','code.png','ghostty.png','trash.png','beachball.png'];
const imgs:Record<string,HTMLImageElement>={};
await Promise.all(assetNames.map(name=>new Promise<void>((resolve,reject)=>{const img=new Image();img.onload=()=>{imgs[name]=img;resolve()};img.onerror=()=>reject(new Error(`Missing asset: ${name}`));img.src=`/assets/${name}`;})));
const col=(n:number)=>`#${n.toString(16).padStart(6,'0')}`;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)};
type Rect=[number,number,number,number];
type Pane=typeof scene.terminals[number]['panes'][number];
function box(r:Rect,color:string,alpha=1,radius=0){c.save();c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.roundRect(...r,radius);c.fill();c.restore()}
function text(s:string,x:number,y:number,size:number,color:string,mono=false,bold=false,align:CanvasTextAlign='left'){c.font=`${bold?'600':'400'} ${size}px ${mono?'ui-monospace, SFMono-Regular, Menlo, monospace':'-apple-system, BlinkMacSystemFont, sans-serif'}`;c.fillStyle=color;c.textBaseline='middle';c.textAlign=align;c.fillText(s,x,y)}
function pane(p:Pane,r:Rect,active:boolean,primary:boolean,split:boolean,t:number){const [x,y,w,h]=r;const size=primary?16.6:15.35,lh=primary?22:20.5,pad=primary?13:11;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.font=`${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;const cell=c.measureText('M').width, cols=Math.max(6,Math.floor((w-2*pad)/cell)), max=Math.max(1,Math.floor((h-13)/lh));
const history=[...p.lines.filter(l=>l.at<=t),...p.prompts.filter(q=>q.end<=t).map(q=>({at:q.end,value:q.value,tone:'ask'}))].sort((a,b)=>a.at-b.at);
const editing=p.prompts.find(q=>q.start<=t&&t<q.end);const typed=editing?editing.value.slice(0,Math.max(0,Math.floor(clamp((t-editing.start)/(editing.ready-editing.start))*editing.value.length))):'';const next=p.lines.find(l=>l.at>t&&(l.value!==''||l.tone==='progress'));const running=!p.prompts.length&&next&&next.tone!=='shell';const prompt=running?'':p.input+typed;
const rows:{value:string,tone:string}[]=[];for(const line of history){let s=line.tone==='shell'?'❯ '+line.value:line.tone==='ask'?'› '+line.value:line.tone==='progress'?`[${'='.repeat(Math.floor(clamp((t-5.43)/7.88)*18)).padEnd(18,' ')}]  ${Math.floor(clamp((t-5.43)/7.88)*100)}%`:line.value;const chars=Array.from(s);if(!chars.length)rows.push({value:'',tone:line.tone});while(chars.length)rows.push({value:chars.splice(0,cols).join(''),tone:line.tone})}if(prompt)rows.push({value:prompt,tone:'plain'});
const visible=rows.slice(-max);visible.forEach((row,i)=>{let color=row.tone==='dim'?'#979aa4':['shell','tool','ask'].includes(row.tone)?col(p.color):['add','ok'].includes(row.tone)?'#a8cc98':row.tone==='remove'?'#e89799':row.tone==='warn'?'#e4bd83':'#e3e2df';const py=y+9+lh*(i+.5);if(['shell','ask'].includes(row.tone)&&row.value.length>2){text(row.value.slice(0,1),x+pad,py,size,color,true,true);text(row.value.slice(2),x+pad+2*cell,py,size,'#e3e2df',true)}else text(row.value,x+pad,py,size,color,true);if(active&&prompt&&i===visible.length-1&&(editing||t%1.1<.67))box([x+pad+cell*Array.from(row.value).length,py-lh*.42,cell,lh*.84],'#d6d3c9')});if(split&&!active)box(r,'#1b1d21',.24);c.restore()}
function windowAt(id:number,t:number,active:boolean){const item=scene.terminals[id];let [x,y,w,h]=item.rect;const drag=scene.drags.find(d=>d.window===id);if(drag){const k=ease((t-drag.start)/(drag.end-drag.start));x+=drag.delta[0]*k;y+=drag.delta[1]*k}const age=t-item.birth, pop=item.birth>=0&&age<(item.birth>=10.38?.09:.14);c.save();if(pop){const k=ease(age/(item.birth>=10.38?.09:.14));c.globalAlpha=.58+k*.42;c.translate(x+w/2,y+h/2+6*(1-k));c.scale(.97+k*.03,.97+k*.03);c.translate(-(x+w/2),-(y+h/2))}c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=active?32:24;c.shadowOffsetY=8;box([x,y,w,h],'#1b1d21',1,11);c.shadowColor='transparent';c.save();c.beginPath();c.roundRect(x,y,w,h,11);c.clip();box([x,y,w,h],'#1b1d21');box([x,y,w,32],'#202125');box([x,y+31,w,1],'#15161b',.64);['#ff5f57','#febc2e','#28c840'].forEach((color,i)=>{c.fillStyle=active?color:'#595a60';c.beginPath();c.arc(x+17+i*20,y+16,6,0,Math.PI*2);c.fill()});text(item.title,x+w/2,y+16,13.3,active?'#e1e1e3':'#a0a0a6',false,true,'center');const body:Rect=[x,y+32,w,h-32];const [bx,by,bw,bh]=body;
if((id===0&&t>=1.46)||id===1){const share=id===0?(.352+.046*ease((t-6.78)/.19))*Math.max(.21,ease((t-1.46)/.17)):.36;const div=bx+bw*(1-share),rw=bx+bw-div-1;pane(item.panes[0],[bx,by,div-bx,bh],active,true,true,t);if(id===0&&t>=6.57){const mid=by+bh*.54;pane(item.panes[1],[div+1,by,rw,mid-by],false,false,true,t);pane(item.panes[2],[div+1,mid+1,rw,by+bh-mid-1],false,false,true,t);box([div+1,mid,rw,1],'#393b41')}else pane(item.panes[1],[div+1,by,rw,bh],false,false,true,t);box([div,by,1,bh],'#393b41')}
else if(id===2&&t>=4.68){const mid=by+bh*.68;pane(item.panes[0],[bx,by,bw,mid-by],active,true,true,t);pane(item.panes[1],[bx,mid+1,bw,by+bh-mid-1],false,false,true,t);box([bx,mid,bw,1],'#393b41')}
else if(id>2&&item.panes.length===2){const div=bx+bw*.605;pane(item.panes[0],[bx,by,div-bx,bh],active,false,true,t);pane(item.panes[1],[div+1,by,bx+bw-div-1,bh],false,false,true,t);box([div,by,1,bh],'#393b41')}
else pane(item.panes[0],body,active,id<4,false,t);c.restore();c.strokeStyle=active?'#555457':'#414146';c.lineWidth=1;c.beginPath();c.roundRect(x+.5,y+.5,w-1,h-1,11);c.stroke();c.restore()}
function pointer(t:number):[number,number]{const i=scene.points.findIndex(p=>p.at>t);if(i<=0)return [421,447];const a=scene.points[i-1],b=scene.points[i],k=ease((t-a.at)/(b.at-a.at));const d=scene.drags.find(d=>d.start<=t&&t<=d.end);if(d){const p=ease((t-d.start)/(d.end-d.start));return[d.grab[0]+d.delta[0]*p,d.grab[1]+d.delta[1]*p]}return[a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k+Math.sin(k*Math.PI)*Math.min(17,Math.hypot(b.x-a.x,b.y-a.y)/19)]}
function statusIcons() {
  c.save();
  c.strokeStyle = 'rgba(255,255,255,.93)';
  c.fillStyle = 'rgba(255,255,255,.93)';
  c.lineWidth = 1.45;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  // Bluetooth: the familiar angular rune.
  c.beginPath();
  c.moveTo(1643, 5); c.lineTo(1643, 22); c.lineTo(1649, 17);
  c.lineTo(1638, 8); c.moveTo(1638, 19); c.lineTo(1649, 9);
  c.lineTo(1643, 5); c.stroke();
  // Wi-Fi: three nested arcs and a dot.
  c.beginPath(); c.arc(1679, 20, 12, Math.PI * 1.24, Math.PI * 1.76); c.stroke();
  c.beginPath(); c.arc(1679, 20, 8, Math.PI * 1.24, Math.PI * 1.76); c.stroke();
  c.beginPath(); c.arc(1679, 20, 4, Math.PI * 1.24, Math.PI * 1.76); c.stroke();
  c.beginPath(); c.arc(1679, 20, 1.05, 0, 2 * Math.PI); c.fill();
  // Battery outline, fill, and positive terminal.
  c.beginPath(); c.roundRect(1703, 8.5, 22, 10, 2.4); c.stroke();
  box([1705, 10.5, 17, 6], '#fff', .93, 1.2);
  box([1726, 11.5, 1.6, 4], '#fff', .8, .8);
  // Control Center's pair of toggle switches.
  box([1743, 8, 14, 4.8], '#fff', .85, 2.4);
  box([1743, 14, 14, 4.8], '#fff', .85, 2.4);
  c.fillStyle = '#4c4850';
  c.beginPath(); c.arc(1747, 10.4, 1.55, 0, 2 * Math.PI); c.fill();
  c.beginPath(); c.arc(1753, 16.4, 1.55, 0, 2 * Math.PI); c.fill();
  c.restore();
}
function render(timestamp:number){const t=Math.min(timestamp,13.2);c.drawImage(imgs['macos-wallpaper.jpg'],0,0,1920,1080);box([0,0,1920,1080],'#0b0611',.13);const events=[...scene.raises,...scene.terminals.flatMap((w,id)=>w.birth>=0?[{at:w.birth,id}]:[])].sort((a,b)=>a.at-b.at);const order=[0];for(const event of events){if(event.at>t)break;const i=order.indexOf(event.id);if(i>=0)order.splice(i,1);order.push(event.id)}order.forEach((id,i)=>windowAt(id,t,i===order.length-1));box([0,0,1920,27],'#222026',.53);text('',25,13.5,17,'#fff',false,true,'center');text('Ghostty',54,13.5,14.8,'#fff',false,true);[['File',132],['Edit',173],['View',217],['Window',270],['Help',354]].forEach(([s,x])=>text(String(s),Number(x),13.5,14.2,'#fff'));statusIcons();text('Sat Dec 5   2:38 PM',1906,13.5,14.4,'#fff',false,false,'right');box([815,1008,290,65],'#39353a',.76,16);['finder.png','notes.png','code.png','ghostty.png','trash.png'].forEach((name,i)=>c.drawImage(imgs[name],825+i*56,1010,53,53));if(timestamp<13.2){const [x,y]=pointer(t);c.save();c.translate(x,y);c.beginPath();c.moveTo(0,0);c.lineTo(.2,18.3);c.lineTo(4.9,14.2);c.lineTo(8.3,21.7);c.lineTo(11.5,20.2);c.lineTo(8.2,12.9);c.lineTo(15.3,12.9);c.closePath();c.fillStyle='#08080a';c.strokeStyle='white';c.lineWidth=1.2;c.fill();c.stroke();c.restore()}if(timestamp>13.6)box([0,0,1920,1080],'#000',ease((timestamp-13.6)/.55));if(timestamp>=13.2){const [fx,fy]=pointer(13.2),dt=timestamp-13.2,r=ease(dt/.1),x=fx+(Math.cos(dt*27)*38+Math.sin(dt*53)*9)*r,y=fy+(Math.sin(dt*27)*29+Math.cos(dt*47)*7)*r;c.save();c.translate(x,y);c.rotate(timestamp*12.7);c.drawImage(imgs['beachball.png'],-9,-9,18,18);c.restore()}slider.value=String(timestamp);clock.value=`${timestamp.toFixed(2)} s`}
Object.assign(window,{renderFrame:render});render(0);slider.addEventListener('input',()=>{const t=Number(slider.value);render(t);if(audio) audio.currentTime=t});let playing=false,last=0;button.onclick=()=>{playing=!playing;button.textContent=playing?'Pause':'Play';last=performance.now();if(audio){if(playing){audio.currentTime=Number(slider.value);void audio.play().catch(error=>console.error('Audio playback failed:',error))}else audio.pause()}if(playing)requestAnimationFrame(tick)};function tick(now:number){if(!playing)return;let t=Number(slider.value)+(now-last)/1000;last=now;if(t>=14.25){t=14.2333;playing=false;button.textContent='Play';audio?.pause()}render(t);if(playing)requestAnimationFrame(tick)}

const $=id=>document.getElementById(id), fields=[
 ['h','Bed thickness (m)',4,60,.2,6.2],['phi','Porosity (%)',10,40,.1,20.8],['sw','Water saturation (%)',10,100,.1,30.8],['ri','Invasion radius (m)',.1,1.2,.01,.5],['noise','Log noise SD (%)',0,15,1,0],['rw','Water Rw (Ω·m)',.01,.5,.01,.1],['mf','Filtrate Rmf (Ω·m)',.01,1,.01,.05],['mud','Mud Rm (Ω·m)',.1,2,.01,.5],['host','Shale (Ω·m)',.5,10,.1,2]]
let p,data,job,changed=false
function statusText(t,d=false){$('status').textContent=t;$('status').className=d?'status dirty':'status'}
function dirty(){changed=true;statusText('Inputs changed',true);$('note').textContent='Run again to update the displayed log.'}
fields.forEach(([id,name,min,max,step,v],i)=>{
 let el=document.createElement('div');el.className='field'
 let opts=' min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"'
 el.innerHTML='<div class=flex><label for="'+id+'">'+name+'</label><input required type=number id="'+id+'"'+opts+'></div><input aria-label="'+name+' slider" type=range id="'+id+'R"'+opts+'>'
 $(i<5?'inputs':'advanced').append(el)
 for(let suffix of ['','R'])$(id+suffix).oninput=e=>{$(id+(suffix?'':'R')).value=e.target.value;dirty()}
 $(id).oninvalid=()=>{if(i>=5)$('more').open=true}
})
function preset(){
 let vals=[[6.2,20.8,30.8],[20,34,30.8],[8,22,30.8],[59,25,100]][$('model').selectedIndex]
 fields.forEach(([id,,,,,v],i)=>$(id).value=$(id+'R').value=vals[i]??v);dirty()
}
$('model').onchange=preset
$('reset').onclick=()=>{preset();$('controls').requestSubmit()}
$('exportBtn').onclick=()=>$('downloads').showModal()
$('controls').onsubmit=e=>{
 e.preventDefault();if(job)job.terminate()
 let q=Object.fromEntries(fields.map(([id])=>[id,+$(id).value]));q.name=$('model').value
 changed=false;statusText('Computing…');$('run').disabled=true;$('exportBtn').disabled=true
 $('note').textContent='Solving the axisymmetric model…'
 job=new Worker('solver.js')
 job.onerror=()=>{statusText('Calculation failed',true);$('run').disabled=false;$('note').textContent='Check the inputs and retry.'}
 job.onmessage=({data:d})=>{
  if(d.error)return job.onerror()
  p=q;data=d;draw();$('run').disabled=false;$('exportBtn').disabled=false
  if(changed)dirty();else{statusText('●  Complete');$('note').textContent='Synthetic profile · '+d.out.length+' samples at 0.20 m spacing.'}
  job.terminate()
 }
 job.postMessage(q)
}
function draw(){
 let {out,rt,rx}=data,center=out.find(r=>r[0]===0),end=out.at(-1)[0]
 $('title').textContent=p.name+' · Sw '+p.sw+'%'
 $('params').textContent=fields.map(([k,n])=>n+': '+p[k]).join(' · ')
 $('cards').innerHTML=['Short · 16″','Long · 64″','Ratio · Q','Formation · Rt'].map((n,i)=>'<div class=box><small>'+n+'</small><strong>'+[center[1],center[2],center[3],rt][i].toFixed(2)+(i===2?'':' <span>Ω·m</span>')+'</strong></div>').join('')
 let y=d=>62+430*(d+end)/(2*end),top=y(-p.h/2),base=y(p.h/2)
 let s='<svg id="plot" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 532" font-family="Arial,sans-serif" font-size="13" fill="#395064"><defs><pattern id="sand" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#b08748"/><circle cx="7" cy="7" r="1" fill="#b08748"/></pattern><pattern id="shale" width="14" height="6" patternUnits="userSpaceOnUse"><path d="M0 1h10M5 4h9" stroke="#83929e"/></pattern></defs>'
 const rect=(x,t,w,h,c)=>s+='<rect x="'+x+'" y="'+t+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
 const line=(x,t,a,b,c='#dbe3e8',dash='')=>s+='<line x1="'+x+'" y1="'+t+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-dasharray="'+dash+'"/>'
 const label=(x,t,v,c='#385165',size=13)=>s+='<text x="'+x+'" y="'+t+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle">'+v+'</text>'
 rect(0,0,830,532,'white');rect(0,0,830,34,'#eef3f6');rect(72,62,748,430,'#fbfcfd');rect(72,top,748,base-top,'#fff8e9')
 ;[[34,'Depth'],[108,'Rock'],[220,'Radial zone'],[474,'Apparent resistivity (Ω·m)'],[734,'Ratio Q']].forEach(([x,t])=>label(x,22,t))
 label(34,52,'m');label(220,52,'±1.2 m')
 let f=Math.exp(1.96*p.noise/100),v=out.flatMap(r=>r.slice(1,3)),lo=Math.floor(Math.log10(Math.min(...v)/f)),hi=Math.ceil(Math.log10(Math.max(...v)*f))
 if(hi-lo<2)lo--
 let X=a=>304+336*(Math.log10(a)-lo)/(hi-lo),max=Math.ceil(Math.max(1.5,...out.map(r=>r[3]))*2)/2,Q=a=>656+164*a/max
 for(let i=lo;i<=hi;i++)for(let k=1;k<10;k++){if(i===hi&&k>1)continue;let x=X(k*10**i);line(x,62,x,492,k===1?'#b9c9d0':'#e8e9e6');if(k===1)label(x,52,Number((10**i).toPrecision(3)))}
 for(let i=0;i<=4;i++){let a=i*max/4;line(Q(a),62,Q(a),492);label(Q(a),52,+a.toFixed(2))}
 let step=end<=7?1:end<=15?2:5
 for(let i=-Math.floor(end/step)*step;i<=end;i+=step){line(70,y(i),820,y(i));label(34,y(i)+4,i)}
 rect(72,62,72,430,'#c9d4da');rect(72,62,72,430,'url(#shale)');rect(72,top,72,base-top,'#f6dcaa');rect(72,top,72,base-top,'url(#sand)')
 rect(155,62,130,430,'#c3ced6');rect(155,top,130,base-top,'#f2cf94');let w=p.ri*54
 rect(220-w,top,2*w,base-top,'#88d3c4');rect(214.6,62,10.8,430,'#254355')
 for(let a of [top,base])line(70,a,820,a,'#b7965d','5 4')
 line(Q(1),62,Q(1),492,'#7856a3','4 4')
 for(let [i,c] of [[1,'#007d83'],[2,'#d15729'],[3,'#7651a2']]){
 let pts=k=>out.map(r=>(i===3?Q(r[i]):X(r[i]*k))+','+y(r[0]))
 if(i!==3&&p.noise)s+='<polygon points="'+pts(f).concat(pts(1/f).reverse()).join(' ')+'" fill="'+c+'" opacity=".14"/>'
 s+='<polyline points="'+pts(1).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="2.6"/>'
 }
 label(109,516,'Sand / shale');label(220,516,'Mud · Invasion','#00786e');label(474,516,'Logarithmic scale');label(735,516,'Dashed: Q = 1')
 $('chart').innerHTML=s+'<path id="cursor" stroke="#183143" stroke-dasharray="3 3"/></svg>'
 function read(d){
 let [z,a,b,q]=out[Math.max(0,Math.min(out.length-1,Math.round((d+end)*5)))]
 $('cursor').setAttribute('d','M70 '+y(z)+'H820')
 $('point').textContent='Depth '+z.toFixed(2)+' m   |   Short '+a.toFixed(3)+' Ω·m   |   Long '+b.toFixed(3)+' Ω·m   |   Q '+q.toFixed(3)
 }
 read(0);$('plot').onpointermove=$('plot').onpointerdown=e=>{let b=$('plot').getBoundingClientRect();read(((e.clientY-b.top)*532/b.height-62)*2*end/430-end)}
}
function save(ext){
 let rows=data.out,dl=b=>{let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='CamLogSim_'+p.name.split(' ')[0]+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 if(ext==='png'){
 let pic=new Image(),canvas=document.createElement('canvas');canvas.width=1660;canvas.height=1164
 pic.onload=()=>{let ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1660,1164);ctx.fillStyle='#183143';ctx.font='bold 28px Arial';ctx.fillText('CamLogSim   /   '+$('title').textContent+'   ·   Short: teal    Long: orange',30,54);ctx.drawImage(pic,0,100,1660,1064);canvas.toBlob(dl)}
 let svg=$('plot').cloneNode(true);svg.querySelector('#cursor').remove();svg.setAttribute('width',1660);svg.setAttribute('height',1064);pic.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));return
 }
 let las=ext==='las'
 let lines=las?['~Version Information','VERS. 2.0 : CWLS','WRAP. NO : One line per depth','~Well Information','STRT.M '+rows[0][0]+' : Start','STOP.M '+rows.at(-1)[0]+' : Stop','STEP.M 0.20 : Step','NULL. -999.25 : Missing','WELL. CamLogSim : Synthetic','~Curve Information','DEPT.M : Relative source depth','N16.OHMM : Short normal','N64.OHMM : Long normal','Q. : Long over short','~Other',JSON.stringify(p).replace(/[^ -~]/g,' '),'~ASCII']:['depth_m,short_ohm_m,long_ohm_m,Q']
 dl(new Blob([lines.concat(rows.map(r=>r.map(v=>v.toFixed(7)).join(las?' ':','))).join('\n')+'\n'],{type:'text/plain'}))
}
$('controls').requestSubmit()

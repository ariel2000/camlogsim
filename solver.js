// Axisymmetric DC finite volumes. Lower band storage: A[i,i-k] at i*stride+k.
function solve(p){
 const {h,phi,sw,rw,mf,ri,mud,host}=p, rt=rw/(phi*sw/10000)**2,rx=mf/(phi*Math.max(80,sw)/10000)**2
 const grid=(ends,step)=>{
  let a=[0],s=0
  for(let end of [...new Set(ends)].sort((a,b)=>a-b)){
   let n=Math.ceil((end-s)/step-1e-9)
   for(let i=1;i<=n;i++)a.push(s+(end-s)*i/n)
   s=end
  }
  while(s<100){s=Math.min(100,s*1.19);a.push(s)}
  return a
 }
 let r=grid([.1,ri,1.2],.04),z=grid([h/2,h/2+4],.05)
 z=z.slice(1).reverse().map(v=>-v).concat(z)
 const w=r.length-1,N=(z.length-1)*w,b=w+1,A=new Float64Array(N*b),rho=new Float64Array(N)
 function edge(i,k,g){A[i*b]+=g;A[(i-k)*b]+=g;A[i*b+k]=-g}
 for(let i=0;i<N;i++){
  let j=i%w,k=Math.floor(i/w),dz=z[k+1]-z[k],dr=r[j+1]-r[j],area=Math.PI*(r[j+1]**2-r[j]**2)
  let v=rho[i]=r[j]<.1?mud:Math.abs(z[k]+z[k+1])<h?(r[j]<ri?rx:rt):host
  if(j)edge(i,1,4*Math.PI*r[j]*dz/(v*dr+rho[i-1]*(r[j]-r[j-1])))
  if(k)edge(i,w,2*area/(v*dz+rho[i-w]*(z[k]-z[k-1])))
  if(!k||i>=N-w)A[i*b]+=2*area/(v*dz)
  if(j===w-1)A[i*b]+=4*Math.PI*100*dz/(v*dr)
 }
 for(let i=0;i<N;i++){
  let t=i*b,m=Math.min(i,w)
  for(let k=m;k>=0;k--){
   let v=A[t+k],u=t-k*b-k
   for(let j=k+1;j<=m;j++)v-=A[t+j]*A[u+j]
   A[t+k]=k?v/A[t-k*b]:Math.sqrt(v)
  }
 }
 let out=[],x=new Float64Array(N),mid=(z.length-1)/2
 for(let l=-Math.round(h*2.5)-10;l<=Math.round(h*2.5)+10;l++){
  let depth=l/5,src=(mid+l*4)*w
  x.fill(0);x[src-w]=x[src]=.5
  for(let i=src-w;i<N;i++){
   let v=x[i],t=i*b
   for(let j=1;j<=w;j++)v-=A[t+j]*x[i-j]
   x[i]=v/A[t]
  }
  for(let i=N-1;i>=src;i--){
   let v=x[i],m=Math.min(w,N-i-1)
   for(let j=1;j<=m;j++)v-=A[i*b+j*(b+1)]*x[i+j]
   x[i]=v/A[i*b]
  }
  let [a,c]=[.4064,1.6256].map(L=>{
   let d=L*20-.5,k=Math.floor(d)
   return 4*Math.PI*L*(x[src+k*w]*(1-d+k)+x[src+(k+1)*w]*(d-k))
  })
  if(!(a>0&&c>0))throw Error('Numerical failure')
  out.push([depth,a,c,c/a])
 }
 return {out,rt,rx}
}
if(typeof self!=='undefined')self.onmessage=e=>{try{self.postMessage(solve(e.data))}catch(err){self.postMessage({error:err.message})}}
else module.exports=solve

const solve=require('./solver.js')
for(const [h,phi,sw,a,b] of [[6.2,20.8,30.8,7.81710231,15.057299],[20,34,30.8,3.67403304,8.67414024],[8,22,30.8,7.55587522,15.91661799],[59,25,100,1.24711167,1.65043241]]){
 const {out}=solve({h,phi,sw,ri:.5,rw:.1,mf:.05,mud:.5,host:2})
 const [,x,y]=out.find(row=>row[0]===0)
 if(!(Math.max(Math.abs(x/a-1),Math.abs(y/b-1))<.006))throw Error('Centre mismatch: '+h)
 console.log(h,x,y)
}
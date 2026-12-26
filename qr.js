// QR Model 2, version 5-L, 108 data words + 26 Reed–Solomon words, mask 0.
export function matrix(value){
 const bytes=new TextEncoder().encode(value);
 if(bytes.length>106)throw Error('Слишком длинная ссылка');
 const bits=[];
 const write=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>i)&1)};
 write(4,4);write(bytes.length,8);for(const b of bytes)write(b,8);write(0,4);
 let pad=236;while(bits.length<864){write(pad,8);pad^=253}
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a=(a<<1)^((a&128)?285:0)}return r}
 let g=[1],x=1;
 for(let i=0;i<26;i++){
  const p=[...g,0];g.forEach((v,j)=>p[j+1]^=mul(x,v));g=p;x=mul(x,2);
 }
 const ecc=Array(26).fill(0);
 for(let i=0;i<864;i+=8){
  let b=0;for(let j=0;j<8;j++)b=b*2+bits[i+j];
  const f=b^ecc.shift();ecc.push(0);for(let j=0;j<26;j++)ecc[j]^=mul(g[j+1],f);
 }
 ecc.forEach(v=>write(v,8));
 const n=37,a=Array.from({length:n},()=>Array(n).fill(null));
 for(const [cx,cy] of [[3,3],[33,3],[3,33],[30,30]]){
  const align=cx===30,d=align?2:4;
  for(let y=-d;y<=d;y++)for(let x=-d;x<=d;x++){
   const k=Math.max(Math.abs(x),Math.abs(y));
   if(a[cy+y]?.[cx+x]===null)a[cy+y][cx+x]=align?k!==1:k!==2&&k!==4;
  }
 }
 for(let i=8;i<29;i++)a[i][6]=a[6][i]=!(i%2);
 for(let i=0;i<15;i++){
  const bit=!!(0x77c4>>i&1);
  a[i<6?i:i<8?i+1:n-15+i][8]=bit;
  a[8][i<8?n-1-i:i===8?7:14-i]=bit;
 }
 a[29][8]=true;
 let at=0,up=true;
 for(let c=36;c>0;c-=2){
  if(c===6)c--;
  for(let i=0;i<n;i++){
   const y=up?36-i:i;
   for(const x of [c,c-1])if(a[y][x]===null)a[y][x]=Boolean(bits[at++])!==((y+x)%2===0);
  }
  up=!up;
 }
 return a;
}
export function qr(value){
 let d='';matrix(value).forEach((row,y)=>row.forEach((v,x)=>{if(v)d+='M'+(x+4)+' '+(y+4)+'h1v1h-1Z'}));
 return '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 45 45" shape-rendering="crispEdges"><rect width="45" height="45" fill="white"/><path d="'+d+'"/></svg>';
}
export function showStoreQr(qrButton,closeLabel){
 const d=document.createElement('dialog');d.className='store-qr-dialog';d.setAttribute('aria-label','NoStore QR');
 const close=document.createElement('button');close.className='qr-dismiss';close.onclick=()=>d.close();close.setAttribute('aria-label',closeLabel);
 close.innerHTML=qr('https://nostore.store/');
 d.append(close);d.onclick=()=>d.close();
 d.addEventListener('close',()=>{d.remove();qrButton.focus({preventScroll:true})},{once:true});
 document.body.append(d);d.showModal();close.focus();
}

export function showStoreAbout({el,btn,L,t,attribution,sourceDate}){
 const d=el('dialog','picker about-store');d.setAttribute('aria-label',L('О NoStore','About NoStore'));
 d.append(el('h2','',L('О NoStore','About NoStore')),attribution(sourceDate));
 d.append(btn(t('Закрыть'),()=>d.close(),'glass action'));
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}

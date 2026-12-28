/* Pure-JS offline ISO/IEC 18004 QR Code generator (Byte mode, EC Level L, Versions 1-10). Zero dependencies. */
(function(root){
/* GF(256) with primitive polynomial 0x11D */
const EXP=new Uint8Array(512),LOG=new Uint8Array(256);
for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x=x<<1;if(x&256)x^=0x11D;}
for(let i=255;i<512;i++)EXP[i]=EXP[i-255];
const gmul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;

function rsGen(deg){
  let p=[1];
  for(let i=0;i<deg;i++){
    const nx=new Array(p.length+1).fill(0),r=EXP[i];
    for(let j=0;j<p.length;j++){nx[j]^=p[j];nx[j+1]^=gmul(p[j],r);}
    p=nx;
  }
  return p;
}
function rsEncode(data,ecLen){
  const gen=rsGen(ecLen),rem=new Uint8Array(ecLen);
  for(const b of data){
    const factor=b^rem[0];
    for(let i=0;i<ecLen-1;i++)rem[i]=rem[i+1]^gmul(gen[i+1],factor);
    rem[ecLen-1]=gmul(gen[ecLen],factor);
  }
  return rem;
}
/* [v, dataTotal, blocks: [[count, dataPerBlock, ecPerBlock], ...], alignCenters] */
const VER=[
  null,
  [1,19,[[1,19,7]],[]],
  [2,34,[[1,34,10]],[6,18]],
  [3,55,[[1,55,15]],[6,22]],
  [4,80,[[1,80,20]],[6,26]],
  [5,108,[[1,108,26]],[6,30]],
  [6,136,[[2,68,18]],[6,34]],
  [7,156,[[2,78,20]],[6,22,38]],
  [8,194,[[2,97,24]],[6,24,42]],
  [9,232,[[2,116,30]],[6,26,46]],
  [10,274,[[2,68,18],[2,69,18]],[6,28,50]]
];
function formatBits(mask){
  let d=(1<<3)|mask,r=d<<10;
  for(let i=14;i>=10;i--)if((r>>i)&1)r^=0x537<<(i-10);
  return ((d<<10)|r)^0x5412;
}
function versionBits(v){
  let r=v<<12;
  for(let i=17;i>=12;i--)if((r>>i)&1)r^=0x1F25<<(i-12);
  return (v<<12)|r;
}
function toUtf8(str){
  if(typeof TextEncoder!=="undefined")return Array.from(new TextEncoder().encode(str));
  const out=[];
  for(let i=0;i<str.length;i++){
    const c=str.charCodeAt(i);
    if(c<128)out.push(c);
    else if(c<2048){out.push(0xC0|(c>>6),0x80|(c&0x3F));}
    else{out.push(0xE0|(c>>12),0x80|((c>>6)&0x3F),0x80|(c&0x3F));}
  }
  return out;
}
function encode(text){
  const bytes=toUtf8(String(text));
  let spec=null;
  for(let v=1;v<=10;v++){
    const cap=VER[v][1]-(v<10?2:3);
    if(bytes.length<=cap){spec=VER[v];break;}
  }
  if(!spec)throw new Error("QR payload too long: "+bytes.length);
  const [v,dataTotal,blockSpecs,align]=spec,N=4*v+17;
  /* build data bits */
  const bits=[];
  const push=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>i)&1);};
  push(4,4); /* Byte mode */
  push(bytes.length,v<10?8:16);
  for(const b of bytes)push(b,8);
  const maxBits=dataTotal*8;
  for(let i=0;i<4&&bits.length<maxBits;i++)bits.push(0);
  while(bits.length%8)bits.push(0);
  const dc=[];
  for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];dc.push(b);}
  for(let p=0;dc.length<dataTotal;p++)dc.push(p%2?0x11:0xEC);
  /* split blocks, compute RS, interleave */
  const dBlocks=[],eBlocks=[];let off=0;
  for(const [cnt,dLen,eLen] of blockSpecs){
    for(let c=0;c<cnt;c++){const blk=dc.slice(off,off+dLen);off+=dLen;dBlocks.push(blk);eBlocks.push(rsEncode(blk,eLen));}
  }
  const codewords=[];
  const maxD=Math.max(...dBlocks.map(b=>b.length)),maxE=Math.max(...eBlocks.map(b=>b.length));
  for(let i=0;i<maxD;i++)for(const b of dBlocks)if(i<b.length)codewords.push(b[i]);
  for(let i=0;i<maxE;i++)for(const b of eBlocks)if(i<b.length)codewords.push(b[i]);
  /* place function patterns */
  const mat=Array.from({length:N},()=>new Uint8Array(N));
  const fn=Array.from({length:N},()=>new Uint8Array(N));
  const set=(r,c,val,isFn)=>{if(r>=0&&r<N&&c>=0&&c<N){mat[r][c]=val?1:0;if(isFn)fn[r][c]=1;}};
  const finder=(r0,c0)=>{
    for(let dr=-1;dr<=7;dr++)for(let dc=-1;dc<=7;dc++){
      const in7=dr>=0&&dr<=6&&dc>=0&&dc<=6;
      const dark=in7&&(dr===0||dr===6||dc===0||dc===6||(dr>=2&&dr<=4&&dc>=2&&dc<=4));
      set(r0+dr,c0+dc,dark,true);
    }
  };
  finder(0,0);finder(0,N-7);finder(N-7,0);
  for(let i=8;i<N-8;i++){set(6,i,i%2===0,true);set(i,6,i%2===0,true);}
  set(4*v+9,8,1,true);
  for(const r of align)for(const c of align){
    if(fn[r][c])continue;
    for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){
      const dark=Math.max(Math.abs(dr),Math.abs(dc))!==1;
      set(r+dr,c+dc,dark,true);
    }
  }
  /* reserve format areas */
  for(let i=0;i<=8;i++){fn[8][i]=1;fn[i][8]=1;}
  for(let i=0;i<8;i++)fn[8][N-1-i]=1;
  for(let i=0;i<7;i++)fn[N-1-i][8]=1;
  /* place version info (v >= 7) */
  if(v>=7){
    const vb=versionBits(v);
    for(let i=0;i<18;i++){const b=(vb>>i)&1,r=Math.floor(i/3),c=N-11+(i%3);set(r,c,b,true);set(c,r,b,true);}
  }
  /* place data bits in upward/downward 2-col zigzag */
  let bi=0,totalBits=codewords.length*8,up=true;
  for(let col=N-1;col>=1;col-=2){
    if(col===6)col=5;
    for(let step=0;step<N;step++){
      const r=up?N-1-step:step;
      for(let k=0;k<2;k++){
        const c=col-k;
        if(!fn[r][c]){const bit=bi<totalBits?(codewords[bi>>3]>>(7-(bi&7)))&1:0;mat[r][c]=bit;bi++;}
      }
    }
    up=!up;
  }
  /* evaluate all 8 mask patterns and choose minimum penalty */
  const maskFns=[
    (r,c)=>(r+c)%2===0,(r)=>r%2===0,(_,c)=>c%3===0,(r,c)=>(r+c)%3===0,
    (r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2===0,(r,c)=>((r*c)%2+(r*c)%3)===0,
    (r,c)=>(((r*c)%2+(r*c)%3)%2)===0,(r,c)=>(((r+c)%2+(r*c)%3)%2)===0
  ];
  function applyMask(m){
    const g=mat.map(row=>row.slice()),mf=maskFns[m];
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!fn[r][c]&&mf(r,c))g[r][c]^=1;
    const fb=formatBits(m);
    const coords1=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const coords2=[[N-1,8],[N-2,8],[N-3,8],[N-4,8],[N-5,8],[N-6,8],[N-7,8],[8,N-8],[8,N-7],[8,N-6],[8,N-5],[8,N-4],[8,N-3],[8,N-2],[8,N-1]];
    for(let i=0;i<15;i++){const b=(fb>>(14-i))&1;g[coords1[i][0]][coords1[i][1]]=b;g[coords2[i][0]][coords2[i][1]]=b;}
    return g;
  }
  function penalty(g){
    let p=0,dark=0;
    for(let r=0;r<N;r++){
      let run=1;
      for(let c=0;c<N;c++){
        if(g[r][c])dark++;
        if(c>0){if(g[r][c]===g[r][c-1])run++;else{if(run>=5)p+=run-2;run=1;}}
      }
      if(run>=5)p+=run-2;
    }
    for(let c=0;c<N;c++){
      let run=1;
      for(let r=1;r<N;r++){if(g[r][c]===g[r-1][c])run++;else{if(run>=5)p+=run-2;run=1;}}
      if(run>=5)p+=run-2;
    }
    for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++){
      const s=g[r][c]+g[r][c+1]+g[r+1][c]+g[r+1][c+1];if(s===0||s===4)p+=3;
    }
    p+=Math.floor(Math.abs(dark*100/(N*N)-50)/5)*10;
    return p;
  }
  let best=null,bestP=Infinity;
  for(let m=0;m<8;m++){const g=applyMask(m),p=penalty(g);if(p<bestP){bestP=p;best=g;}}
  return {version:v,size:N,grid:best};
}
function qrSvg(text,px){
  const {size,grid}=encode(text),q=4,tot=size+q*2,w=px||104;
  let d="";
  for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(grid[r][c])d+=`M${c+q},${r+q}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tot} ${tot}" width="${w}" height="${w}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${tot}" height="${tot}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
}
root.QR={encode,qrSvg,formatBits,versionBits};
if(typeof module!=="undefined")module.exports=root.QR;
})(typeof window!=="undefined"?window:globalThis);

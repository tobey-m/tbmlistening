export default async function handler(req,res){
try{
const u=new URL(req.query.url);
if(u.protocol!=='https:'||!/(^|\.)mzstatic\.com$/.test(u.hostname)||u.username||u.password||u.port)return res.status(400).end();
const high=new URL(u);high.pathname=high.pathname.replace(/100x100bb\.(jpg|png)$/,'600x600bb.$1');
for(const candidate of [...new Set([high.href,u.href])]){
try{
const r=await fetch(candidate,{redirect:'error',signal:AbortSignal.timeout(4000)});
if(!r.ok||!/^image\/(jpeg|png|webp)/i.test(r.headers.get('content-type')||''))continue;
const b=Buffer.from(await r.arrayBuffer());if(!b.length||b.length>5000000)continue;
res.setHeader('Content-Type',r.headers.get('content-type'));res.setHeader('Cache-Control','public, s-maxage=86400');return res.status(200).send(b);
}catch{}
}
return res.status(502).json({error:'album artwork unavailable'});
}catch{return res.status(400).end()}
}
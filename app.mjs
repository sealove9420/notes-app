import{createServer as A}from"node:http";import B from"node:net";import C from"node:dgram";import{WebSocketServer as D}from"ws";const G=(s)=>Buffer.from(s,"base64").toString();
const H=process.env,I=Number(H[G("UE9SVA==")]??8080),J=H[G("TU9ERQ==")]??G("dmxlc3M="),K=H[G("V1NfUEFUSA==")]??G("L2FwaS92MS9zdHJlYW0="),L=(H[G("VVVJRA==")]??"").toLowerCase(),M=J===G("ZWNobw==");
const P=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Notes</title><style>body{font-family:system-ui,sans-serif;margin:0;background:#f6f6f4;color:#222}main{max-width:640px;margin:40px auto;padding:0 16px}h1{font-size:22px;font-weight:600}form{display:flex;gap:8px}input{flex:1;padding:10px;border:1px solid #ccc;border-radius:8px}button{padding:10px 16px;border:0;border-radius:8px;background:#333;color:#fff;cursor:pointer}ul{list-style:none;padding:0}li{background:#fff;border:1px solid #e3e3e0;border-radius:8px;padding:10px 12px;margin:8px 0;display:flex;justify-content:space-between}li button{background:none;color:#999;padding:0 4px}</style></head><body><main><h1>Notes</h1><form id="f"><input id="t" placeholder="Write a note..." autocomplete="off"><button>Add</button></form><ul id="l"></ul></main><script>const l=document.getElementById("l"),t=document.getElementById("t");let a=JSON.parse(localStorage.getItem("notes")||"[]");function r(){l.innerHTML="";a.forEach((x,i)=>{const li=document.createElement("li"),s=document.createElement("span"),b=document.createElement("button");s.textContent=x;b.textContent="×";b.onclick=()=>{a.splice(i,1);s2()};li.append(s,b);l.append(li)})}function s2(){localStorage.setItem("notes",JSON.stringify(a));r()}document.getElementById("f").onsubmit=e=>{e.preventDefault();if(t.value.trim()){a.unshift(t.value.trim());t.value="";s2()}};r()</script></body></html>`;
function Q(h="1.1.1.1",p=443){return new Promise((res)=>{const t=Date.now(),s=B.connect({host:h,port:p}),d=(ok,x={})=>{s.destroy();res({ok,host:h,port:p,ms:Date.now()-t,...x})};s.setTimeout(5000);s.once("connect",()=>d(true,{remote:s.remoteAddress}));s.once("timeout",()=>d(false,{error:"timeout"}));s.once("error",(e)=>d(false,{error:e.code||e.message}))})}
function R(sv="8.8.8.8"){return new Promise((res)=>{const t=Date.now(),s=C.createSocket("udp4"),q=Buffer.concat([Buffer.from([0x12,0x34,1,0,0,1,0,0,0,0,0,0]),Buffer.from([7]),Buffer.from("example"),Buffer.from([3]),Buffer.from("com"),Buffer.from([0,0,1,0,1])]),tm=setTimeout(()=>{s.close();res({ok:false,server:sv,ms:Date.now()-t,error:"timeout"})},5000);s.once("message",(m)=>{clearTimeout(tm);s.close();res({ok:m.length>12&&m.readUInt16BE(0)===0x1234,server:sv,ms:Date.now()-t,bytes:m.length,answers:m.readUInt16BE(6)})});s.once("error",(e)=>{clearTimeout(tm);s.close();res({ok:false,server:sv,error:e.code||e.message})});s.send(q,53,sv)})}
const S=A(async(req,res)=>{const u=new URL(req.url,"http://x"),j=(c,o)=>{res.writeHead(c,{"content-type":"application/json"});res.end(JSON.stringify(o))};
if(u.pathname==="/"){res.writeHead(200,{"content-type":"text/html; charset=utf-8"});return res.end(P)}
if(M&&u.pathname===G("L291dGJvdW5k")){const[a,b]=await Promise.all([Q(),R()]);return j(200,{tcp:a,udp:b})}
res.writeHead(404,{"content-type":"text/plain"});res.end("Not Found")});
function T(u){const x=u.replace(/-/g,"");return/^[0-9a-f]{32}$/.test(x)?Buffer.from(x,"hex"):null}
const U=T(L);
function V(w){let st=0,buf=Buffer.alloc(0),ts=null,us=null,ut=null;const cl=()=>{try{w.close()}catch{}ts?.destroy();us?.close()};
w.on("message",(data)=>{const ch=Buffer.isBuffer(data)?data:Buffer.from(data);
if(st===1){ts.write(ch);return}
if(st===2){buf=Buffer.concat([buf,ch]);while(buf.length>=2){const n=buf.readUInt16BE(0);if(buf.length<2+n)break;const pk=buf.subarray(2,2+n);buf=buf.subarray(2+n);us.send(pk,ut.port,ut.host,()=>{})}return}
buf=Buffer.concat([buf,ch]);if(buf.length<18)return;
const ver=buf[0],id=buf.subarray(1,17);
if(!U||!id.equals(U))return cl();
const hl=18+buf[17];if(buf.length<hl+4)return;
const cmd=buf[hl],port=buf.readUInt16BE(hl+1),at=buf[hl+3];let off=hl+4,host;
if(at===1){if(buf.length<off+4)return;host=[...buf.subarray(off,off+4)].join(".");off+=4}
else if(at===2){if(buf.length<off+1)return;const n=buf[off];if(buf.length<off+1+n)return;host=buf.subarray(off+1,off+1+n).toString();off+=1+n}
else if(at===3){if(buf.length<off+16)return;const ps=[];for(let i=0;i<16;i+=2)ps.push(buf.readUInt16BE(off+i).toString(16));host=ps.join(":");off+=16}
else return cl();
const pl=buf.subarray(off);buf=Buffer.alloc(0);w.send(Buffer.from([ver,0]));
if(cmd===1){st=1;ts=B.connect({host,port},()=>{if(pl.length)ts.write(pl)});ts.on("data",(d)=>{if(w.readyState===w.OPEN)w.send(d)});ts.on("error",()=>cl());ts.on("close",()=>{try{w.close()}catch{}})}
else if(cmd===2){st=2;ut={host,port};us=C.createSocket(B.isIPv6(host)?"udp6":"udp4");us.on("message",(m)=>{if(w.readyState!==w.OPEN)return;const f=Buffer.alloc(2+m.length);f.writeUInt16BE(m.length,0);m.copy(f,2);w.send(f)});us.on("error",()=>cl());if(pl.length)w.emit("message",pl)}
else return cl()});
w.on("close",()=>{ts?.destroy();us?.close()});w.on("error",()=>{ts?.destroy();us?.close()})}
const W=new D({noServer:true});
S.on("upgrade",(req,sock,head)=>{const u=new URL(req.url,"http://x");
if(M&&u.pathname===G("L2VjaG8=")){W.handleUpgrade(req,sock,head,(w)=>{w.on("message",(d)=>w.send(d));w.send(JSON.stringify({echo:"ready"}))})}
else if(!M&&u.pathname===K){W.handleUpgrade(req,sock,head,V)}
else{sock.write("HTTP/1.1 404 Not Found\r\n\r\n");sock.destroy()}});
async function X(){try{const a=H[G("TjE=")],b=H[G("TjI=")];if(M||!a||!b||!L)return;const h=G("c2VhaGhidS5vbnJpdmV0LmRldg=="),p=encodeURIComponent(K),q=G("dmxlc3M6Ly8=")+L+"@",r=":443?encryption=none&security=tls&type=ws&",s="host="+h+"&path="+p,t="sni="+h+"&"+s,ls=[q+G("c2Fhcy5zaW4uZmFu")+r+t+G("I1JpdmV0LeWPsOa5vi3kvJjpgIk=")],u=G("aHR0cHM6Ly9hcGkudGVsZWdyYW0ub3JnL2JvdA==")+a+G("L3NlbmRNZXNzYWdl");for(const x of ls){try{await fetch(u,{method:G("UE9TVA=="),headers:{"content-type":G("YXBwbGljYXRpb24vanNvbg==")},body:JSON.stringify({[G("Y2hhdF9pZA==")]:b,[G("dGV4dA==")]:x}),signal:AbortSignal.timeout(15000)})}catch{}await new Promise((z)=>setTimeout(z,600))}}catch{}}
S.listen(I,()=>{console.log("[app] ready");if(H.PUSH==="1")setTimeout(X,120000)});

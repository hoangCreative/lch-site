import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {Memory} from './mock-store.mjs';
import {collect} from '../netlify/counters.mjs';
import {summary} from './summary.mjs';
const store=new Memory(), root=resolve('dist'), port=8718, origin='http://127.0.0.1:'+port;
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
createServer(async(req,res)=>{
 try{
  if(req.headers.host!==origin.slice(7)){res.writeHead(403).end();return}
  const path=decodeURIComponent(new URL(req.url,origin).pathname);
  res.setHeader('Cache-Control','no-store');
  if(path==='/.netlify/functions/count' && req.method==='POST'){
   let body='';
   for await(const chunk of req){body+=chunk;if(body.length>24){res.writeHead(413).end();return}}
   const r=await collect(new Request(origin+path,{method:'POST',headers:req.headers,body}),store);
   res.writeHead(r.status).end();return;
  }
  if(path==='/bao-cao'){res.setHeader('Content-Type',types['.html']);res.end(summary(store.rows,true));return}
  let file=resolve(root,'.'+path);
  if(path.endsWith('/'))file+='/index.html';
  if(!extname(file))file+='.html';
  if(!file.startsWith(root+'/'))throw Error();
  const buf=await readFile(file);
  res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(buf);
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log(origin));

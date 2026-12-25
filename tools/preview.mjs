import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {Memory} from './mock-store.mjs';
import {collect,day} from '../netlify/counters.mjs';
import {summary} from './summary.mjs';
const store=new Memory(), root=resolve('dist'), port=Number(process.env.PORT || 8731), origin='http://127.0.0.1:'+port;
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
  if(path==='/bao-cao-mau'){
   const sample={visit:120,'trial-view':100,'trial-start':75,'trial-edit':60,'trial-review':52,'trial-finish':27,'trial-copy':12,'trial-course':6,'trial-measure':5,'apply-open':22,'apply-answer':18,'apply-hit':9,'apply-solved':15,intro:58,start:50,finish:26,after:2,contact:5,'view-bat':8,'ask-bat':3,'ask-private':2};
   [50,49,47,47,46,46,45,33,33,33,31,30,30,30,28,27].forEach((n,i)=>sample['question-'+(i+1)]=n);
   const rows=Object.entries(sample).map(([key,n])=>[day()+'/'+key,n]);
   res.setHeader('Content-Type','text/html; charset=utf-8');
   res.end(summary(rows,true).replace('DỮ LIỆU THỬ TRÊN MÁY','VÍ DỤ GIẢ LẬP · KHÔNG PHẢI NGƯỜI HỌC THẬT').replace('Chỉ tính thử nghiệm từ khi bật máy chủ preview.','Các số này chỉ để minh họa cách đọc báo cáo.'));return;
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

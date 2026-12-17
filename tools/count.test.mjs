import test from 'node:test';
import assert from 'node:assert/strict';
import {collect,day} from '../netlify/counters.mjs';
import {Memory} from './mock-store.mjs';
import {summary} from './summary.mjs';
import count from '../netlify/functions/count.mjs';
const origin='https://example.org';
const post=(body,headers={})=>new Request(origin,{method:'POST',headers:{origin,...headers},body});
test('only anonymous named steps, same origin and POST',async()=>{
 let store=new Memory();
 for(const [req,code] of [[post('C1:2'),400],[post('constructor'),400],[post('finish',{origin:'https://other.example'}),403],[new Request(origin),405],[post('start',{dnt:'1'}),204],[post('finish',{'sec-gpc':'1'}),204]]){
 assert.equal((await collect(req,store)).status,code)}
 assert.equal(store.rows.size,0);
});
test('simultaneous writes, Vietnam day boundary, report',async()=>{
 assert.equal(day(Date.parse('2026-12-17T17:00Z')),'2026-12-18');
 let store=new Memory();
 await Promise.all(Array.from({length:15},()=>collect(post('start'),store)));
 assert.equal(store.rows.get(day()+'/start'),15);
 await collect(post('finish'),store);
 assert.match(summary(store.rows),/7%/);
});
test('deploy preview does not touch production storage',async()=>{

 assert.equal((await count(post('start'))).status,204);
});
import {getStore} from '@netlify/blobs';
test('Netlify SDK writes only with a matching revision',async()=>{
 let value;
 const fake=async(url,opts)=>{
  if(opts.method.toUpperCase()==='GET')return value?new Response(value,{headers:{etag:'revision'}}):new Response(null,{status:404});
  assert.equal(opts.method.toUpperCase(),'PUT');
  const headers=new Headers(opts.headers);
  assert.equal(value?headers.get('if-match'):headers.get('if-none-match'),value?'revision':'*');
  value=await new Response(opts.body).text();
  return new Response(null,{status:200,headers:{etag:'revision'}});
 };
 const store=getStore({name:'mock',siteID:'mock',token:'test',fetch:fake,edgeURL:origin,uncachedEdgeURL:origin,consistency:'strong'});
 for(let i=0;i<2;i++)assert.equal((await collect(post('visit'),store)).status,204);
 assert.equal(value,'2');
});
test('release verification reads storage and keeps synthetic counts out of reports',async()=>{
 const store=new Memory();
 const verify=()=>collect(post('visit',{'x-aim-check':'readback'}),store);
 for(let i=0;i<2;i++)assert.equal((await verify()).headers.get('x-aim-verified'),'stored');
 assert.equal(store.rows.get('checks/'+day()+'/visit'),2);
 assert.equal(store.rows.has(day()+'/visit'),false);
 const drop=new Memory();
 drop.set=async()=>({modified:true});
 assert.equal((await collect(post('visit',{'x-aim-check':'readback'}),drop)).status,503);
 assert.equal((await collect(post('visit'),store)).headers.has('x-aim-verified'),false);
});

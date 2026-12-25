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
test('lesson events and seven-day report exclude content, old rows and synthetic probes', async () => {
  const store = new Memory();
  const steps = ['trial-view','trial-start','trial-edit','trial-review','trial-finish',
    'trial-copy','trial-measure','trial-course','trial-contact'];
  for (const step of steps) {
    assert.equal((await collect(post(step),store)).status,204);
    assert.equal(store.rows.get(day()+'/'+step),1);
  }
  assert.equal((await collect(post('trial-start:2'),store)).status,400);
  await collect(post('trial-review',{'sec-gpc':'1'}),store);
  await collect(post('trial-edit',{dnt:'1'}),store);
  await collect(post('trial-copy',{'x-aim-check':'readback'}),store);
  await collect(post('trial-start'),store,Date.now()-6*86400000);
  await collect(post('trial-finish'),store,Date.now()-7*86400000);
  assert.equal(store.rows.get(day()+'/trial-review'),1);
  assert.equal(store.rows.get(day()+'/trial-edit'),1);
  const html=summary(store.rows);
  assert.match(html,/Sao chép mẫu thành công<\/span><b>1</);
  assert.match(html,/Mở mẫu trong số đã chọn lời dặn <b>50%/);
  assert.match(summary([[day()+'/visit',5]]),/Chưa ghi nhận bước học thử/);
});
test('practice, question and offer aggregates omit content and test traffic',async()=>{
 const store=new Memory();
 for(const key of ['apply-open','apply-answer','apply-hit','apply-solved','question-1','question-16','view-cam']){
   assert.equal((await collect(post(key),store)).status,204);
   await collect(post(key,{'x-aim-check':'readback'}),store);
 }
 for(const key of ['question-17','apply-hit:1','question-4=B','view-name'])assert.equal((await collect(post(key),store)).status,400);
 const report=summary(store.rows);
 for(const label of ['Đúng ngay lần đầu','Hiện câu 16','Hiện câu 1'])assert(report.includes(label+'</span><b>1</b>'));
});

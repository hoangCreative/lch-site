import {test} from 'node:test';
import assert from 'node:assert/strict';
import {diagnose,diagnosis} from './diagnosis.mjs';
import {labels,day} from '../netlify/counters.mjs';
import {summary} from './summary.mjs';
const zero=Object.fromEntries(Object.keys(labels).map(k=>[k,0]));
test('distinguish volume, percent, zero and resumption',()=>{
 const data={a:100,b:60,c:30,d:0,e:2};
 const result=diagnose(data,Object.keys(data));
 assert.equal(result.volume[0].loss,40);assert.equal(result.ratio[0].a,'c');
 assert.equal(result.increases[0].rate,null);
 assert.equal(diagnose({a:0,b:0},['a','b']).volume.length,0);
 assert.equal(diagnose({a:4,b:3,c:2},['a','b','c']).volume.length,2);
});
test('incomplete coverage, no traffic and counters out of order',()=>{
 const html=diagnosis(zero,{start:'2026-12-13',end:'2026-12-19'});
 assert.match(html,/chưa được đo/);assert.doesNotMatch(html,/Giảm nhiều lượt nhất/);
 const bad=summary([[day()+'/apply-hit',2],[day()+'/apply-answer',1]]);
 assert.match(bad,/Cần đối chiếu \(2\/1\)/);assert.doesNotMatch(bad,/200%/);
 for(const v of [null,'',-1,1.5,'NaN'])assert.throws(()=>summary([[day()+'/intro',v]]));
});

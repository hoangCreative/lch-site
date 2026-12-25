import test from 'node:test';
import assert from 'node:assert/strict';
import {weeklyReport} from './weekly-report.mjs';
import {day,labels} from '../netlify/counters.mjs';
function week(end,n){
 const dates=Array.from({length:7},(_,i)=>day(Date.parse(end)-(6-i)*86400000));
 const daily=Object.fromEntries(dates.map(d=>[d,{}]));
 daily[end]={intro:10,start:n,finish:n};
 return {from:dates[0],to:end,daily,totals:{...Object.fromEntries(Object.keys(labels).map(k=>[k,0])),...daily[end]}};
}
test('closed periods and missing coverage',()=>{
 const previous=week('2026-12-19',9),current=week('2026-12-26',6);
 const html=weeklyReport({previous,current});
 assert(html.includes('2026-12-20 đến 2026-12-26'));
 assert(!html.includes('<td>+30</td>'));
 assert(html.includes('Chưa đo'));
});
test('week-on-week drop, inconsistent rows and test leakage',()=>{
 const previous=week('2027-01-01',9),current=week('2027-01-08',6);
 assert(weeklyReport({previous,current}).includes('<td>+30</td>'));
 current.totals.start=4;assert.throws(()=>weeklyReport({previous,current}));
 current.totals.start=6;current.daily[current.to]['checks/visit']=3;assert.throws(()=>weeklyReport({previous,current}));
});

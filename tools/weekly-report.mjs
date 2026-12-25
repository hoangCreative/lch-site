import {summary} from './summary.mjs';
import {labels,questions,day} from '../netlify/counters.mjs';
import assert from 'node:assert/strict';

export function weeklyReport({current,previous}){
 const until=Date.parse(current.to+'T12:00:00+07:00');
 const rows=[];
 for(const [w,offset] of [[current,0],[previous,7]]){
  const expected=Array.from({length:7},(_,i)=>day(until-(offset+6-i)*86400000));
  assert.deepEqual(Object.keys(w.daily).sort(),expected);
  assert.equal(w.from,expected[0]);assert.equal(w.to,expected[6]);
  const sums=Object.fromEntries(Object.keys(labels).map(k=>[k,0]));
  for(const [d,values] of Object.entries(w.daily)){
   for(const [k,n] of Object.entries(values)){
    assert(Object.hasOwn(labels,k)&&Number.isSafeInteger(n)&&n>=0);
    sums[k]+=n;
    if(!offset)rows.push([d+'/'+k,n]);
   }
  }
  assert.deepEqual(w.totals,sums);
 }
 const table=[];
 const format=n=>Number(n.toFixed(1)).toLocaleString('vi-VN');
 function compare(chain,launch){
  for(let i=1;i<chain.length;i++){
   const a=chain[i-1],b=chain[i];
   const rate=w=>w.totals[a]>0&&w.totals[b]<=w.totals[a]?100*(1-w.totals[b]/w.totals[a]):null;
   const display=w=>w.to<launch?'Chưa đo':w.totals[a]+' → '+w.totals[b]+' · '+(w.totals[b]>w.totals[a]?'Kiểm tra lại':rate(w)==null?'chưa đủ':format(rate(w))+'%');
   const delta=previous.from<=launch||rate(previous)==null||rate(current)==null?null:rate(current)-rate(previous);
   table.push('<tr><td>'+labels[a]+' → '+labels[b]+'</td><td>'+display(current)+'</td><td>'+display(previous)+'</td><td>'+(delta===null?'·':(delta>0?'+':'')+format(delta))+'</td></tr>');
  }
 }
 compare(['trial-view','trial-start','trial-edit','trial-review','trial-finish'],'2026-12-19');
 compare(['intro','start','finish'],'2026-12-18');
 compare([...Object.keys(questions),'finish'],'2026-12-20');
 const panel='<section style="grid-column:1/-1"><h2>Đối chiếu hai kỳ</h2><p>Kỳ trước từ '+previous.from+' đến '+previous.to+'. Mỗi ô ghi số lượt hai bước và tỷ lệ giảm. Cột cuối là thay đổi theo điểm phần trăm. Dấu · khi thiếu mẫu hoặc kỳ chưa đo đủ. Số dương nghĩa là tỷ lệ giảm lớn hơn.</p><p>P5 đổi đích từ mẫu sang bài thực hành và thêm lối chọn gói chiều 20/12/2026. Không suy ra hiệu quả riêng của P5 trong kỳ có cả hai phiên bản.</p><div style="overflow:auto"><table style="min-width:620px;width:100%;font-size:14px;text-align:left;border-spacing:8px"><thead><tr><th>Hai bước</th><th>Kỳ này</th><th>Kỳ trước</th><th>Điểm %</th></tr></thead><tbody>'+table.join('')+'</tbody></table></div></section>';
 return summary(rows,false,until).replace('</main>',panel+'</main>');
}

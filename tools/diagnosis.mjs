import {labels,questions} from '../netlify/counters.mjs';

export function diagnose(total,steps) {
 const drops=[], increases=[];
 for(let i=1;i<steps.length;i++){
   const a=steps[i-1],b=steps[i],from=total[a],to=total[b];
   if(!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||from<0||to<0)throw Error('Dữ liệu thiếu hoặc sai ở '+a+' / '+b);
   const row={a,b,from,to,loss:from-to,rate:from?100*(from-to)/from:null};
   if(to>from)increases.push(row);
   else if(from>to)drops.push(row);
 }
 const highest=key=>drops.filter(x=>x[key]===Math.max(...drops.map(y=>y[key])));
 return {volume:highest('loss'),ratio:highest('rate'),increases};
}
const name=k=>k.startsWith('question-')?'Câu '+k.slice(9):labels[k];
const pair=r=>name(r.a)+' → '+name(r.b);
function section(title,steps,total) {
 const {volume,ratio,increases}=diagnose(total,steps);
 const describe=list=>list.map(r=>pair(r)+' ('+r.from+' → '+r.to+', giảm '+r.loss+' lượt, '+Number(r.rate.toFixed(1)).toLocaleString('vi-VN')+'%)').join(' · ');
 const valid=steps.some(k=>total[k]>0);
 let result=!valid?'Chưa ghi nhận lượt trong nhánh này.':volume.length?'Giảm nhiều lượt nhất · '+describe(volume):'Chưa thấy bước giảm lượt.';
 if(ratio.length&&(ratio.length!==volume.length||ratio.some(x=>!volume.includes(x))))result+='<br>Giảm theo tỷ lệ nhiều nhất · '+describe(ratio);
 if(increases.length)result+='<br><strong>Cần đối chiếu</strong> · '+increases.map(x=>pair(x)+' ('+x.from+' → '+x.to+')').join(' · ')+'. Kiểm tra người làm tiếp và các bước có thể bị thiếu trước khi kết luận.';
 return '<h3>'+title+'</h3><p>'+result+'</p>';
}
export function diagnosis(total,{start,end,preview}){
 const coverage=preview?'Dữ liệu kiểm thử trên máy. Không dùng để đánh giá người thật.':
 ['Bộ đếm chung|2026-12-18','Học thử|2026-12-19','Đổi vai, từng câu và lựa chọn gói|2026-12-20'].map(v=>{
 const [name,day]=v.split('|');
 return end<day?name+' chưa được đo trong kỳ.':start<=day?name+' bắt đầu ngày '+day+', ngày đầu chỉ đo một phần.':'';
 }).filter(Boolean).join(' ');
 return '<section class="diagnosis"><h2>Nên xem lại bước nào?</h2><p>'+coverage+'</p>'+
 section('Học thử cùng Sam',['trial-view','trial-start','trial-edit','trial-review','trial-finish'],total)+
 section('Bài đo',['intro','start','finish'],total)+
 (preview||end>='2026-12-20'?section('Trong 16 câu',[...Object.keys(questions),'finish'],total):'')+
 '<p>Chênh lệch giữa tổng lượt theo thẻ và ngày chỉ giúp chọn chỗ quan sát. Khi có ít lượt, đọc cả hai số gốc. Một người có thể mở nhiều thẻ hoặc làm tiếp giữa bài. Mở mẫu chưa chứng minh đã học được.</p></section>';
}

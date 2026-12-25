import {diagnosis} from './diagnosis.mjs';
import {labels,day,lessonSteps,practice,questions,interests} from '../netlify/counters.mjs';
export function summary(rows,preview=false,until=Date.now()){
 const end=day(until);
 const total=Object.fromEntries(Object.keys(labels).map(k=>[k,0]));
 const start=day(until-6*86400000);
 let lessonData=false;
 for(const [key,value] of rows){
  const [date,step,extra]=key.split('/');
  if(extra!==undefined || date<start || date>end) continue;
  if(Object.hasOwn(lessonSteps,step)) lessonData=true;
  if(Object.hasOwn(total,step)){
    if(!/^\d+$/.test(String(value))||!Number.isSafeInteger(Number(value)))throw Error('Số đếm không hợp lệ '+step);
    total[step]+=Number(value);
  }
 }
 const percent=(a,b)=>a>b?'Cần đối chiếu ('+a+'/'+b+')':b?Math.round(100*a/b)+'%':'·';
 const bar=(k,max)=>'<article><span>'+labels[k]+'</span><b>'+total[k]+'</b><meter min="0" max="'+Math.max(1,max)+'" value="'+total[k]+'"></meter></article>';
 const lessonBars=Object.keys(lessonSteps).map(k=>bar(k,total['trial-view'])).join('');
 const offers=Object.keys(total).filter(k=>k.startsWith('ask-')).sort((a,b)=>total[b]-total[a]);
 return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>AI Mentoring · Hành trình khách</title>
 <style>*{box-sizing:border-box}body{margin:auto;max-width:1100px;padding:5vw 22px;background:#f3f4f4;color:#212923;font:16px/1.5 system-ui}header{padding:28px;background:#074e38;color:#fff;border-radius:22px}small{font-weight:650;color:#c8ff95}a{color:inherit}h1,h2{letter-spacing:-.035em;line-height:1.1}h1{font-size:clamp(30px,4vw,46px);margin:14px 0}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:16px;margin:18px 0}section{background:white;padding:24px;border-radius:20px}article{display:grid;grid-template-columns:1fr auto;gap:4px;margin:14px 0}meter{grid-column:1/-1;width:100%;height:16px;accent-color:#09814a}b{color:#ae3e09;font-variant-numeric:tabular-nums}h2{margin-top:0}p{font-size:15px}button{border:0;background:#c8ff95;color:#123e28;font:inherit;padding:8px 18px;border-radius:30px;cursor:pointer}.diagnosis{grid-column:1/-1;border-top:5px solid #11634c}.diagnosis h3{font-size:16px;margin:16px 0 3px}.diagnosis p{margin:5px 0}article,section{min-width:0;overflow-wrap:anywhere}@media(max-width:450px){body{padding:14px}section,header{padding:18px}} </style>
 <header><small>AI MENTORING · ${preview?'DỮ LIỆU THỬ TRÊN MÁY':'BÁO CÁO NỘI BỘ'}</small>
 <h1>Từ lần ghé đầu đến lúc bấm hỏi</h1>${start} đến ${end} · Giờ Việt Nam
 ${preview?'<p><a href="/#thu-sam">Học thử</a> &nbsp; <a href="/do-guong-quay/">Thử bài đo</a> &nbsp; <button onclick="location.reload()">Cập nhật số</button></p>':''}</header>
 <main>${diagnosis(total,{start,end,preview})}<section><h2>Học thử cùng Sam</h2>
 ${lessonData?'':'<p>Chưa ghi nhận bước học thử trong kỳ. Chưa thể xác định bước giảm lượt.</p>'}
 ${lessonBars}
 <p>Mở mẫu trong số đã chọn lời dặn <b>${percent(total['trial-finish'],total['trial-start'])}</b></p>
 <p>Sao chép trong số đã mở mẫu <b>${percent(total['trial-copy'],total['trial-finish'])}</b></p>
 <p>Hai đường sang bài đo và lớp học tính lượt bấm ngay trong bài thử. Bấm liên hệ có thể diễn ra ở trang khác trong cùng thẻ sau khi mở mẫu.</p></section>
 <section><h2>Thử trong tình huống mới</h2>
 ${Object.keys(practice).map(k=>bar(k,total['apply-open'])).join('')}
 <p>Đúng lần đầu (${total['apply-hit']}/${total['apply-answer']}) <b>${percent(total['apply-hit'],total['apply-answer'])}</b></p>
 <p>Từng chọn đúng (${total['apply-solved']}/${total['apply-answer']}) <b>${percent(total['apply-solved'],total['apply-answer'])}</b>. Có thể đổi tình huống. Không thể suy ra bao nhiêu người đã tiến bộ từ hai tỷ lệ này.</p></section>
 <section><h2>Hành trình qua bài đo</h2>${['visit','intro','start','finish','after'].map(k=>bar(k,total.visit)).join('')}
 <p>Hoàn tất trong số đã bắt đầu <b>${percent(total.finish,total.start)}</b></p><p>Bấm hỏi sau khi nhận bản đọc <b>${percent(total.after,total.finish)}</b></p>
 <p>${preview?'Chỉ tính thử nghiệm từ khi bật máy chủ preview. ':''}Dấu · nghĩa là chưa đủ dữ liệu.</p></section>
 <section><h2>Đã xem đến câu nào?</h2>${Object.keys(questions).map(k=>bar(k,total.start)).join('')}
 <p>Đếm khi câu xuất hiện. Người làm tiếp có thể vào thẳng giữa bài. Chênh lệch giữa hai câu chỉ gợi ý nơi cần xem lại.</p></section>
 <section><h2>Bấm chọn gói trên trang chủ</h2>${Object.keys(interests).map(k=>bar(k,total.visit)).join('')}<p>Gói video dẫn thẳng đến Zalo. Các gói khác mở trang chi tiết.</p></section>
 <section><h2>Khách hỏi về gì?</h2>${bar('contact',total.visit)}${offers.map(k=>bar(k,total.contact)).join('')}</section></main>
 <p>Mỗi bước và mỗi gói tính tối đa một lần trong cùng thẻ trình duyệt mỗi ngày khi bộ nhớ phiên hoạt động. Một thẻ có thể hỏi nhiều gói hoặc đi thẳng tới liên hệ. Lượt bấm Zalo hoặc email chưa xác nhận đã gửi tin, đăng ký hay thanh toán.</p>
 <p>Số liệu ước tính. Thẻ mới, chặn lưu trữ, mất mạng, khách tắt đo và lưu lượng tự động có thể làm thay đổi kết quả. Chỉ lưu tổng theo ngày. Lời nhắn, nội dung sao chép và đáp án cụ thể nằm trên máy người học.</p></html>`;
}

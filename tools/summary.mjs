import {labels,day} from '../netlify/counters.mjs';
export function summary(rows,preview=false){
 const total=Object.fromEntries(Object.keys(labels).map(k=>[k,0]));
 const start=day(Date.now()-6*86400000);
 for(const [key,value] of rows){
  const [date,step]=key.split('/');
  if(date>=start && date<=day() && Object.hasOwn(total,step))total[step]+=Number(value);
 }
 const percent=(a,b)=>b?Math.round(100*a/b)+'%':'·';
 const bar=(k,max)=>'<article><span>'+labels[k]+'</span><b>'+total[k]+'</b><meter min="0" max="'+Math.max(1,max)+'" value="'+total[k]+'"></meter></article>';
 const offers=Object.keys(total).filter(k=>k.startsWith('ask-')).sort((a,b)=>total[b]-total[a]);
 return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>AI Mentoring · Hành trình khách</title>
 <style>*{box-sizing:border-box}body{margin:auto;max-width:1100px;padding:5vw 22px;background:#f3f4f4;color:#212923;font:16px/1.5 system-ui}header{padding:28px;background:#074e38;color:#fff;border-radius:22px}small{font-weight:650;color:#c8ff95}a{color:inherit}h1,h2{letter-spacing:-.035em;line-height:1.1}h1{font-size:clamp(30px,4vw,46px);margin:14px 0}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:16px;margin:18px 0}section{background:white;padding:24px;border-radius:20px}article{display:grid;grid-template-columns:1fr auto;gap:4px;margin:14px 0}meter{grid-column:1/-1;width:100%;height:16px;accent-color:#09814a}b{color:#ae3e09;font-variant-numeric:tabular-nums}h2{margin-top:0}p{font-size:15px}button{border:0;background:#c8ff95;color:#123e28;font:inherit;padding:8px 18px;border-radius:30px;cursor:pointer}</style>
 <header><small>AI MENTORING · ${preview?'THỬ TRÊN MÁY · KHÔNG PHẢI KHÁCH THẬT':'BÁO CÁO NỘI BỘ'}</small>
 <h1>Từ lần ghé đầu đến lúc bấm hỏi</h1>${start} đến ${day()} · Giờ Việt Nam
 ${preview?'<p><a href="/">Trang chủ</a> &nbsp; <a href="/do-guong-quay/">Thử bài đo</a> &nbsp; <button onclick="location.reload()">Cập nhật số</button></p>':''}</header>
 <main><section><h2>Hành trình qua bài đo</h2>${['visit','intro','start','finish','after'].map(k=>bar(k,total.visit)).join('')}
 <p>Hoàn tất trong số đã bắt đầu <b>${percent(total.finish,total.start)}</b></p><p>Bấm hỏi sau khi nhận bản đọc <b>${percent(total.after,total.finish)}</b></p>
 <p>${preview?'Chỉ tính thử nghiệm từ khi bật máy chủ preview. ':''}Dấu · nghĩa là chưa đủ dữ liệu.</p></section>
 <section><h2>Khách hỏi về gì?</h2>${bar('contact',total.visit)}${offers.map(k=>bar(k,total.contact)).join('')}</section></main>
 <p>Mỗi bước và mỗi gói tính tối đa một lần trong cùng thẻ trình duyệt mỗi ngày khi bộ nhớ phiên hoạt động. Một thẻ có thể hỏi nhiều gói hoặc đi thẳng tới liên hệ. Lượt bấm Zalo hoặc email chưa xác nhận đã gửi tin, đăng ký hay thanh toán.</p>
 <p>Số liệu ước tính. Thẻ mới, chặn lưu trữ, mất mạng, khách tắt đo và lưu lượng tự động có thể làm thay đổi kết quả. Không có danh sách cá nhân hay điểm số.</p></html>`;
}

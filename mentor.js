(() => {
 const el=id=>document.getElementById(id);
 const guide=el('chon-cach-hoc');
 if(guide){
   const paths=[
    ['[href="do-guong-quay/"]','16 câu, 6 đến 8 phút','Nhìn lại một tuần và chọn một việc lặp lại để thử.','Chưa có việc cụ thể để mang vào lớp? Cứ dừng ở bài miễn phí.','Đo thử miễn phí'],
    ['[data-interest="view-private"]','3 giờ, 1 kèm 1','Cùng viết lời dặn cho một việc hay lặp, chạy thử và bấm giờ trước, sau.','Bạn sẽ tự thử tiếp sau buổi học. Nếu muốn có người xem từng lần sửa trong nhiều tuần, hãy cân nhắc Bắt Nhịp.','Xem buổi riêng'],
    ['[data-interest="view-bat"]','5 tuần, tối đa 3 người','Tự làm lại hai việc từ đầu đến cuối, có người xem từng bản sửa. Theo dõi thêm 30 ngày.','Cần dành thời gian cho 4 buổi học, 4 buổi thực hành và bài tập. Học phí chưa gồm công cụ AI.','Thử một bài trước khi quyết định'],
    ['[data-interest="view-cam"]','90 ngày, 1 kèm 1','Cùng thiết kế hệ thống cho một bài toán riêng và thử ít nhất một quy trình đến khi chạy được.','Nếu mới cần sửa vài lời dặn cho AI, hãy xem buổi riêng trước.','Xem phạm vi đồng hành']
   ];
   const buttons=guide.querySelectorAll('button');
   function choose(i){
     const [selector,time,goal,limit,label]=paths[i];
     const card=document.querySelector('.nh-ladder a'+selector);
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
     el('route-title').textContent=card.querySelector('h3').textContent.trim();
     el('route-price').textContent=card.querySelector('.gia').textContent.trim()+' · '+time;
     el('route-goal').textContent=goal;
     el('route-limit').textContent=limit;
     const link=el('route-link');
     link.href=card.href+(i===2?'#cho-ai':'');
     if(card.dataset.interest)link.dataset.interest=card.dataset.interest;
     else delete link.dataset.interest;
     link.textContent=label+' →';
   }
   buttons.forEach((b,i)=>b.onclick=()=>choose(i));
   choose(0);
   guide.hidden=false;
 }
 if(!el('meeting'))return;
 const buttons=el('options').querySelectorAll('button');
 const next=el('next-note');
 const method=el('method');
 const explanation=el('explanation');
 let round=0;
 const rounds=[
  ['“Lan gửi báo giá. Thứ Sáu cả nhóm họp lại.”','“Lan gửi báo giá trước thứ Sáu.”',1,'Thứ Sáu là ngày họp. Lan chưa hẹn ngày gửi.','Lan gửi báo giá. Hạn gửi chưa chốt.'],
  ['“Minh gửi hợp đồng trước thứ Tư. Thứ Sáu cả nhóm họp lại.”','“Minh gửi hợp đồng trước thứ Tư.”',0,'Lần này, “trước thứ Tư” gắn trực tiếp với việc gửi. Xóa hạn này cũng là một lỗi.','Minh gửi hợp đồng trước thứ Tư.']
 ];
 function reset(){
  el('round').textContent='0'+(round+1)+' / 02 · Ghi chú cuộc họp';
  el('minutes').textContent=rounds[round][0];
  el('draft-note').textContent=rounds[round][1];
  explanation.replaceChildren();
  buttons.forEach(b=>{b.removeAttribute('aria-pressed');b.disabled=false});
  next.hidden=true;
  method.hidden=true;
  method.open=false;
  el('copy-result').textContent='';
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
   const [,,key,why,result]=rounds[round];
   buttons.forEach(v=>{v.setAttribute('aria-pressed',String(b===v));v.disabled=true});
   const note=document.createElement('p'),final=document.createElement('b');
   note.textContent=(i===key?'Đúng rồi. ':'Xem lại ghi chú nhé. ')+why;
   final.textContent='Bản gửi đi · '+result;
   explanation.append(note,final);
   next.hidden=false;
   next.textContent=round?'Làm lại':'Thử với ghi chú khác →';
   if(round){method.hidden=false;method.open=true}
   explanation.tabIndex=-1;
   explanation.focus({preventScroll:true});
   explanation.scrollIntoView({block:'nearest'});
 });
 next.onclick=()=>{
   round=1-round;
   reset();
   el('question').focus({preventScroll:true});
   el('meeting').scrollIntoView({block:'start',behavior:'instant'});
 };
 reset();
 el('options').hidden=false;
 el('copy-note').hidden=false;
 el('copy-note').onclick=async()=>{
   const box=el('checklist');
   try{
    await navigator.clipboard.writeText(box.value);
    el('copy-result').textContent='Đã chép. Dán vào công cụ AI kèm ghi chú đã bỏ thông tin riêng.';
   }catch{
    box.focus();box.select();
    el('copy-result').textContent='Đã chọn mẫu. Hãy dùng lệnh sao chép trên máy.';
   }
 };
})();

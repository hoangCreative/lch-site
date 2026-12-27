/* Popup chào cho người quét thẻ. Kiểu lấy từ data-kieu của thẻ script, bản thử nhận thêm ?kieu= */
(function(){
  'use strict';
  var q=new URLSearchParams(location.search);
  if(q.get('tu')!=='the'||!window.HTMLDialogElement) return;
  var kieu=q.get('kieu')||document.currentScript.getAttribute('data-kieu')||'cauhoi';
  var zalo='href="https://zalo.me/0906300191" target="_blank" rel="noopener"';
  var x='<button class="x" type="button" data-dong aria-label="Đóng">×</button>';
  var nguon='<p class="anh">Ảnh: Dick Thomas Johnson, CC BY 2.0, đã cắt</p>';
  var phu='<button class="phu" type="button" data-dong>Xem trang trước đã</button>';
  var nguoi=function(d){return '<div class="nguoi"><img src="assets/lch-tokyo-2022.jpg" alt="Lê Công Hoàng"><p><b>Lê Công Hoàng</b><span>'+d+'</span></p></div>';};
  var K={
    cauhoi:x+'<div class="than">'+nguoi('Diễn viên, giải Bông Sen nam diễn viên phụ. Mình vừa gặp nhau đó.')+
      '<h2 id="chao-t">Điều gì anh chị sẽ <em>không bao giờ</em> giao cho AI?</h2><a class="nut" '+zalo+'>Nhắn Hoàng câu trả lời</a>'+phu+nguon+'</div>',
    chandung:x+'<div class="to" role="img" aria-label="Chân dung Lê Công Hoàng"></div><div class="than"><h2 id="chao-t">Chào anh chị, mình là Hoàng, người vừa đưa thẻ.</h2>'+
      '<dl><div><dt>Diễn viên</dt><dd>Giải Bông Sen nam diễn viên phụ, Liên hoan phim Việt Nam lần 23</dd></div><div><dt>Làm nghề</dt><dd>Sáng lập marillCreative từ 2015</dd></div><div><dt>Bây giờ</dt><dd>Kèm người đi làm dùng AI mà vẫn giữ quyền quyết</dd></div></dl><a class="nut" '+zalo+'>Kết nối với Hoàng qua Zalo</a>'+phu+nguon+'</div>',
    thu:x+'<div class="than">'+nguoi('Mình vừa gặp nhau. Thử một câu nha.')+
      '<p class="tin">“Chị cứ yên tâm, sáng mai em giao.”</p><div data-hoi><h2 id="chao-t" style="font-size:28px;margin-bottom:20px">AI soạn sẵn tin này cho khách. Xe thì chưa chốt. Anh chị gửi không?</h2><div class="hai"><button class="nut" type="button" data-tl="Tin nghe rất ổn, nên dễ gửi. Nhưng AI vừa hứa thay anh chị một chuyến xe chưa có.">Gửi luôn</button><button class="nut" type="button" data-tl="Đúng chỗ rồi. AI viết trơn tru, nhưng nó vừa hứa thay anh chị một chuyến xe chưa có.">Khoan đã</button></div></div>'+
      '<div data-kq hidden aria-live="polite"><p class="kq"></p><p class="kq"><b>Mình kèm người đi làm đúng khúc này: AI soạn, mình quyết.</b></p><a class="nut" '+zalo+'>Nhắn Hoàng qua Zalo</a>'+phu+'</div>'+nguon+'</div>'
  };
  if(!K[kieu]) kieu='cauhoi';
  var d=document.createElement('dialog');
  d.className='chao'; d.setAttribute('data-kieu',kieu); d.setAttribute('aria-labelledby','chao-t'); d.innerHTML=K[kieu]; d.tabIndex=-1; d.autofocus=true;
  d.addEventListener('click',function(e){
    if(e.target===d||e.target.closest('[data-dong]')) return d.close();
    var b=e.target.closest('[data-tl]');
    if(b){ d.querySelector('.kq').textContent=b.getAttribute('data-tl'); d.querySelector('[data-hoi]').hidden=true; d.querySelector('[data-kq]').hidden=false; }
  });
  document.body.appendChild(d); d.showModal(); d.focus();
})();

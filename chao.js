/* Popup chào cho người quét thẻ (?tu=the). Câu do Hoàng chọn 27-12-2026. */
(function(){
  'use strict';
  if(new URLSearchParams(location.search).get('tu')!=='the'||!window.HTMLDialogElement) return;
  var d=document.createElement('dialog');
  d.className='chao'; d.setAttribute('aria-labelledby','chao-t');
  d.innerHTML='<img class="sam" src="assets/chao-sam.webp" width="635" height="900" alt="Sam, trợ lý AI, ôm cuốn sổ và đưa tay mời về một chiếc ghế trống"><div class="than">'+
    '<div class="nguoi"><img src="assets/lch-tokyo-2022.jpg" alt=""><p>Hoàng nè,<br>mình vừa gặp nhau đó.</p></div>'+
    '<h2 id="chao-t"><span>AI giữ phần tri.</span> <em>Ai giữ phần thức?</em></h2><p class="giai">Tri là biết, máy biết giùm được.<br>Thức là tỉnh, không ai tỉnh giùm mình.</p>'+
    '<a class="nut" href="https://zalo.me/0906300191" target="_blank" rel="noopener">Kể Hoàng nghe phần anh chị giữ</a>'+
    '<button class="phu" type="button" data-dong>Xem trang cái đã</button>'+
    '<p class="anh">Ảnh: Dick Thomas Johnson, CC BY 2.0, đã cắt</p></div>';
  d.addEventListener('click',function(e){ if(e.target===d||e.target.closest('[data-dong]')) d.close(); });
  d.tabIndex=-1;
  document.body.appendChild(d); d.showModal(); d.focus();
})();

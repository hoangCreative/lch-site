/* Popup chào cho người quét thẻ (?tu=the). Câu lấy từ data-kieu của thẻ script; bản xem trước nhận thêm ?kieu= */
(function(){
  'use strict';
  var q=new URLSearchParams(location.search);
  if(q.get('tu')!=='the'||!window.HTMLDialogElement) return;
  /* mỗi câu: vế một, vế hai, dòng giải */
  var CAU={
    tri:['AI giữ phần tri.','Ai giữ phần thức?','Tri là biết. Thức là tỉnh.'],
    tam:['Tài, nay mượn máy được.','Tâm, bạn giữ ở đâu?','“Chữ tâm kia mới bằng ba chữ tài.” Nguyễn Du'],
    trao:['Trao việc,','đừng trao mình.','Việc thì giao được. Phần làm nên bạn thì không.'],
    khach:['AI là khách. Bạn là chủ.','Đừng để khách ngồi nhầm ghế.','Khách quý tới đâu, nhà vẫn là của bạn.']
  };
  var kieu=q.get('kieu')||document.currentScript.getAttribute('data-kieu');
  if(!Object.prototype.hasOwnProperty.call(CAU,kieu)) kieu='tri';
  var c=CAU[kieu], d=document.createElement('dialog');
  d.className='chao'; d.setAttribute('aria-labelledby','chao-t');
  d.innerHTML='<button class="x" type="button" data-dong aria-label="Đóng">×</button><div class="than">'+
    '<div class="nguoi"><img src="assets/lch-tokyo-2022.jpg" alt=""><p>Mình là Hoàng,<br>mình vừa gặp nhau.</p></div>'+
    '<h2 id="chao-t"><span>'+c[0]+'</span> <em>'+c[1]+'</em></h2><p class="giai">'+c[2]+'</p>'+
    '<a class="nut" href="https://zalo.me/0906300191" target="_blank" rel="noopener">Nhắn Hoàng điều bạn giữ lại</a>'+
    '<button class="phu" type="button" data-dong>Xem trang trước đã</button>'+
    '<p class="anh">Ảnh: Dick Thomas Johnson, CC BY 2.0, đã cắt</p></div>';
  d.addEventListener('click',function(e){ if(e.target===d||e.target.closest('[data-dong]')) d.close(); });
  d.tabIndex=-1;
  document.body.appendChild(d); d.showModal(); d.focus();
})();

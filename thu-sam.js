(() => {
  const work = document.getElementById('work');
  const get = id => document.getElementById(id);
  work.hidden = false;
  get('paper-lesson').hidden = true;
  const drafts = [
    ['Hoa xong rồi chị Mai ơi. Sáng mai trước 8 rưỡi bên em giao tới nha chị.',
     'Kho đã xác nhận hoa xong. Còn xe thì sao? Khách có thể ngừng tìm phương án khác vì lời hẹn này.'],
    ['Hoa đã xong rồi chị. Chậm nhất 7 giờ 15 tối nay em báo chị tình hình xe nhé.',
     'Bạn chừa 15 phút để kiểm tra sau khi kho báo. Chị Mai có chờ tới lúc đó được không?'],
    ['Hoa đã xong rồi chị ơi. Khi nào có xe em báo chị giờ giao cụ thể nha.',
     'Bạn tránh được một lời hứa vội. Nhưng chị Mai sẽ phải canh điện thoại tới bao giờ?']
  ];
  const insights = [
    'Sam đã hứa giờ giao dù chưa có xe. Bạn có thể hứa giờ mình báo tin, kể cả khi kho vẫn chưa trả lời.',
    'Mốc 19:15 hợp với ca trực của bạn. Với chị Mai thì sao? Kéo về bên trái để tìm giờ hẹn còn kịp.',
    '“Khi nào có xe” đẩy việc canh điện thoại sang cho chị Mai. Thử hẹn một giờ bạn chủ động được.'
  ];
  const promise=get('promise');
  function changeTime(){
    const offset=Number(promise.value);
    const mins=22+offset;
    const time=(mins<60?'18':'19')+':'+String(mins%60).padStart(2,'0');
    get('when').textContent=time;
    promise.setAttribute('aria-valuetext',time);
    const left=8-offset;
    get('remaining').textContent=left>0?'Chị còn '+left+' phút để nhờ em trai trước 18:30.':left===0?'18:30. Em trai vừa phải đi. Chị không còn thời gian để chọn.':'Trễ '+(-left)+' phút. Em trai chị đã đi lúc 18:30.';
    get('clock').className=left>0?'right':'rethink';
  }
  promise.oninput=changeTime;
  const screens = {
    choose: [1, 'Chọn lời dặn'], draft: [1, 'Đọc bản nháp'],
    edit: [2, 'Viết lại'], reviewed: [3, 'Đối chiếu'], transfer:[3,'Đổi vai'], challenge:[3,'Duyệt bản nháp'], takeaway: [3, 'Mang về dùng']
  };
  const message = get('message');
  let original = '';
  let choice = -1;
  const edits = new Map();

  function show(id) {
    const [step, label] = screens[id];
    for (const name of Object.keys(screens)) get(name).hidden = name !== id;
    get('lesson-step').textContent = step + ' / 3 · ' + label;
    const other=['transfer','challenge','takeaway'].includes(id);
    get('flower-story').hidden=other;
    get('new-story').hidden=!other;
    work.dataset.step = step;
    work.setAttribute('aria-labelledby', 'lesson-step ' + id + '-title');
    work.focus({preventScroll:true});
    const target = id === 'choose' ? get('thu-sam') : work;
    target.scrollIntoView({block:'start',behavior:'instant'});
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      window.aimCount?.('trial-view');
      observer.disconnect();
    }, {threshold:0.5,rootMargin:'-98px 0px 0px'});
    observer.observe(get('choose').querySelector('h3'));
  }
  work.querySelectorAll('.replies button').forEach((button,index) => {
    button.onclick = () => {
      choice = index;
      const [reply, consequence] = drafts[index];
      original = reply;
      message.value = edits.get(choice) ?? reply;
      get('initial').textContent = reply;
      get('consequence').textContent = consequence;
      get('hint').textContent = '';
      show('draft');
      window.aimCount?.('trial-view');
      window.aimCount?.('trial-start');
    };
  });
  get('again').onclick = () => show('choose');
  get('revise').onclick = () => {
    show('edit');
    window.aimCount?.('trial-edit');
  };
  get('previous').onclick = () => show('draft');
  get('improve').onclick = () => show('edit');
  message.oninput = () => {
    edits.set(choice, message.value);
    get('hint').textContent = '';
  };
  function words(text) {
    return text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }
  get('review').onclick = () => {
    const reply = words(message.value);
    if (new Set(reply.split(' ')).size < 3 || !/\p{L}/u.test(reply) || reply === words(original)) {
      get('hint').textContent = 'Viết ít nhất ba từ khác nhau, thử hẹn một việc bạn làm được trước 18:30.';
      message.focus();
      return;
    }
    get('mine').textContent = message.value.trim();
    get('lesson-insight').textContent = insights[choice];
    promise.value=choice===1?'53':'0';
    changeTime();
    show('reviewed');
    window.aimCount?.('trial-review');
  };
  get('finish-lesson').onclick = () => {
    show('takeaway');
    window.aimCount?.('trial-finish');
  };
  get('retry').onclick = () => {
    edits.clear();
    get('task-context').textContent=defaultContext;
    message.value = '';
    brief.value = brief.defaultValue;
    copyVersion++;
    get('mine').textContent = '';
    get('copied').textContent = '';
    show('choose');
  };
  const brief = get('brief');
  const defaultContext=get('task-context').textContent;
  const cases = [
    {
      name:'Kinh doanh · Giữ hàng cho khách', title:'Còn một chiếc áo trên kệ.',
      scene:'Khách ở cách shop 40 phút. Chị hỏi còn áo để chạy qua. Trên máy còn một chiếc, có người đang thử.',
      draft:'“Còn đúng một chiếc chị ơi, chị ghé nha!”',
      options:[
        ['Có nên gửi kèm bản đồ đến shop?', 'Chị biết đường đi rồi vẫn có thể phải về tay không.'],
        ['Shop có giữ được chiếc áo tới khi chị đến?', 'Chị cần quyết định có chạy xe qua hay không. Còn trên máy và giữ được cho chị là hai chuyện khác nhau.'],
        ['Có cần báo đây là chiếc cuối cùng?', 'Chữ “cuối cùng” dễ khiến chị đi ngay trong lúc chiếc áo vẫn có thể được bán.']
      ], key:1, prompt:'Khách cách shop 40 phút, chiếc áo cuối đang có người thử. Hỏi tôi có thể giữ áo đến lúc khách tới không trước khi mời khách lên đường.'
    },
    {
      name:'Marketing · Gửi ưu đãi', title:'Một email giảm giá cho cả danh sách?',
      scene:'Bạn sắp gửi mã giảm 30% cho khách thân thiết. Thể lệ ghi “chỉ dành cho đơn đầu tiên”.',
      draft:'“Cảm ơn bạn đã đồng hành. Nhập MAI30 để được giảm 30% nhé!”',
      options:[
        ['Trong danh sách này, ai chưa từng mua?', 'Người từng mua sẽ nhận lời cảm ơn kèm một ưu đãi họ không thể dùng. Phải kiểm tra điều kiện nhận trước khi viết.'],
        ['Khách thường mở email lúc mấy giờ?', 'Giờ gửi phù hợp có thể tăng lượt mở. Người đã mua vẫn bị từ chối mã.'],
        ['Có nên đưa mức giảm lên tiêu đề?', 'Tiêu đề càng thu hút, càng nhiều khách có thể hụt hẫng khi nhập mã.']
      ], key:0, prompt:'Mã MAI30 chỉ áp dụng cho đơn đầu tiên. Hỏi tôi danh sách đã lọc người từng mua chưa. Chỉ soạn thư cho nhóm dùng được mã.'
    },
    {
      name:'Giảng dạy · Giao bài cho lớp', title:'Bài nhóm hay bài cá nhân?',
      scene:'Bạn muốn biết từng sinh viên có phân biệt được dữ kiện với suy đoán sau buổi học hay chưa.',
      draft:'“Mỗi nhóm nộp một bài phân tích tình huống trước thứ Sáu.”',
      options:[
        ['Mỗi nhóm nên có bao nhiêu bạn?', 'Nhóm nhỏ vẫn có thể để một bạn làm hết phần phân tích.'],
        ['Cần quy định bài dài bao nhiêu chữ?', 'Độ dài cho biết khối lượng bài viết. Bạn vẫn chưa thấy từng người lập luận thế nào.'],
        ['Mỗi bạn cần tự làm gì để mình kiểm tra được?', 'Một bài nhóm hay có thể che mất chỗ từng người chưa hiểu. Thử yêu cầu mỗi bạn tự gạch một dữ kiện và giải thích một suy đoán.']
      ], key:2, prompt:'Mục tiêu là từng sinh viên phân biệt được dữ kiện và suy đoán. Hỏi tôi cần quan sát bằng chứng nào ở mỗi người. Soạn một bài nhóm có phần cá nhân ngắn.'
    },
    {
      name:'Sáng tạo · Duyệt phim', title:'Còn 20 phút, bạn gửi gì cho khách?',
      scene:'Đoàn phim sắp trả bối cảnh. Bạn còn 20 phút để quay bù. Khách chưa xem cảnh sản phẩm.',
      draft:'“Tối nay em gửi bản dựng đã chỉnh màu để anh duyệt nhé.”',
      options:[
        ['Khách muốn tông màu ấm hay lạnh?', 'Màu có thể chỉnh tối nay. Thiếu cảnh thì cả đoàn phải quay lại.'],
        ['Cảnh nào khách cần xem trước khi đoàn rời đi?', 'Quyết định đắt nhất lúc này là có cần quay bù. Gửi riêng cảnh sản phẩm ngay giúp khách còn kịp chọn.'],
        ['Xuất bản dựng ở độ phân giải nào?', 'Đúng định dạng vẫn có thể trễ giờ trả bối cảnh.']
      ], key:1, prompt:'Còn 20 phút trước khi trả bối cảnh. Hỏi tôi cảnh nào cần khách duyệt để quyết định quay bù. Soạn tin xin duyệt riêng cảnh đó ngay.'
    }
  ];
  function option(parent,label,fn) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.onclick=fn;
    get(parent).append(button);
    return button;
  }
  get('apply').onclick=()=>show('transfer');
  get('return-review').onclick=()=>show('reviewed');
  get('switch-case').onclick=()=>show('transfer');

  cases.forEach(item=>option('sectors',item.name,()=>{
    get('challenge-title').textContent=item.title;
    get('scene').textContent=item.scene;
    get('suggestion').textContent=item.draft;
    get('reason').textContent='';
    get('use-case').hidden=true;
    get('answers').replaceChildren();
    item.options.forEach(([question,why],i)=>{
      const button=option('answers',question,()=>{
        const ok=i===item.key;
        window.aimCount?.('apply-answer',ok);
        get('reason').textContent=(ok?'Đúng điểm cần hỏi. ':'Thử nghĩ thêm. ')+why;
        get('reason').className=ok?'right':'rethink';
        for(const b of get('answers').children)b.setAttribute('aria-pressed',String(b===button));
        get('use-case').hidden=!ok;
        if(ok)window.aimCount?.('apply-solved');
        get('reason').scrollIntoView({block:'nearest'});
      });
    });
    get('use-case').onclick=()=>{
      brief.value=item.prompt+'\n\nNgười nhận cần quyết định […] trước […]\nĐiều tôi đã kiểm tra là […]\nĐiều cần hỏi lại là […]\n\nHỏi tôi từng câu nếu còn thiếu thông tin. Chờ tôi duyệt trước khi gửi.';
      get('task-context').textContent='Giữ cách đặt câu hỏi, thay ví dụ và các phần trong ngoặc bằng việc của bạn.';
      get('finish-lesson').click();
    };
    show('challenge');
    window.aimCount?.('apply-open');
  }));

  let copyVersion = 0;
  brief.oninput = () => {
    copyVersion++;
    get('copied').textContent = '';
  };
  get('copy-lesson').onclick = async () => {
    if (!brief.value.trim()) {
      brief.focus();
      get('copied').textContent = 'Điền lời dặn bạn muốn sao chép nhé.';
      return;
    }
    const version = ++copyVersion;
    try {
      await navigator.clipboard.writeText(brief.value);
      if (version !== copyVersion) return;
      get('copied').textContent = 'Đã sao chép. Bạn có thể dán vào công cụ AI mình đang dùng.';
      window.aimCount?.('trial-copy');
    } catch {
      if (version !== copyVersion) return;
      brief.focus();
      brief.select();
      get('copied').textContent = 'Đã chọn nội dung. Hãy dùng lệnh sao chép trên máy.';
    }
  };
  for (const link of work.querySelectorAll('[data-lesson]')) {
    link.onclick = () => window.aimCount?.(link.dataset.lesson);
  }
})();

export const storeName='aim-daily-v1';
export const lessonSteps = {
 'trial-view':'Thấy câu hỏi đầu tiên',
 'trial-start':'Chọn lời dặn cho Sam',
 'trial-edit':'Mở bước sửa tin',
 'trial-review':'Sửa tin và xem đối chiếu',
 'trial-finish':'Mở mẫu giao việc',
 'trial-copy':'Sao chép mẫu thành công',
 'trial-measure':'Từ mẫu sang bài đo',
 'trial-course':'Từ mẫu sang cách học',
 'trial-contact':'Bấm liên hệ sau khi mở mẫu'
};
export const practice={
 'apply-open':'Mở tình huống mới','apply-answer':'Đã thử trả lời','apply-hit':'Đúng ngay lần đầu','apply-solved':'Đã chọn đúng, kể cả sau gợi ý'
};
export const interests={'view-private':'Buổi riêng','view-bat':'Bắt Nhịp','view-cam':'Cầm Nhịp','view-advisor':'Cố vấn','view-video':'Video · mở Zalo'};
export const questions=Object.fromEntries(Array.from({length:16},(_,i)=>['question-'+(i+1),'Hiện câu '+(i+1)]));
export const labels={
 ...practice,...questions,...interests,
 ...lessonSteps,
 visit:'Vào website',intro:'Mở bài đo',start:'Bắt đầu hoặc làm tiếp',finish:'Nhận bản đọc',
 after:'Bấm hỏi sau khi đo',contact:'Bấm liên hệ từ mọi lối vào',
 'ask-private':'Buổi riêng','ask-bat':'Bắt Nhịp','ask-cam':'Cầm Nhịp','ask-video':'Khoá video',
 'ask-advisor':'Cố vấn','ask-company':'Doanh nghiệp','ask-mirror':'Phiên Phản Chiếu','ask-general':'Liên hệ chung'
};
export function day(now=Date.now()){
 return new Date(now+7*3600000).toISOString().slice(0,10);
}
export async function collect(request,store,now=Date.now()){
 const response=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
 if(request.method!=='POST')return response(405);
 if(request.headers.get('origin')!==new URL(request.url).origin)return response(403);
 if(request.headers.get('dnt')==='1'||request.headers.get('sec-gpc')==='1')return response(204);
 if(Number(request.headers.get('content-length'))>24)return response(413);
 const step=await request.text();
 if(!Object.hasOwn(labels,step))return response(400);
 // Synthetic release checks use the same store and never enter daily reports.
 const probe=request.headers.get('x-aim-check')==='readback';
 const key=(probe?'checks/':'')+day(now)+'/'+step;
 // Compare and swap to keep concurrent visits from overwriting each other.
 for(let i=0;i<8;i++){
   const old=await store.getWithMetadata(key,{type:'text',consistency:'strong'});
   const options=old?{onlyIfMatch:old.etag}:{onlyIfNew:true};
   const n=Number(old?.data||0)+1;
   const saved=await store.set(key,String(n),{...options,metadata:{count:n}});
   if(saved.modified){
     const result=response(204);
     if(probe){
       const read=await store.getWithMetadata(key,{type:'text',consistency:'strong'});
       if(!read || !(Number(read.data)>=n))return response(503);
       result.headers.set('X-Aim-Verified','stored');
     }
     return result;
   }
   await new Promise(resolve=>setTimeout(resolve,10+Math.random()*40));
 }
 return response(503);
}

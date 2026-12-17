import {getStore} from '@netlify/blobs';
import {writeFileSync} from 'node:fs';
import {storeName,day} from '../netlify/counters.mjs';
import {summary} from './summary.mjs';
const {NETLIFY_SITE_ID:siteID, NETLIFY_AUTH_TOKEN:token}=process.env;
if(!siteID||!token)throw Error('Cần quyền đọc Netlify của chủ trang trong môi trường máy riêng.');
const store=getStore({name:storeName,siteID,token,consistency:'strong'});
const rows=[];
for(let i=0;i<7;i++){
 const {blobs}=await store.list({prefix:day(Date.now()-i*86400000)+'/'});
 for(const {key} of blobs)rows.push([key,await store.get(key)]);
}
writeFileSync('report.html',summary(rows),{mode:0o600});

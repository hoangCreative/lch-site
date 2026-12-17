export class Memory {
 rows=new Map();
 async getWithMetadata(key){
  const n=this.rows.get(key);
  return n?{etag:String(n),data:String(n)}:null;
 }
 async set(key,value,options){
  const before=this.rows.get(key);
  if(options.onlyIfNew?before!==undefined:options.onlyIfMatch!==String(before))return {modified:false};
  this.rows.set(key,Number(value));
  return {modified:true};
 }
}

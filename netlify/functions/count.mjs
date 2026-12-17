import {getStore} from '@netlify/blobs';
import {collect,storeName} from '../counters.mjs';
export default async function count(request) {
  if (new URL(request.url).origin !== 'https://aimentoringlch.netlify.app')return new Response(null,{status:204});
  try {return await collect(request,getStore({name:storeName,consistency:'strong'}));}
  catch {return new Response(null,{status:503});}
}

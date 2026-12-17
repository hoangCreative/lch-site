// One count per step per tab per Vietnam calendar day. No identifiers.
(() => {
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl ||
      !/^https?:$/.test(location.protocol)) return;
  const key = 'aim-steps';
  function read() {
    const day = new Date(Date.now()+7*3600000).toISOString().slice(0,10);
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
    return saved?.day === day && Array.isArray(saved.steps) ? saved : {day,steps:[]};
  }
  let state = read();
  window.addEventListener('pageshow',e=>{if(e.persisted) state=read()});
  function count(step) {
    const today = new Date(Date.now()+7*3600000).toISOString().slice(0,10);
    if (today !== state.day) Object.assign(state,{day:today,steps:[]});
    if (state.steps.includes(step)) return;
    state.steps.push(step);
    try { sessionStorage.setItem(key,JSON.stringify(state)); } catch {}
    fetch('/.netlify/functions/count', {
      method:'POST', body:step, keepalive:true, credentials:'omit',
      referrerPolicy:'no-referrer', mode:'same-origin', cache:'no-store'
    }).catch(()=>{});
  }
  function step(name){
    count('visit');
    if(name==='start'||name==='finish') count('intro');
    if(name==='finish') count('start');
    count(name);
  }
  window.aimCount = step;
  count('visit');
  if(document.getElementById('screen-intro')) count('intro');
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="https://zalo.me/"],a[href^="mailto:"]');
    if(!link) return;
    const offer=link.closest('[data-offer]')?.dataset.offer || 'general';
    step('contact');
    if(state.steps.includes('finish')) count('after');
    count('ask-'+offer);
  },true);
})();

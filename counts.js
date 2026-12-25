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
  const failed = new Set();
  function save() {
    const steps = state.steps.filter(name => !failed.has(name));
    try { sessionStorage.setItem(key, JSON.stringify({day:state.day, steps})); } catch {}
  }
  window.addEventListener('pageshow',e=>{if(e.persisted) { failed.clear(); state=read(); }});
  function count(step) {
    const today = new Date(Date.now()+7*3600000).toISOString().slice(0,10);
    if (today !== state.day) { failed.clear(); Object.assign(state,{day:today,steps:[]}); }
    if (state.steps.includes(step)) return;
    state.steps.push(step);
    save();
    // A failed write should not suppress the next page load.
    function allowNextAttempt() {
      if (state.day !== today) return;
      failed.add(step);
      save();
    }
    fetch('/.netlify/functions/count', {
      method:'POST', body:step, keepalive:true, credentials:'omit',
      referrerPolicy:'no-referrer', mode:'same-origin', cache:'no-store'
    }).then(response => { if (!response.ok) allowNextAttempt(); }, allowNextAttempt);
  }
  function step(name,correct){
    count('visit');
    if(name==='apply-answer' && correct && !state.steps.includes(name)) count('apply-hit');
    if(name==='start'||name==='finish') count('intro');
    if(name==='finish') count('start');
    count(name);
  }
  window.aimCount = step;
  count('visit');
  if(document.getElementById('screen-intro')) count('intro');
  document.addEventListener('click',event=>{
    const offerLink=event.target.closest('[data-interest]');
    if(offerLink)step(offerLink.dataset.interest);
    const link=event.target.closest('a[href^="https://zalo.me/"],a[href^="mailto:"]');
    if(!link) return;
    const offer=link.closest('[data-offer]')?.dataset.offer || 'general';
    step('contact');
    if(state.steps.includes('finish')) count('after');
    if(state.steps.includes('trial-finish')) count('trial-contact');
    count('ask-'+offer);
  },true);
})();

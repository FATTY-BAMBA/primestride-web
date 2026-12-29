(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const toggle = $('lang');
  const film = document.body.classList.contains('watch');
  const localPath = (en, isFilm) => (en ? '/en/feedback' : '/feedback') + (isFilm ? '/video' : '');
  const englishPath = () => location.pathname.startsWith('/en/');
  // All primary-site links stay on the same origin in the production build.
  const website = '';
  const siteLinks = document.querySelectorAll('[data-site]');
  const play = $('playFilm');
  const watch = [$('clipzh'), $('clipen')];
  const stop = () => watch.forEach(v => v.pause());
  function setLanguage(en, changePath) {
    stop();
    document.documentElement.lang = en ? 'en' : 'zh-Hant-TW';
    $('siteNav').setAttribute('aria-label', en ? 'Main navigation' : '主要導覽');
    document.title = (film ? (en ? 'Engineering intelligence' : '工程服務介紹') :
      (en ? 'Project feedback' : '工程實務小調查')) + ' · PrimeStride AI';
    toggle.setAttribute('aria-label', en ? '切換至繁體中文' : 'Switch to English');
    watch[0].hidden = en;
    watch[1].hidden = !en;
    if(play) play.hidden = watch[Number(en)].currentTime > 0 && !watch[Number(en)].ended;
    for (const n of document.querySelectorAll('[data-en]')) {
      if (n.dataset.zh === undefined) n.dataset.zh = n.textContent;
      n.textContent = en ? n.dataset.en : n.dataset.zh;
    }
    for (const n of document.querySelectorAll('[data-ph]')) {
      if (n.dataset.zhph === undefined) n.dataset.zhph = n.placeholder;
      n.placeholder = en ? n.dataset.ph : n.dataset.zhph;
    }
    for (const n of siteLinks) {
      n.href = website + (en ? '/en' : '/zh') + n.dataset.site;
      if (!film) { n.target='_blank'; n.rel='noopener noreferrer'; }
    }
    for (const n of document.querySelectorAll('[data-local]')) {
      n.href = localPath(en, n.dataset.local === 'film');
    }
    if(changePath) history.replaceState(null, '',localPath(en, film) + location.search + location.hash);
    document.dispatchEvent(new CustomEvent('prime-language', {detail:en}));
  }
  if(play) {
    play.addEventListener('click', () => {
      const selected=watch.find(v=>!v.hidden);
      play.hidden=true;
      selected.focus({preventScroll:true});
      selected.play().catch(()=>{play.hidden=false;});
    });
    for (const v of watch) {
      v.addEventListener('play',()=>{play.hidden=true;});
      v.addEventListener('ended',()=>{if(!v.hidden)play.hidden=false;});
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.addEventListener('pagehide',stop);
  toggle.addEventListener('click',()=>setLanguage(document.documentElement.lang!=='en',true));
  if (film) setLanguage(englishPath(),false);
  else document.addEventListener('prime-ready',()=>setLanguage(englishPath(),false),{once:true});
})();

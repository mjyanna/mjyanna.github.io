(() => {
  function lulu() {
    const id = 'profile-lulu-';
    return `<svg viewBox="-14 -2 148 170" aria-hidden="true">
      <defs>
        <radialGradient id="${id}fur" cx=".57" cy=".28" r=".75">
          <stop stop-color="#fffda5"/><stop offset=".65" stop-color="#ffe66d"/><stop offset="1" stop-color="#da9c43"/>
        </radialGradient>
        <radialGradient id="${id}face" cx=".48" cy=".63" r=".64">
          <stop stop-color="#ffa329"/><stop offset=".66" stop-color="#ffae36"/><stop offset="1" stop-color="#ffdc62" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <g fill="url(#${id}fur)" stroke="#b9772e" stroke-opacity=".35" stroke-width=".8">
        <path d="M30 87Q10 103 20 140H100Q110 103 90 87Z"/>
        <ellipse class="paw" cx="14" cy="119" rx="14" ry="13"/>
        <ellipse class="paw paw-right" cx="106" cy="119" rx="14" ry="13"/>
        <g class="coder">
        <g class="yu-head">
          <g class="yu-orange">
            <path d="M60 16Q58 9 60 5" stroke="#6c9130" stroke-width="3" stroke-opacity="1" stroke-linecap="round"/>
            <ellipse cx="60" cy="18" rx="13" ry="10" fill="#ffaf33"/>
            <ellipse cx="55" cy="14" rx="5" ry="3" fill="#ffda76" stroke="none"/>
          </g>
          <path d="M26 43Q5 13 32 31M95 41Q109 12 89 30"/>
          <path d="M60 22C86 20 99 33 108 55C127 92 96 104 60 105C24 104 -7 91 12 54C22 32 35 22 60 22Z"/>
          <ellipse cx="60" cy="71" rx="50" ry="33" fill="url(#${id}face)" stroke="none"/>
          <g class="yu-eyes" stroke="none">
            ${[40,80].map((x,i)=>`<g transform="translate(${x} 40) scale(${i?-1:1} 1)">
              <ellipse rx="7.6" ry="6.6" fill="white"/><circle cx="1.4" r="5.9" fill="#536798"/>
              <circle cx="2" r="4.9" fill="#1b1420"/><circle cx="4" cy="-2" r="1.65" fill="white"/>
            </g>`).join('')}
          </g>
          <path d="M49 81Q60 89 73 79" stroke="#753d22" stroke-opacity="1" stroke-width="1.1" stroke-linecap="round" fill="none"/>
        </g>
        </g>
      </g>
      <defs>
        <linearGradient id="${id}lid" x2=".65" y2="1">
          <stop stop-color="#f7fafb"/><stop offset=".45" stop-color="#dce3e8"/><stop offset="1" stop-color="#acb9c3"/>
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="160" rx="68" ry="5" fill="#183427" opacity=".13"/>
      <path fill="url(#${id}lid)" stroke="#8798a3" stroke-width="1.6" d="M9 114Q8 108 15 108H105Q112 108 111 114L103 154H17Z"/>
      <path fill="#ce9a34" d="M60 142Q60 135 49 132C47 125 55 120 59 125L60 128L62 124C68 120 74 126 71 132Q61 135 62 142Z"/>
      <path fill="#cbd5dc" stroke="#85949d" stroke-width="1.4" d="M-3 153H123Q121 160 112 160H8Q-1 160-3 153Z"/>
      <path fill="#8d9ca5" d="M49 153H71L68 156H52Z"/>
    </svg>`;
  }
  const visit = document.querySelector('.yu-visit');
  // Older bookmarks opened the garden as a dialog on this page.
  function routeGardenBookmark() {
    if (location.hash === '#garden') location.replace(visit.href);
  }
  window.addEventListener('hashchange', routeGardenBookmark);
  routeGardenBookmark();

  visit.innerHTML = lulu() + '<span class="code-note" lang="en" aria-hidden="true"></span>';
  const note = visit.querySelector('.code-note');
  const messages = ['Thinking...', 'loss ↓', 'It works!', 'One more epoch...', 'Coffee break?', 'Click me!', 'Psst... Click me!', 'Explore my garden!'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let nextNote, hideNote, lastNote = -1;
  function say(message){
    clearTimeout(hideNote);
    note.textContent = message;
    note.classList.add('visible');
    hideNote = setTimeout(()=>note.classList.remove('visible'),3000);
  }
  function scheduleNote(delay = 15000 + Math.random()*15000){
    clearTimeout(nextNote);
    if(reduced.matches || document.hidden || !onScreen)return;
    nextNote = setTimeout(()=>{
      if(!document.querySelector('dialog[open]') && !visit.matches(':hover,:focus-visible')){
        const choices = messages.filter((_,i)=>i!==lastNote);
        const message = choices[Math.floor(Math.random()*choices.length)];
        lastNote = messages.indexOf(message);
        say(message);
      }
      scheduleNote();
    },delay);
  }
  let onScreen = false;
  function updateNotes(){
    note.classList.remove('visible');
    scheduleNote(4500);
  }
  new IntersectionObserver(([entry])=>{
    onScreen = entry.isIntersecting;
    updateNotes();
  }).observe(visit);
  document.addEventListener('visibilitychange',updateNotes);
  reduced.addEventListener('change',updateNotes);
  visit.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='touch')say('Click me!');
  });
  visit.addEventListener('focus',()=>{
    if(visit.matches(':focus-visible'))say('Click me!');
  });
})();

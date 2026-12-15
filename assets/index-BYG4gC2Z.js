(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=`nimbus-salvagers-save-v1`,t={version:1,credits:1750,rank:7,completed:[],discoveries:[`beryl-signal`],loadout:`Rigger`,sound:!0};function n(){try{let n=JSON.parse(localStorage.getItem(e));return{...t,...n,version:1}}catch{return{...t}}}function r(t){localStorage.setItem(e,JSON.stringify(t))}var i=`modulepreload`,a=function(e){return`/Kimi-Game/`+e},o={},s={},c=function(e){return e.pathname.endsWith(`.css`)},l=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},u=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,u=document.querySelector(`meta[property=csp-nonce]`),d=u?.nonce||u?.getAttribute(`nonce`);function f(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function p(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=f(t.map(t=>{t=a(t,n);let r=p(t),u=c(r);return l(o,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=u?e.styles:e.all,n=u?s[r.href]:void 0;if(!n&&t.has(r.href))return;let a=document.createElement(`link`);if(a.rel=u?`stylesheet`:i,u||(a.as=`script`),a.crossOrigin=``,a.href=r.href,d&&a.setAttribute(`nonce`,d),n&&delete s[r.href],n?.isConnected?n.replaceWith(a):document.head.appendChild(a),u)return new Promise((e,t)=>{let n=i=>{a.removeEventListener(`load`,n),a.removeEventListener(`error`,n),i.type===`error`?(s[r.href]=a,t(Error(`Unable to preload CSS for ${r}`))):e(i)};a.addEventListener(`load`,n),a.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function u(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&u(e.reason);return e().catch(u)})},d=document.querySelector(`#app`),f=n(),p=null,m={diamond:`<svg viewBox="0 0 32 32"><path d="M16 2 28 16 16 30 4 16Z"/><path d="m16 7 7 9-7 9-7-9Z"/></svg>`,compass:`<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12"/><path d="m20 12-3 5-5 3 3-5Z"/><path d="M16 4v5M16 23v5M4 16h5M23 16h5"/></svg>`};function h(e){f={...f,...e},r(f)}function g(e,t=`command`){d.innerHTML=`
    <div class="app-shell ${t}">
      <header class="topbar">
        <button class="brand" data-action="home" aria-label="Return home">
          <span>NIMBUS</span><b>${m.diamond}</b><em>SALVAGERS</em>
        </button>
        <nav>
          <button class="${t===`command`?`active`:``}" data-action="home">PLAY</button>
          <button data-action="destinations">DESTINATIONS</button>
          <button data-action="engineer">ENGINEER</button>
          <button data-action="collections">COLLECTIONS</button>
        </nav>
        <div class="top-status">
          <span class="online"><i></i>SYSTEM ONLINE</span>
          <span class="credits">${m.diamond}<b>${f.credits}</b></span>
          <button class="icon-button" data-action="controls" aria-label="Controls">?</button>
        </div>
      </header>
      ${e}
    </div>`,_()}function _(){d.querySelectorAll(`[data-action]`).forEach(e=>e.addEventListener(`click`,()=>{let t=e.dataset.action;t===`home`&&v(),t===`briefing`&&b(),t===`destinations`&&x(),t===`engineer`&&C(),t===`collections`&&w(),t===`controls`&&E(`CONTROLS`,`
      <div class="controls-grid">
        <div><kbd>WASD</kbd><span>Move</span></div><div><kbd>MOUSE</kbd><span>Aim</span></div>
        <div><kbd>LMB</kbd><span>Fire</span></div><div><kbd>R</kbd><span>Reload</span></div>
        <div><kbd>SHIFT</kbd><span>Sprint</span></div><div><kbd>E</kbd><span>Thermal pulse</span></div>
        <div><kbd>ESC</kbd><span>Pause</span></div><div><kbd>F</kbd><span>Interact</span></div>
      </div>`)}))}function v(){p&&p.destroy(),p=null,g(`
    <main class="command-page">
      <div class="scene-backdrop" aria-hidden="true">
        <div class="cloud cloud-a"></div><div class="cloud cloud-b"></div>
        <div class="sky-platform"><i></i><i></i><i></i></div>
      </div>
      <section class="hero-panel glass">
        <p class="eyebrow"><span class="small-diamond"></span>EPISODE 01 <i></i> ECHOES OF THE FIRST ASCENT</p>
        <h1>RIDE THE<br/>UPDRAFT<span>.</span></h1>
        <p class="hero-copy">The stars are calling, Engineer.<br/>Your next adventure begins on Cirrus Reach.</p>
        <button class="primary-button" data-action="briefing"><b>▶</b><span>LAUNCH MISSION</span><em>→</em></button>
        <div class="weather"><span>FREE TO PLAY</span><i>/</i><b>WEATHER WINDOW OPEN</b></div>
      </section>
      <aside class="mission-panel glass">
        <div class="mission-kicker"><span>TRACKED MISSION</span><b>01 / 03</b></div>
        <div class="mission-detail"><div class="mission-mark">${m.compass}</div><p><span>CAMPAIGN · CHAPTER 01</span><strong>The Beryl Signal</strong></p></div>
        <p class="mission-copy">Something stirs beneath the ruins of Cirrus Reach. Follow a forgotten signal. Discover what the Squall left behind.</p>
        <button class="text-button" data-action="briefing">VIEW MISSION DETAILS <em>↗</em></button>
      </aside>
      <section class="adventure-row">
        <h2>CHOOSE YOUR NEXT ADVENTURE</h2>
        <div class="mission-cards">
          ${y(`The Beryl Signal`,`STORY MISSION`,`CAMPAIGN`,1,!0)}
          ${y(`Through the Squall`,`COOPERATIVE · AI`,`VANGUARD`,2)}
          ${y(`Trial by Wind`,`COMPETITIVE · BOTS`,`WIND TRIALS`,3)}
        </div>
      </section>
      <aside class="engineer-card glass">
        <div class="engineer-avatar">${m.compass}</div>
        <button data-action="engineer"><span>YOUR ENGINEER</span><strong>Rigger</strong><small>Thermal subclass</small></button>
        <div class="rank"><b>${f.rank}</b><span>ENGINEER RANK ${f.rank}</span></div>
      </aside>
      <footer class="bottombar"><span>?</span><b>CONTROLS</b><button id="soundToggle">${f.sound?`◖))`:`×`} <b>SOUND ${f.sound?`ON`:`OFF`}</b></button></footer>
    </main>`),d.querySelectorAll(`[data-card]`).forEach(e=>e.addEventListener(`click`,()=>{b(e.dataset.card===`1`?`The Beryl Signal`:e.dataset.card===`2`?`Through the Squall`:`Trial by Wind`)})),d.querySelector(`#soundToggle`)?.addEventListener(`click`,()=>{h({sound:!f.sound}),v()})}function y(e,t,n,r,i=!1){return`<article class="mission-card ${i?`tracked`:``}" data-card="${r}">
    <div class="card-art"><div class="card-orbit"></div><div class="card-rune">${m.compass}</div></div>
    ${i?`<b class="check">✓</b>`:``}
    <div class="card-content"><span>${i?`STORY MISSION`:t}<i>${n}</i></span><strong>${e}</strong><em>↗</em></div>
  </article>`}function b(e=`The Beryl Signal`){g(`
    <main class="briefing-page">
      <section class="briefing-visual"><button class="back-button" data-action="home">← BACK</button><div class="briefing-horizon"><div class="briefing-tower"></div></div></section>
      <section class="briefing-panel glass">
        <p class="eyebrow"><span class="small-diamond"></span>CAMPAIGN / MISSION BRIEFING</p>
        <h1>${e.toUpperCase()}</h1>
        <p>Something stirs beneath the ruins of Cirrus Reach. Follow a forgotten signal. Discover what the Squall left behind.</p>
        <dl><div><dt>LOCATION</dt><dd>BERYL SINK, CIRRUS REACH</dd></div><div><dt>DURATION</dt><dd>5–8 MIN · SOLO</dd></div></dl>
        <h3>YOUR OBJECTIVE</h3>
        <p>Fight through three enemy waves, defeat the Rotor Marshal, and reclaim the Beryl Gate.</p>
        <div class="briefing-reward"><span>REWARD</span><strong>Rainbell</strong><b>+ 450</b></div>
        <button class="primary-button" id="startMission"><b>▶</b><span>LAUNCH MISSION</span><em>→</em></button>
      </section>
    </main>`,`briefing`),d.querySelector(`#startMission`)?.addEventListener(`click`,D)}function x(){g(`<main class="collection-page"><header><p class="eyebrow">NIMBUS CHARTER</p><h1>DESTINATIONS</h1></header><div class="destination-grid">
    ${S(`CIRRUS REACH`,`The Beryl Signal`,`DISCOVERED`,`1`)}
    ${S(`COIL NINE`,`Through the Squall`,`AWAITING DISCOVERY`,`2`)}
    ${S(`SQUALL FRONT`,`Trial by Wind`,`CONTAINED`,`3`)}
  </div></main>`,`collection`)}function S(e,t,n,r){return`<article class="destination-card"><span>0${r}</span><div class="destination-art"></div><p>${e}</p><h2>${t}</h2><b>${n}</b></article>`}function C(){g(`<main class="collection-page engineer-page"><header><p class="eyebrow">COMBAT FRAME</p><h1>YOUR ENGINEER</h1></header>
    <section class="engineer-loadout glass"><div class="frame-portrait">${m.compass}<b>RIGGER</b></div><div class="loadout-copy"><span>THERMAL SUBCLASS</span><h2>RIGGER</h2><p>A steady hand on the weather line. Thermal pulse briefly shields nearby allies and reveals enemy weak points.</p>
      <div class="loadout-stats"><div><span>ARMOR</span><i><b style="width:82%"></b></i></div><div><span>AGILITY</span><i><b style="width:68%"></b></i></div><div><span>TECH</span><i><b style="width:74%"></b></i></div></div>
      <button class="primary-button" data-action="briefing"><span>SELECT LOADOUT</span><em>→</em></button></div></section></main>`,`collection`)}function w(){g(`<main class="collection-page"><header><p class="eyebrow">DISCOVERED CACHE</p><h1>COLLECTIONS</h1></header><div class="collection-grid">
    ${T(`BERYL GATE`,`Discovered`,`02`)}
    ${T(`RAINBELL`,`Locked`,`??`)}
    ${T(`FIRST ASCENT`,`Relic`,`01`)}
  </div></main>`,`collection`)}function T(e,t,n){return`<article class="collection-item"><span>${n}</span><div>${m.diamond}</div><h2>${e}</h2><b>${t.toUpperCase()}</b></article>`}function E(e,t){let n=document.createElement(`div`);n.className=`modal-backdrop`,n.innerHTML=`<section class="modal glass"><button class="modal-close" aria-label="Close">×</button><p class="eyebrow">SYSTEM</p><h2>${e}</h2>${t}</section>`,d.append(n),n.querySelector(`.modal-close`).addEventListener(`click`,()=>n.remove()),n.addEventListener(`click`,e=>{e.target===n&&n.remove()})}async function D(){d.innerHTML=`<div class="game-root" id="gameRoot"><canvas id="gameCanvas"></canvas></div>`,p=new(await(u(()=>import(`./game-DptY1YPk.js`),[]))).NimbusGame(document.querySelector(`#gameRoot`),document.querySelector(`#gameCanvas`),{sound:f.sound,onExit:()=>v(),onComplete:()=>h({credits:f.credits+450,completed:[...new Set([...f.completed,`beryl-signal`])]})}),p.start()}v();
import './styles.css';
import { loadSave, writeSave } from './save.js';

const app = document.querySelector('#app');
let save = loadSave();
let activeGame = null;

const icons = {
  diamond: '<svg viewBox="0 0 32 32"><path d="M16 2 28 16 16 30 4 16Z"/><path d="m16 7 7 9-7 9-7-9Z"/></svg>',
  compass: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12"/><path d="m20 12-3 5-5 3 3-5Z"/><path d="M16 4v5M16 23v5M4 16h5M23 16h5"/></svg>',
};

function setSave(next) {
  save = { ...save, ...next };
  writeSave(save);
}

function layout(content, mode = 'command') {
  app.innerHTML = `
    <div class="app-shell ${mode}">
      <header class="topbar">
        <button class="brand" data-action="home" aria-label="Return home">
          <span>NIMBUS</span><b>${icons.diamond}</b><em>SALVAGERS</em>
        </button>
        <nav>
          <button class="${mode === 'command' ? 'active' : ''}" data-action="home">PLAY</button>
          <button data-action="destinations">DESTINATIONS</button>
          <button data-action="engineer">ENGINEER</button>
          <button data-action="collections">COLLECTIONS</button>
        </nav>
        <div class="top-status">
          <span class="online"><i></i>SYSTEM ONLINE</span>
          <span class="credits">${icons.diamond}<b>${save.credits}</b></span>
          <button class="icon-button" data-action="controls" aria-label="Controls">?</button>
        </div>
      </header>
      ${content}
    </div>`;
  bindActions();
}

function bindActions() {
  app.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => {
    const action = button.dataset.action;
    if (action === 'home') renderCommand();
    if (action === 'briefing') renderBriefing();
    if (action === 'destinations') renderDestinations();
    if (action === 'engineer') renderEngineer();
    if (action === 'collections') renderCollections();
    if (action === 'controls') renderModal('CONTROLS', `
      <div class="controls-grid">
        <div><kbd>WASD</kbd><span>Move</span></div><div><kbd>MOUSE</kbd><span>Aim</span></div>
        <div><kbd>LMB</kbd><span>Fire</span></div><div><kbd>R</kbd><span>Reload</span></div>
        <div><kbd>SHIFT</kbd><span>Sprint</span></div><div><kbd>E</kbd><span>Thermal pulse</span></div>
        <div><kbd>ESC</kbd><span>Pause</span></div><div><kbd>F</kbd><span>Interact</span></div>
      </div>`);
  }));
}

function renderCommand() {
  if (activeGame) activeGame.destroy();
  activeGame = null;
  layout(`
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
        <div class="mission-detail"><div class="mission-mark">${icons.compass}</div><p><span>CAMPAIGN · CHAPTER 01</span><strong>The Beryl Signal</strong></p></div>
        <p class="mission-copy">Something stirs beneath the ruins of Cirrus Reach. Follow a forgotten signal. Discover what the Squall left behind.</p>
        <button class="text-button" data-action="briefing">VIEW MISSION DETAILS <em>↗</em></button>
      </aside>
      <section class="adventure-row">
        <h2>CHOOSE YOUR NEXT ADVENTURE</h2>
        <div class="mission-cards">
          ${missionCard('The Beryl Signal','STORY MISSION','CAMPAIGN',1,true)}
          ${missionCard('Through the Squall','COOPERATIVE · AI','VANGUARD',2)}
          ${missionCard('Trial by Wind','COMPETITIVE · BOTS','WIND TRIALS',3)}
        </div>
      </section>
      <aside class="engineer-card glass">
        <div class="engineer-avatar">${icons.compass}</div>
        <button data-action="engineer"><span>YOUR ENGINEER</span><strong>Rigger</strong><small>Thermal subclass</small></button>
        <div class="rank"><b>${save.rank}</b><span>ENGINEER RANK ${save.rank}</span></div>
      </aside>
      <footer class="bottombar"><span>?</span><b>CONTROLS</b><button id="soundToggle">${save.sound ? '◖))' : '×'} <b>SOUND ${save.sound ? 'ON' : 'OFF'}</b></button></footer>
    </main>`);
  app.querySelectorAll('[data-card]').forEach((card) => card.addEventListener('click', () => {
    renderBriefing(card.dataset.card === '1' ? 'The Beryl Signal' : card.dataset.card === '2' ? 'Through the Squall' : 'Trial by Wind');
  }));
  app.querySelector('#soundToggle')?.addEventListener('click', () => {
    setSave({ sound: !save.sound }); renderCommand();
  });
}

function missionCard(title, type, label, number, tracked = false) {
  return `<article class="mission-card ${tracked ? 'tracked' : ''}" data-card="${number}">
    <div class="card-art"><div class="card-orbit"></div><div class="card-rune">${icons.compass}</div></div>
    ${tracked ? '<b class="check">✓</b>' : ''}
    <div class="card-content"><span>${tracked ? 'STORY MISSION' : type}<i>${label}</i></span><strong>${title}</strong><em>↗</em></div>
  </article>`;
}

function renderBriefing(title = 'The Beryl Signal') {
  layout(`
    <main class="briefing-page">
      <section class="briefing-visual"><button class="back-button" data-action="home">← BACK</button><div class="briefing-horizon"><div class="briefing-tower"></div></div></section>
      <section class="briefing-panel glass">
        <p class="eyebrow"><span class="small-diamond"></span>CAMPAIGN / MISSION BRIEFING</p>
        <h1>${title.toUpperCase()}</h1>
        <p>Something stirs beneath the ruins of Cirrus Reach. Follow a forgotten signal. Discover what the Squall left behind.</p>
        <dl><div><dt>LOCATION</dt><dd>BERYL SINK, CIRRUS REACH</dd></div><div><dt>DURATION</dt><dd>5–8 MIN · SOLO</dd></div></dl>
        <h3>YOUR OBJECTIVE</h3>
        <p>Fight through three enemy waves, defeat the Rotor Marshal, and reclaim the Beryl Gate.</p>
        <div class="briefing-reward"><span>REWARD</span><strong>Rainbell</strong><b>+ 450</b></div>
        <button class="primary-button" id="startMission"><b>▶</b><span>LAUNCH MISSION</span><em>→</em></button>
      </section>
    </main>`, 'briefing');
  app.querySelector('#startMission')?.addEventListener('click', startMission);
}

function renderDestinations() {
  layout(`<main class="collection-page"><header><p class="eyebrow">NIMBUS CHARTER</p><h1>DESTINATIONS</h1></header><div class="destination-grid">
    ${destination('CIRRUS REACH','The Beryl Signal','DISCOVERED','1')}
    ${destination('COIL NINE','Through the Squall','AWAITING DISCOVERY','2')}
    ${destination('SQUALL FRONT','Trial by Wind','CONTAINED','3')}
  </div></main>`, 'collection');
}

function destination(location, title, state, number) {
  return `<article class="destination-card"><span>0${number}</span><div class="destination-art"></div><p>${location}</p><h2>${title}</h2><b>${state}</b></article>`;
}

function renderEngineer() {
  layout(`<main class="collection-page engineer-page"><header><p class="eyebrow">COMBAT FRAME</p><h1>YOUR ENGINEER</h1></header>
    <section class="engineer-loadout glass"><div class="frame-portrait">${icons.compass}<b>RIGGER</b></div><div class="loadout-copy"><span>THERMAL SUBCLASS</span><h2>RIGGER</h2><p>A steady hand on the weather line. Thermal pulse briefly shields nearby allies and reveals enemy weak points.</p>
      <div class="loadout-stats"><div><span>ARMOR</span><i><b style="width:82%"></b></i></div><div><span>AGILITY</span><i><b style="width:68%"></b></i></div><div><span>TECH</span><i><b style="width:74%"></b></i></div></div>
      <button class="primary-button" data-action="briefing"><span>SELECT LOADOUT</span><em>→</em></button></div></section></main>`, 'collection');
}

function renderCollections() {
  layout(`<main class="collection-page"><header><p class="eyebrow">DISCOVERED CACHE</p><h1>COLLECTIONS</h1></header><div class="collection-grid">
    ${collectionItem('BERYL GATE','Discovered','02')}
    ${collectionItem('RAINBELL','Locked','??')}
    ${collectionItem('FIRST ASCENT','Relic','01')}
  </div></main>`, 'collection');
}

function collectionItem(title, state, number) {
  return `<article class="collection-item"><span>${number}</span><div>${icons.diamond}</div><h2>${title}</h2><b>${state.toUpperCase()}</b></article>`;
}

function renderModal(title, body) {
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `<section class="modal glass"><button class="modal-close" aria-label="Close">×</button><p class="eyebrow">SYSTEM</p><h2>${title}</h2>${body}</section>`;
  app.append(modal);
  modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
  modal.addEventListener('click', (event) => { if (event.target === modal) modal.remove(); });
}

async function startMission() {
  app.innerHTML = '<div class="game-root" id="gameRoot"><canvas id="gameCanvas"></canvas></div>';
  const module = await import('./game.js');
  activeGame = new module.NimbusGame(document.querySelector('#gameRoot'), document.querySelector('#gameCanvas'), {
    sound: save.sound,
    onExit: () => renderCommand(),
    onComplete: () => setSave({ credits: save.credits + 450, completed: [...new Set([...save.completed, 'beryl-signal'])] }),
  });
  activeGame.start();
}

renderCommand();

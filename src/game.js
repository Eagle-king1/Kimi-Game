import * as THREE from 'three';

export class NimbusGame {
  constructor(root, canvas, options = {}) {
    this.root = root;
    this.canvas = canvas;
    this.options = options;
    this.running = true;
    this.paused = false;
    this.started = false;
    this.wave = 1;
    this.enemies = [];
    this.particles = [];
    this.projectiles = [];
    this.cover = [];
    this.keys = {};
    this.health = 100;
    this.ammo = 24;
    this.reserve = 96;
    this.reloading = false;
    this.abilityCooldown = 0;
    this.invulnerable = 0;
    this.score = 0;
    this.shots = 0;
    this.hits = 0;
    this.elapsed = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.touchMove = { x: 0, y: 0 };
    this.mouseDown = false;
    this.fireAccumulator = 0;
  }

  start() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x6f91a7);
    this.scene.fog = new THREE.FogExp2(0xa7bdc3, 0.0048);

    this.camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 260);
    this.camera.rotation.order = 'YXZ';
    this.camera.position.set(0, 1.7, 38);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.buildWorld();
    this.buildWeapon();
    this.buildUI();
    this.bindEvents();
    this.beginCountdown();
    this.clock = new THREE.Clock();
    this.animate();
  }

  buildWeapon() {
    const weapon = new THREE.Group();
    weapon.position.set(.46, -.48, -.82);
    weapon.rotation.set(.02, -.08, -.02);

    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x263744, metalness: .82, roughness: .28 });
    const warmMetal = new THREE.MeshStandardMaterial({ color: 0xb58a62, metalness: .72, roughness: .32 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xd8d2be, metalness: .12, roughness: .48 });

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(.22, .22, 1.08), darkMetal);
    receiver.position.z = -.12;
    receiver.castShadow = true;
    weapon.add(receiver);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .95, 10), darkMetal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, .05, -.92);
    weapon.add(barrel);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(.18, .17, .48), cream);
    stock.position.set(0, -.03, .62);
    stock.rotation.x = -.08;
    weapon.add(stock);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(.14, .38, .17), warmMetal);
    grip.position.set(0, -.27, .22);
    grip.rotation.x = -.28;
    weapon.add(grip);

    const sight = new THREE.Mesh(new THREE.BoxGeometry(.09, .08, .28), warmMetal);
    sight.position.set(0, .17, -.2);
    weapon.add(sight);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(.12, .025, .64), cream);
    rail.position.set(0, .13, -.25);
    weapon.add(rail);

    this.camera.add(weapon);
    this.weapon = weapon;
    this.scene.add(this.camera);
  }

  buildWorld() {
    const hemi = new THREE.HemisphereLight(0xbad8ef, 0x26394b, 2.1);
    this.scene.add(hemi);
    const sunLight = new THREE.DirectionalLight(0xffe4c4, 3.2);
    sunLight.position.set(-25, 38, 18);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -55; sunLight.shadow.camera.right = 55;
    sunLight.shadow.camera.top = 55; sunLight.shadow.camera.bottom = -55;
    this.scene.add(sunLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      new THREE.MeshStandardMaterial({ color: 0x526a72, roughness: 0.86, metalness: 0.08 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const grid = new THREE.GridHelper(180, 36, 0x91a8a9, 0x6f8588);
    grid.material.opacity = 0.16;
    grid.material.transparent = true;
    grid.position.y = 0.02;
    this.scene.add(grid);

    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(145, 32, 18),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: {
          topColor: { value: new THREE.Color(0x6aa0c4) },
          bottomColor: { value: new THREE.Color(0xd9ddd2) },
          offset: { value: 18 },
          exponent: { value: 0.85 },
        },
        vertexShader: 'varying vec3 vWorldPosition; void main(){vec4 worldPosition=modelMatrix*vec4(position,1.0);vWorldPosition=worldPosition.xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader: 'uniform vec3 topColor;uniform vec3 bottomColor;uniform float offset;uniform float exponent;varying vec3 vWorldPosition;void main(){float h=normalize(vWorldPosition+offset).y;gl_FragColor=vec4(mix(bottomColor,topColor,pow(max(h,0.0),exponent)),1.0);}',
      })
    );
    this.scene.add(sky);

    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(7, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff1c2, fog: false })
    );
    sunDisc.position.set(-82, 58, -118);
    this.scene.add(sunDisc);

    const sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(13, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe7ad, transparent: true, opacity: .12, fog: false })
    );
    sunHalo.position.copy(sunDisc.position);
    this.scene.add(sunHalo);

    const cloudMaterial = new THREE.MeshStandardMaterial({ color: 0xf1eee0, roughness: 1, transparent: true, opacity: .82 });
    for (let i = 0; i < 26; i++) {
      const cloud = new THREE.Group();
      const count = 3 + (i % 4);
      for (let c = 0; c < count; c++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.4 + (c % 3), 12, 8), cloudMaterial);
        puff.position.set(c * 3.2 - count * 1.4, (c % 2) * 1.4, (c % 3) * 1.2);
        puff.scale.y = .45;
        cloud.add(puff);
      }
      const angle = (i / 26) * Math.PI * 2;
      cloud.position.set(Math.cos(angle) * (58 + i % 9), 15 + (i % 5) * 3.5, Math.sin(angle) * (58 + i % 7));
      this.scene.add(cloud);
    }

    this.addRuin(-20, 8, 9, 12);
    this.addRuin(18, -4, 11, 9);
    this.addRuin(-13, -22, 7, 15);
    this.addRuin(24, 24, 8, 10);

    for (let i = 0; i < 15; i++) {
      const angle = (i / 15) * Math.PI * 2;
      const radius = 48 + (i % 3) * 6;
      this.addDistantTower(Math.cos(angle) * radius, Math.sin(angle) * radius, i % 2);
    }

    for (let i = 0; i < 7; i++) {
      const island = new THREE.Group();
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(7 + i % 3, 4 + i % 2, 2.4, 10),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0x7e948c : 0x8f9e93, roughness: .88 })
      );
      top.position.y = 8 + (i % 3) * 3;
      top.castShadow = true;
      island.add(top);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(6 + i % 3, .14, 6, 24),
        new THREE.MeshStandardMaterial({ color: 0xb58a5d, metalness: .58, roughness: .38 })
      );
      ring.position.copy(top.position);
      ring.rotation.x = Math.PI / 2;
      island.add(ring);
      const angle = i * 1.42;
      island.position.set(Math.cos(angle) * 72, 0, Math.sin(angle) * 72);
      island.rotation.y = angle;
      this.scene.add(island);
    }

    for (let i = 0; i < 5; i++) {
      const airship = new THREE.Group();
      const hull = new THREE.Mesh(
        new THREE.CapsuleGeometry(3.2, 14, 8, 16),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0xc8ae86 : 0xb5c1bd, roughness: .48, metalness: .18 })
      );
      hull.rotation.z = Math.PI / 2;
      hull.position.y = 28 + i * 4;
      hull.castShadow = true;
      airship.add(hull);

      for (const side of [-1, 1]) {
        const fin = new THREE.Mesh(
          new THREE.ConeGeometry(2.2, 5.5, 3),
          new THREE.MeshStandardMaterial({ color: 0x765d46, roughness: .58 })
        );
        fin.position.set(side * 7.5, 28.2 + i * 4, 0);
        fin.rotation.z = side * Math.PI / 2;
        airship.add(fin);
      }
      const angle = -1.1 + i * .46;
      airship.position.set(Math.cos(angle) * (82 + i * 5), 0, Math.sin(angle) * (82 + i * 5) - 12);
      airship.rotation.y = angle + Math.PI / 2;
      this.scene.add(airship);
    }

    const gate = new THREE.Group();
    gate.position.set(0, 0, -38);
    const metal = new THREE.MeshStandardMaterial({ color: 0x2d4b5a, metalness: 0.75, roughness: 0.35 });
    const copper = new THREE.MeshStandardMaterial({ color: 0xb7775e, metalness: 0.6, roughness: 0.38 });
    [-8, 8].forEach((x) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(3, 16, 3), metal);
      p.position.set(x, 8, 0); p.castShadow = true; gate.add(p);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(19, 3, 3), copper);
    beam.position.set(0, 15.5, 0); gate.add(beam);
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(2.5),
      new THREE.MeshStandardMaterial({ color: 0x72d2d4, emissive: 0x176a74, emissiveIntensity: 1.8 })
    );
    core.position.set(0, 8, 0); core.name = 'BerylCore'; gate.add(core);
    this.scene.add(gate);
  }

  addRuin(x, z, w, d) {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: 0x6d6f69, roughness: 0.82, metalness: 0.12 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), material);
    base.position.y = 1.1; base.castShadow = true; base.receiveShadow = true; group.add(base);
    for (let i = 0; i < 3; i++) {
      const column = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5 + i % 2, 1.2), material);
      column.position.set(-w / 2 + 1.5 + i * (w - 3) / 2, 4.5, (i % 2 ? d : -d) / 2);
      column.castShadow = true; group.add(column);
    }
    group.position.set(x, 0, z);
    this.scene.add(group);
    this.cover.push({ x, z, radius: Math.max(w, d) * 0.48 });
  }

  addDistantTower(x, z, variant) {
    const group = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: variant ? 0x4a5d64 : 0x3d5362, roughness: 0.5, metalness: 0.5 });
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2.2, 18, 8), metal);
    mast.position.y = 9; mast.castShadow = true; group.add(mast);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(5, 0.18, 6, 24), metal);
    ring.position.y = 12; ring.rotation.x = Math.PI / 2; group.add(ring);
    group.position.set(x, 0, z);
    this.scene.add(group);
  }

  buildUI() {
    this.root.insertAdjacentHTML('beforeend', `
      <div class="game-ui">
        <div class="crosshair"></div>
        <div class="hud-top">
          <div class="hud-wave"><span>ENEMY WAVE</span><b id="waveText">01 / 03</b></div>
          <div class="hud-objective"><span>PRIMARY OBJECTIVE</span><b id="objectiveText">CLEAR THE RUINS</b></div>
        </div>
        <button class="pause-button" id="pauseButton" aria-label="Pause">Ⅱ</button>
        <div class="hud-bottom">
          <div class="health"><span>INTEGRITY</span><strong id="healthText">100</strong><i><b id="healthBar"></b></i></div>
          <div class="ammo"><span>VANGUARD RIFLE</span><strong id="ammoText">24</strong> <small>/ <b id="reserveText">96</b></small></div>
        </div>
        <div class="ability-cooldown" id="abilityText">E</div>
        <div class="killfeed" id="killfeed"></div>
        <div class="damage-flash" id="damageFlash"></div>
        <div class="touch-controls"><div class="joystick" id="joystick"><b class="stick" id="stick"></b></div><div class="touch-actions"><button id="touchFire">FIRE</button><button id="touchReload">R</button><button id="touchAbility">E</button></div></div>
      </div>
      <div class="game-overlay hidden" id="gameOverlay"><section class="overlay-card"><p class="eyebrow">SYSTEM STATE</p><h1 id="overlayTitle">PAUSED</h1><p id="overlayCopy"></p><div class="overlay-actions" id="overlayActions"></div></section></div>
      <div class="countdown" id="countdown">3</div>
    `);
    this.healthText = document.querySelector('#healthText');
    this.healthBar = document.querySelector('#healthBar');
    this.ammoText = document.querySelector('#ammoText');
    this.reserveText = document.querySelector('#reserveText');
    this.waveText = document.querySelector('#waveText');
    this.objectiveText = document.querySelector('#objectiveText');
    this.overlay = document.querySelector('#gameOverlay');
    document.querySelector('#pauseButton').addEventListener('click', () => this.togglePause());
  }

  beginCountdown() {
    const countdown = document.querySelector('#countdown');
    let value = 3;
    countdown.textContent = value;
    this.countdownTimer = setInterval(() => {
      value--;
      if (value > 0) countdown.textContent = value;
      else {
        clearInterval(this.countdownTimer);
        countdown.textContent = 'GO';
        setTimeout(() => { countdown.remove(); }, 500);
        this.started = true;
        this.spawnWave();
      }
    }, 650);
  }

  spawnWave() {
    this.enemies.forEach((enemy) => this.scene.remove(enemy.mesh));
    this.enemies = [];
    const count = this.wave === 1 ? 5 : this.wave === 2 ? 7 : 9;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 20 + (i % 3) * 5;
      this.spawnEnemy(Math.cos(angle) * radius, Math.sin(angle) * radius - 6, this.wave === 3 && i === count - 1 ? 'marshal' : i % 3 === 0 ? 'ranged' : 'drone');
    }
    this.waveText.textContent = `0${this.wave} / 03`;
    this.objectiveText.textContent = this.wave === 3 ? 'DEFEAT THE ROTOR MARSHAL' : `CLEAR WAVE 0${this.wave}`;
  }

  spawnEnemy(x, z, type) {
    const group = new THREE.Group();
    const boss = type === 'marshal';
    const bodyColor = boss ? 0xd67d62 : type === 'ranged' ? 0x668fa2 : 0x9aa2a1;
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(boss ? 2.2 : 1.25, 12, 8),
      new THREE.MeshStandardMaterial({ color: bodyColor, metalness: .5, roughness: .42, emissive: boss ? 0x35130d : 0x071019, emissiveIntensity: boss ? .7 : .2 })
    );
    body.position.y = boss ? 2.8 : 1.6;
    body.castShadow = true;
    group.add(body);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(boss ? .48 : .22, 8, 6), new THREE.MeshBasicMaterial({ color: boss ? 0xffc58a : 0x86dfe4 }));
    eye.position.set(0, boss ? 3 : 1.8, boss ? 2 : 1.1); group.add(eye);
    group.position.set(x, 0, z);
    this.scene.add(group);
    this.enemies.push({ mesh: group, type, health: boss ? 240 : type === 'ranged' ? 65 : 45, maxHealth: boss ? 240 : type === 'ranged' ? 65 : 45, cooldown: Math.random() * 1.5, hitPulse: 0 });
  }

  bindEvents() {
    this.onKeyDown = (event) => {
      this.keys[event.code] = true;
      if (event.code === 'Escape') this.togglePause();
      if (event.code === 'KeyR') this.reload();
      if (event.code === 'KeyE') this.useAbility();
    };
    this.onKeyUp = (event) => { this.keys[event.code] = false; };
    this.onMouseMove = (event) => {
      if (document.pointerLockElement === this.canvas && this.started && !this.paused) {
        this.yaw -= event.movementX * 0.0022;
        this.pitch -= event.movementY * 0.0022;
        this.pitch = THREE.MathUtils.clamp(this.pitch, -1.25, 1.25);
      }
    };
    this.onMouseDown = (event) => {
      if (event.target === this.canvas && this.started && !this.paused) {
        if (document.pointerLockElement !== this.canvas) this.canvas.requestPointerLock?.();
        else {
          this.mouseDown = true;
          this.fire();
        }
      }
    };
    this.onMouseUp = () => { this.mouseDown = false; };
    this.onResize = () => this.resize();
    this.onContextMenu = (event) => event.preventDefault();
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('resize', this.onResize);
    this.canvas.addEventListener('contextmenu', this.onContextMenu);
    this.setupTouch();
  }

  setupTouch() {
    const joystick = document.querySelector('#joystick');
    const stick = document.querySelector('#stick');
    if (!joystick) return;
    const moveStick = (event) => {
      const touch = event.touches?.[0];
      if (!touch) return;
      const rect = joystick.getBoundingClientRect();
      let dx = touch.clientX - (rect.left + rect.width / 2);
      let dy = touch.clientY - (rect.top + rect.height / 2);
      const length = Math.hypot(dx, dy);
      if (length > 36) { dx = dx / length * 36; dy = dy / length * 36; }
      stick.style.transform = `translate(${dx}px,${dy}px)`;
      this.touchMove.x = dx / 36; this.touchMove.y = dy / 36;
    };
    joystick.addEventListener('touchstart', moveStick, { passive: true });
    joystick.addEventListener('touchmove', moveStick, { passive: true });
    joystick.addEventListener('touchend', () => { this.touchMove.x = 0; this.touchMove.y = 0; stick.style.transform = ''; });
    let aimTouch = null;
    this.canvas.addEventListener('touchstart', (event) => {
      if (event.touches.length) aimTouch = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }, { passive: true });
    this.canvas.addEventListener('touchmove', (event) => {
      if (!aimTouch || !event.touches.length) return;
      const touch = event.touches[0];
      this.yaw -= (touch.clientX - aimTouch.x) * 0.006;
      this.pitch -= (touch.clientY - aimTouch.y) * 0.006;
      this.pitch = THREE.MathUtils.clamp(this.pitch, -1.25, 1.25);
      aimTouch = { x: touch.clientX, y: touch.clientY };
    }, { passive: true });
    document.querySelector('#touchFire')?.addEventListener('touchstart', () => this.fire());
    document.querySelector('#touchReload')?.addEventListener('touchstart', () => this.reload());
    document.querySelector('#touchAbility')?.addEventListener('touchstart', () => this.useAbility());
  }

  resize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
  }

  fire() {
    if (!this.started || this.paused || this.reloading) return;
    if (this.ammo <= 0) { this.reload(); return; }
    this.ammo--;
    this.shots++;
    if (this.weapon) {
      this.weapon.position.z += .055;
      setTimeout(() => { if (this.weapon) this.weapon.position.z -= .055; }, 55);
    }
    this.updateHUD();
    this.createMuzzleFlash();

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const meshes = this.enemies.map((enemy) => enemy.mesh);
    const intersections = raycaster.intersectObjects(meshes, true);
    if (intersections.length) {
      let hitGroup = intersections[0].object;
      while (hitGroup.parent && hitGroup.parent !== this.scene) hitGroup = hitGroup.parent;
      const enemy = this.enemies.find((item) => item.mesh === hitGroup);
      if (enemy) {
        const damage = enemy.type === 'marshal' ? 34 : 30;
        enemy.health -= damage;
        enemy.hitPulse = .12;
        this.hits++;
        this.score += enemy.type === 'marshal' ? 500 : 100;
        this.createImpact(intersections[0].point);
        if (enemy.health <= 0) this.defeatEnemy(enemy);
      }
    }
  }

  createMuzzleFlash() {
    const flash = new THREE.PointLight(0xffb36f, 5, 8);
    flash.position.copy(this.camera.position);
    this.scene.add(flash);
    setTimeout(() => this.scene.remove(flash), 45);
  }

  createImpact(point) {
    for (let i = 0; i < 5; i++) {
      const spark = new THREE.Mesh(new THREE.SphereGeometry(.05), new THREE.MeshBasicMaterial({ color: 0xffbd78 }));
      spark.position.copy(point);
      spark.userData.velocity = new THREE.Vector3((Math.random()-.5)*3, Math.random()*3, (Math.random()-.5)*3);
      this.scene.add(spark);
      this.particles.push(spark);
    }
  }

  defeatEnemy(enemy) {
    const position = enemy.mesh.position.clone();
    this.scene.remove(enemy.mesh);
    this.enemies = this.enemies.filter((item) => item !== enemy);
    document.querySelector('#killfeed').textContent = enemy.type === 'marshal' ? 'ROTOR MARSHAL DEFEATED' : 'HOSTILE NEUTRALIZED';
    setTimeout(() => { if (document.querySelector('#killfeed')) document.querySelector('#killfeed').textContent = ''; }, 1800);
    if (this.enemies.length === 0) {
      if (this.wave < 3) {
        this.wave++;
        this.objectiveText.textContent = 'WAVE SECURED';
        setTimeout(() => this.spawnWave(), 1800);
      } else {
        this.completeMission();
      }
    }
  }

  reload() {
    if (this.reloading || this.ammo === 24 || this.reserve <= 0) return;
    this.reloading = true;
    this.objectiveText.textContent = 'RELOADING';
    setTimeout(() => {
      const needed = 24 - this.ammo;
      const loaded = Math.min(needed, this.reserve);
      this.ammo += loaded;
      this.reserve -= loaded;
      this.reloading = false;
      this.objectiveText.textContent = this.wave === 3 ? 'DEFEAT THE ROTOR MARSHAL' : `CLEAR WAVE 0${this.wave}`;
      this.updateHUD();
    }, 1200);
  }

  useAbility() {
    if (!this.started || this.paused || this.abilityCooldown > 0) return;
    this.invulnerable = 5;
    this.abilityCooldown = 20;
    const pulse = new THREE.Mesh(
      new THREE.SphereGeometry(7, 20, 12),
      new THREE.MeshBasicMaterial({ color: 0x88ddda, transparent: true, opacity: .12, wireframe: true })
    );
    pulse.position.copy(this.camera.position);
    this.scene.add(pulse);
    setTimeout(() => this.scene.remove(pulse), 900);
  }

  updatePlayer(delta) {
    if (!this.started || this.paused) return;
    this.camera.rotation.set(this.pitch, this.yaw, 0);
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const move = new THREE.Vector3();
    if (this.keys.KeyW) move.add(forward);
    if (this.keys.KeyS) move.sub(forward);
    if (this.keys.KeyD) move.add(right);
    if (this.keys.KeyA) move.sub(right);
    move.x += this.touchMove.x * (this.touchMove.y >= 0 ? 1 : 1);
    move.z -= this.touchMove.y;
    if (move.lengthSq() > 0) {
      move.normalize();
      const sprint = this.keys.ShiftLeft ? 1.55 : 1;
      const next = this.camera.position.clone().addScaledVector(move, delta * 9 * sprint);
      next.x = THREE.MathUtils.clamp(next.x, -42, 42);
      next.z = THREE.MathUtils.clamp(next.z, -42, 42);
      const blocked = this.cover.some((item) => Math.hypot(next.x - item.x, next.z - item.z) < item.radius);
      if (!blocked) this.camera.position.copy(next);
    }
    this.camera.position.y = 1.7 + Math.sin(performance.now() * 0.008) * (move.lengthSq() ? .035 : 0);
  }

  updateEnemies(delta) {
    if (!this.started || this.paused) return;
    for (const enemy of this.enemies) {
      enemy.cooldown -= delta;
      if (enemy.hitPulse > 0) enemy.hitPulse -= delta;
      const toPlayer = this.camera.position.clone().sub(enemy.mesh.position);
      toPlayer.y = 0;
      const distance = toPlayer.length();
      const direction = toPlayer.normalize();
      enemy.mesh.lookAt(this.camera.position.x, enemy.mesh.position.y + 1.5, this.camera.position.z);

      if (distance > (enemy.type === 'ranged' ? 12 : enemy.type === 'marshal' ? 8 : 3)) {
        const speed = enemy.type === 'marshal' ? 2.3 : enemy.type === 'ranged' ? 2.0 : 3.2;
        enemy.mesh.position.addScaledVector(direction, delta * speed);
      } else if (enemy.cooldown <= 0) {
        if (enemy.type === 'ranged') {
          this.createEnemyProjectile(enemy);
          enemy.cooldown = 1.55;
        } else {
          this.damagePlayer(enemy.type === 'marshal' ? 18 : 11);
          enemy.cooldown = enemy.type === 'marshal' ? .9 : 1.1;
        }
      }
    }
  }

  createEnemyProjectile(enemy) {
    const projectile = new THREE.Mesh(
      new THREE.SphereGeometry(.18, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xf0aa72 })
    );
    projectile.position.copy(enemy.mesh.position);
    projectile.position.y += 1.8;
    projectile.userData.velocity = this.camera.position.clone().sub(projectile.position).normalize().multiplyScalar(16);
    this.scene.add(projectile);
    this.projectiles.push(projectile);
  }

  updateProjectiles(delta) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const projectile = this.projectiles[i];
      projectile.position.addScaledVector(projectile.userData.velocity, delta);
      if (projectile.position.distanceTo(this.camera.position) < 1.05) {
        this.scene.remove(projectile);
        this.projectiles.splice(i, 1);
        this.damagePlayer(9);
      } else if (projectile.position.length() > 100) {
        this.scene.remove(projectile);
        this.projectiles.splice(i, 1);
      }
    }
  }

  updateParticles(delta) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const spark = this.particles[i];
      spark.position.addScaledVector(spark.userData.velocity, delta);
      spark.userData.velocity.y -= delta * 5;
      spark.material.opacity -= delta * 2;
      if (spark.material.opacity <= 0) { this.scene.remove(spark); this.particles.splice(i, 1); }
    }
  }

  damagePlayer(amount) {
    if (this.invulnerable > 0) return;
    this.health = Math.max(0, this.health - amount);
    this.invulnerable = .45;
    this.healthText.textContent = this.health;
    this.healthBar.style.width = `${this.health}%`;
    const flash = document.querySelector('#damageFlash');
    flash?.classList.add('hit');
    setTimeout(() => flash?.classList.remove('hit'), 120);
    if (this.health <= 0) this.defeatMission();
  }

  updateHUD() {
    this.ammoText.textContent = this.ammo;
    this.reserveText.textContent = this.reserve;
  }

  togglePause() {
    if (!this.started) return;
    this.paused = !this.paused;
    if (document.pointerLockElement) document.exitPointerLock();
    if (this.paused) {
      this.overlay.classList.remove('hidden');
      document.querySelector('#overlayTitle').textContent = 'PAUSED';
      document.querySelector('#overlayCopy').textContent = 'The Beryl Signal · Beryl Sink';
      document.querySelector('#overlayActions').innerHTML = '<button id="resumeButton" class="primary">RESUME</button><button id="exitButton">RETURN TO BASE</button>';
      document.querySelector('#resumeButton').onclick = () => this.togglePause();
      document.querySelector('#exitButton').onclick = () => this.destroy(true);
    } else {
      this.overlay.classList.add('hidden');
      if (!matchMedia('(pointer: coarse)').matches) this.canvas.requestPointerLock?.();
    }
  }

  completeMission() {
    if (!this.running) return;
    this.paused = true;
    this.options.onComplete?.({ score: this.score, shots: this.shots, hits: this.hits, elapsed: this.elapsed });
    this.overlay.classList.remove('hidden');
    document.querySelector('#overlayTitle').textContent = 'AREA CLEARED';
    document.querySelector('#overlayCopy').textContent = `Rotor Marshal neutralized · ${this.score} score · +450 Rainbell`;
    document.querySelector('#overlayActions').innerHTML = '<button id="againButton" class="primary">PLAY AGAIN</button><button id="exitButton">RETURN TO BASE</button>';
    document.querySelector('#againButton').onclick = () => location.reload();
    document.querySelector('#exitButton').onclick = () => this.destroy(true);
  }

  defeatMission() {
    if (!this.running) return;
    this.paused = true;
    this.overlay.classList.remove('hidden');
    document.querySelector('#overlayTitle').textContent = 'MISSION FAILED';
    document.querySelector('#overlayCopy').textContent = 'Restore integrity and return to the signal.';
    document.querySelector('#overlayActions').innerHTML = '<button id="againButton" class="primary">TRY AGAIN</button><button id="exitButton">RETURN TO BASE</button>';
    document.querySelector('#againButton').onclick = () => location.reload();
    document.querySelector('#exitButton').onclick = () => this.destroy(true);
  }

  animate() {
    if (!this.running) return;
    requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.clock.getDelta(), .05);
    if (!this.paused) {
      this.elapsed += delta;
      if (this.invulnerable > 0) this.invulnerable -= delta;
      if (this.abilityCooldown > 0) {
        this.abilityCooldown = Math.max(0, this.abilityCooldown - delta);
        document.querySelector('#abilityText').textContent = this.abilityCooldown ? Math.ceil(this.abilityCooldown) : 'E';
      }
      if (this.mouseDown) {
        this.fireAccumulator -= delta;
        if (this.fireAccumulator <= 0) {
          this.fire();
          this.fireAccumulator = 0.095;
        }
      } else {
        this.fireAccumulator = 0;
      }
      this.updatePlayer(delta);
      this.updateEnemies(delta);
      this.updateProjectiles(delta);
      this.updateParticles(delta);
    }
    this.renderer.render(this.scene, this.camera);
  }

  destroy(exit = false) {
    this.running = false;
    clearInterval(this.countdownTimer);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('resize', this.onResize);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
    if (document.pointerLockElement) document.exitPointerLock();
    if (exit) this.options.onExit?.();
  }
}

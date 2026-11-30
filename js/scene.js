// 3D Cyberpunk Ramen Stall Scene (Three.js r139) for Omkar Unde
(function () {
  const DATA = window.PORTFOLIO_DATA;
  const { ProjectsScreen, AboutScreen, ArcadeScreen } = window.PortfolioScreens;

  function makeSignTexture(text, subtext, bgColor, borderColor, textColor) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext("2d");

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

    ctx.shadowColor = borderColor;
    ctx.shadowBlur = 18;
    ctx.fillStyle = textColor || "#ffffff";
    ctx.font = "bold 56px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, c.width / 2, subtext ? 64 : c.height / 2);

    if (subtext) {
      ctx.shadowBlur = 8;
      ctx.fillStyle = borderColor;
      ctx.font = "bold 24px Consolas, monospace";
      ctx.fillText(subtext, c.width / 2, 118);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeVerticalNeonTexture(lines, color) {
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#080b12";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 58px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    lines.forEach((ch, idx) => {
      ctx.fillText(ch, c.width / 2, 82 + idx * 88);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeNorenTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext("2d");
    const panels = 4;
    const pw = c.width / panels;
    const chars = ["O", "M", "K", "AR"];
    for (let i = 0; i < panels; i++) {
      const x = i * pw + 6;
      const w = pw - 12;
      const g = ctx.createLinearGradient(0, 0, 0, c.height);
      g.addColorStop(0, "#4c1d95");
      g.addColorStop(1, "#7e22ce");
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, w, c.height - 10);

      ctx.strokeStyle = "#e879f9";
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 4, 4, w - 8, c.height - 18);

      ctx.fillStyle = "#fae8ff";
      ctx.font = "bold 88px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(chars[i], x + w / 2, c.height / 2 - 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeChalkboardTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 640;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, c.width - 18, c.height - 18);

    ctx.fillStyle = "#f472b6";
    ctx.font = "bold 46px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TODAY'S SPECIAL", c.width / 2, 96);

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(64, 128);
    ctx.lineTo(c.width - 64, 128);
    ctx.stroke();

    const lines = [
      { t: "AI INTERN", s: "Unified Mentor", col: "#00f0ff" },
      { t: "MERN + ML", s: "Virtual Teacher", col: "#fbbf24" },
      { t: "U-NET / GEE", s: "SAR Detection", col: "#34d399" },
      { t: "PUNE, INDIA", s: "Click signs →", col: "#c084fc" }
    ];
    lines.forEach((l, i) => {
      const y = 205 + i * 105;
      ctx.fillStyle = l.col;
      ctx.font = "bold 36px Consolas, monospace";
      ctx.fillText(l.t, c.width / 2, y);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "24px 'Segoe UI', sans-serif";
      ctx.fillText(l.s, c.width / 2, y + 36);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeFloorGridTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#04040a";
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "rgba(124, 58, 237, 0.14)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  class CyberpunkRamenWorld {
    constructor(canvasEl, callbacks) {
      this.canvas = canvasEl;
      this.callbacks = callbacks || {};
      this.currentStation = "intro"; // intro | home | projects | about | credits
      this.started = false;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x020207);
      this.scene.fog = new THREE.FogExp2(0x03020a, 0.032);

      this.camera = new THREE.PerspectiveCamera(
        46,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      this.camera.position.set(-7.5, 5.2, 13.5);
      this.lookAtCurrent = new THREE.Vector3(0.4, 2.0, 0.2);
      this.lookAtTarget = new THREE.Vector3(0.4, 2.0, 0.2);
      this.cameraPosTarget = new THREE.Vector3(-4.8, 3.15, 8.65);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: "high-performance"
      });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;

      this.raycaster = new THREE.Raycaster();
      this.pointer = new THREE.Vector2(-99, -99);
      this.isDragging = false;
      this.dragMoved = false;
      this.prevPointer = { x: 0, y: 0 };
      this.orbitYaw = 0;
      this.orbitPitch = 0;
      this.orbitZoom = 0;

      this.clickableSigns = [];
      this.screenTargets = [];
      this.animatedLanterns = [];
      this.clock = new THREE.Clock();

      this.setupLighting();
      this.buildGround();
      this.buildRamenStall();
      this.buildSignpost();
      this.buildVendingMachine();
      this.buildRooftopMonitor();
      this.buildArcadeCabinet();
      this.buildParticles();

      this.bindEvents();
      this.animate();
    }

    setupLighting() {
      const ambient = new THREE.AmbientLight(0x2d1b4e, 1.15);
      this.scene.add(ambient);

      const hemi = new THREE.HemisphereLight(0x38bdf8, 0x1e1b4b, 0.65);
      this.scene.add(hemi);

      // Warm key light inside ramen stall
      const stallLight = new THREE.PointLight(0xff8c42, 2.8, 9);
      stallLight.position.set(0, 2.2, 0.4);
      this.scene.add(stallLight);

      // Neon pink glow left/front
      const pinkLight = new THREE.PointLight(0xff007f, 3.2, 12);
      pinkLight.position.set(-2.5, 3.0, 3.2);
      this.scene.add(pinkLight);

      // Neon cyan glow right (vending & arcade)
      const cyanLight = new THREE.PointLight(0x00f0ff, 2.8, 12);
      cyanLight.position.set(3.4, 2.7, 3.1);
      this.scene.add(cyanLight);

      // Purple rim light above rooftop
      const purpleLight = new THREE.PointLight(0x9333ea, 2.6, 12);
      purpleLight.position.set(0.2, 5.2, -1.5);
      this.scene.add(purpleLight);
    }

    buildGround() {
      const floorGeo = new THREE.PlaneGeometry(70, 70);
      const floorMat = new THREE.MeshStandardMaterial({
        map: makeFloorGridTexture(),
        roughness: 0.25,
        metalness: 0.65
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      this.scene.add(floor);

      // Concrete curb/sidewalk platform under the stall
      const deckGeo = new THREE.BoxGeometry(10.6, 0.14, 5.4);
      const deckMat = new THREE.MeshStandardMaterial({
        color: 0x151823,
        roughness: 0.7,
        metalness: 0.2
      });
      const deck = new THREE.Mesh(deckGeo, deckMat);
      deck.position.set(1.2, 0.07, 0.4);
      this.scene.add(deck);

      // Neon trim along deck edge
      const trimMat = new THREE.MeshBasicMaterial({ color: 0x9333ea });
      const trim = new THREE.Mesh(new THREE.BoxGeometry(10.64, 0.04, 0.05), trimMat);
      trim.position.set(1.2, 0.14, 3.1);
      this.scene.add(trim);
    }

    buildRamenStall() {
      const stall = new THREE.Group();
      stall.position.set(-0.35, 0.14, 0);

      const darkWood = new THREE.MeshStandardMaterial({ color: 0x1f1612, roughness: 0.75 });
      const warmWood = new THREE.MeshStandardMaterial({ color: 0x4b2e1e, roughness: 0.6 });
      const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1b202b, metalness: 0.6, roughness: 0.4 });

      // Back & side walls
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.1, 0.18), darkWood);
      backWall.position.set(0, 1.55, -1.2);
      stall.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 2.5), darkWood);
      leftWall.position.set(-2.12, 1.55, 0);
      stall.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 2.5), darkWood);
      rightWall.position.set(2.12, 1.55, 0);
      stall.add(rightWall);

      // Front lower counter panel + serving bar
      const frontBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.05, 0.25), darkWood);
      frontBase.position.set(0, 0.525, 1.05);
      stall.add(frontBase);

      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.1, 0.7), warmWood);
      counterTop.position.set(0, 1.08, 1.15);
      stall.add(counterTop);

      // Interior warm glowing kitchen backdrop sign
      const innerSignMat = new THREE.MeshBasicMaterial({
        map: makeSignTexture("AI • MERN • ML", "OMKAR UNDE // PUNE", "#0b1320", "#00f0ff", "#e0f2fe")
      });
      const innerSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.8), innerSignMat);
      innerSign.position.set(0, 1.95, -1.08);
      stall.add(innerSign);

      // Purple Noren curtain
      const norenMat = new THREE.MeshBasicMaterial({
        map: makeNorenTexture(),
        side: THREE.DoubleSide
      });
      const noren = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.68), norenMat);
      noren.position.set(0, 2.68, 1.18);
      stall.add(noren);

      // Slanted roof + canopy trim
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 3.2), darkMetal);
      roof.position.set(0, 3.22, 0.1);
      stall.add(roof);

      const awning = new THREE.Mesh(new THREE.BoxGeometry(4.86, 0.14, 0.85), darkMetal);
      awning.position.set(0, 3.06, 1.48);
      awning.rotation.x = 0.25;
      stall.add(awning);

      // Main neon header sign ("OMKAR'S RAMEN") — mounted on front lip of awning, clear of monitor & hologram
      const headerMat = new THREE.MeshBasicMaterial({
        map: makeSignTexture("OMKAR'S RAMEN", "AI & FULL-STACK STUDIO", "#090414", "#ff007f", "#ffffff")
      });
      const headerSign = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.58), headerMat);
      headerSign.position.set(-0.98, 3.32, 1.98);
      stall.add(headerSign);

      const headerBack = new THREE.Mesh(new THREE.BoxGeometry(2.43, 0.64, 0.12), darkMetal);
      headerBack.position.set(-0.98, 3.32, 1.91);
      stall.add(headerBack);

      // Side vertical neon strip on left pillar
      const vertNeon = new THREE.Mesh(
        new THREE.PlaneGeometry(0.45, 1.6),
        new THREE.MeshBasicMaterial({
          map: makeVerticalNeonTexture(["人", "工", "知", "能", "開"], "#00f0ff")
        })
      );
      vertNeon.position.set(-2.22, 2.0, 0.9);
      vertNeon.rotation.y = -Math.PI / 2;
      stall.add(vertNeon);

      // Two glowing bar stools in front of counter
      [-0.9, 0.75].forEach((sx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.68, 12), darkMetal);
        leg.position.set(sx, 0.34, 1.72);
        stall.add(leg);
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.08, 20), warmWood);
        seat.position.set(sx, 0.7, 1.72);
        stall.add(seat);
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.24, 0.015, 8, 24),
          new THREE.MeshBasicMaterial({ color: 0x00f0ff })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(sx, 0.68, 1.72);
        stall.add(ring);
      });

      // Two ramen bowls on counter
      [-0.85, 0.65].forEach((bx) => {
        const bowl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.1, 0.13, 18),
          new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3 })
        );
        bowl.position.set(bx, 1.19, 1.2);
        stall.add(bowl);

        const broth = new THREE.Mesh(
          new THREE.CircleGeometry(0.16, 18),
          new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
        );
        broth.rotation.x = -Math.PI / 2;
        broth.position.set(bx, 1.258, 1.2);
        stall.add(broth);
      });

      // Hanging glowing paper lanterns
      [-1.7, 1.7].forEach((lx, idx) => {
        const lantern = new THREE.Group();
        lantern.position.set(lx, 2.55, 1.7);
        const body = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 16, 14),
          new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xff2a6d : 0xff5500 })
        );
        body.scale.set(1, 1.35, 1);
        lantern.add(body);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12), darkMetal);
        cap.position.y = 0.23;
        lantern.add(cap);
        stall.add(lantern);
        this.animatedLanterns.push({ mesh: lantern, phase: idx * 1.8 });
      });

      // AC unit on left wall with spinning fan
      const acBox = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.65, 0.85), darkMetal);
      acBox.position.set(-2.36, 1.1, -0.3);
      stall.add(acBox);
      this.acFan = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.45, 0.08),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      this.acFan.position.set(-2.54, 1.1, -0.3);
      stall.add(this.acFan);

      // A-frame chalkboard sign in front-right of counter (clear of signpost)
      const chalkGroup = new THREE.Group();
      chalkGroup.position.set(-1.15, 0.56, 2.05);
      chalkGroup.rotation.y = 0.18;
      const chalkBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(0.75, 0.94),
        new THREE.MeshBasicMaterial({ map: makeChalkboardTexture() })
      );
      chalkGroup.add(chalkBoard);
      stall.add(chalkGroup);

      // Rooftop Hologram: rotating glowing wireframe Ramen Bowl + Chopsticks (above left roof, clear of sign & monitor)
      this.hologram = new THREE.Group();
      this.hologram.position.set(-1.42, 4.62, 0.35);
      const holoBowl = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
        new THREE.MeshBasicMaterial({ color: 0xff007f, wireframe: true })
      );
      this.hologram.add(holoBowl);

      const holoRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.025, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff })
      );
      holoRing.rotation.x = Math.PI / 2;
      this.hologram.add(holoRing);

      // Chopsticks
      [-0.08, 0.08].forEach((offset, idx) => {
        const stick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.025, 1.3, 8),
          new THREE.MeshBasicMaterial({ color: 0x00f0ff })
        );
        stick.position.set(0.25 + offset, 0.35, 0);
        stick.rotation.z = -0.65 - idx * 0.12;
        this.hologram.add(stick);
      });
      stall.add(this.hologram);

      this.scene.add(stall);
    }

    buildSignpost() {
      const postGroup = new THREE.Group();
      postGroup.position.set(-3.75, 0, 2.85);

      const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.1, 14), poleMat);
      pole.position.y = 2.05;
      postGroup.add(pole);

      // Two glowing white streetlamp orbs at the top
      [-0.36, 0.36].forEach((ox) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.05), poleMat);
        arm.position.set(ox * 0.55, 3.95, 0);
        postGroup.add(arm);

        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 18, 16),
          new THREE.MeshBasicMaterial({ color: 0xfefce8 })
        );
        orb.position.set(ox, 4.08, 0);
        postGroup.add(orb);
      });

      const lampLight = new THREE.PointLight(0xfffbeb, 1.6, 8);
      lampLight.position.set(0, 3.9, 0.3);
      postGroup.add(lampLight);

      // 4 clickable directional neon signs (mounted cleanly in front-right of pole so pole never blocks text)
      const signConfigs = [
        { label: "projects", sub: "VENDING", station: "projects", y: 2.85, rotY: 0.16, rotZ: -0.03, bg: "#2b0520", border: "#ff007f" },
        { label: "about me", sub: "MONITOR", station: "about", y: 2.28, rotY: 0.08, rotZ: 0.025, bg: "#042430", border: "#00f0ff" },
        { label: "github", sub: "GLORYBEAST ↗", station: "github", y: 1.71, rotY: -0.06, rotZ: -0.02, bg: "#2a0818", border: "#fb7185" },
        { label: "credits", sub: "ARCADE", station: "credits", y: 1.14, rotY: 0.12, rotZ: 0.02, bg: "#291404", border: "#f97316" }
      ];

      signConfigs.forEach((cfg) => {
        const tex = makeSignTexture(cfg.label, cfg.sub, cfg.bg, cfg.border, "#ffffff");
        const mat = new THREE.MeshBasicMaterial({ map: tex });
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.41, 0.07), [
          new THREE.MeshBasicMaterial({ color: cfg.border }),
          new THREE.MeshBasicMaterial({ color: cfg.border }),
          new THREE.MeshBasicMaterial({ color: cfg.border }),
          new THREE.MeshBasicMaterial({ color: cfg.border }),
          mat,
          mat
        ]);
        box.position.set(0.62, cfg.y, 0.14);
        box.rotation.set(0, cfg.rotY, cfg.rotZ);
        box.userData = {
          type: "sign",
          station: cfg.station,
          baseScale: 1,
          baseY: cfg.y
        };
        postGroup.add(box);
        this.clickableSigns.push(box);
      });

      this.scene.add(postGroup);
    }

    buildVendingMachine() {
      this.projectsScreen = new ProjectsScreen((dest) => this.goToStation(dest));

      const vm = new THREE.Group();
      vm.position.set(3.05, 0.14, 0.85);
      vm.rotation.y = -0.35;

      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.35, metalness: 0.4 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.5 });

      // Main cabinet
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.75, 0.95), bodyMat);
      body.position.y = 1.375;
      vm.add(body);

      // Top neon header
      const topSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.42, 0.32),
        new THREE.MeshBasicMaterial({
          map: makeSignTexture("PROJECTS", "4 APPS • AI & MERN", "#022c22", "#34d399", "#ecfdf5")
        })
      );
      topSign.position.set(0, 2.52, 0.485);
      vm.add(topSign);

      // Interactive Touch Screen
      const screenMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.26, 1.58),
        new THREE.MeshBasicMaterial({ map: this.projectsScreen.texture })
      );
      screenMesh.position.set(0, 1.48, 0.485);
      screenMesh.userData = { type: "screen", station: "projects", handler: this.projectsScreen };
      vm.add(screenMesh);
      this.vendingScreenMesh = screenMesh;
      this.screenTargets.push(screenMesh);

      // Pickup flap at bottom
      const flap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.08), trimMat);
      flap.position.set(0, 0.35, 0.48);
      vm.add(flap);

      this.scene.add(vm);
    }

    buildRooftopMonitor() {
      this.aboutScreen = new AboutScreen((dest) => this.goToStation(dest));

      const mon = new THREE.Group();
      mon.position.set(0.88, 4.58, 0.48);
      mon.rotation.y = -0.14;

      const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.65, roughness: 0.35 });
      const neonCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

      // Stand legs
      [-0.75, 0.75].forEach((sx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 0.14), frameMat);
        leg.position.set(sx, -0.82, -0.05);
        mon.add(leg);
      });

      // Bezel
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.88, 0.14), frameMat);
      mon.add(bezel);

      // Neon border bars
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.04, 0.16), neonCyan);
      topBar.position.y = 0.95;
      mon.add(topBar);

      // Interactive Screen
      const screenMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.58, 1.72),
        new THREE.MeshBasicMaterial({ map: this.aboutScreen.texture })
      );
      screenMesh.position.z = 0.075;
      screenMesh.userData = { type: "screen", station: "about", handler: this.aboutScreen };
      mon.add(screenMesh);
      this.aboutScreenMesh = screenMesh;
      this.screenTargets.push(screenMesh);

      this.scene.add(mon);
    }

    buildArcadeCabinet() {
      this.arcadeScreen = new ArcadeScreen((dest) => this.goToStation(dest));

      const arc = new THREE.Group();
      arc.position.set(4.65, 0.14, 1.55);
      arc.rotation.y = -0.58;

      const cabMat = new THREE.MeshStandardMaterial({ color: 0x164e63, roughness: 0.4, metalness: 0.45 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.5 });

      // Lower base
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.12, 0.92), cabMat);
      base.position.y = 0.56;
      arc.add(base);

      // Control shelf
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 0.56), darkMat);
      shelf.position.set(0, 1.15, 0.34);
      arc.add(shelf);

      // Joystick & arcade buttons
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), darkMat);
      stick.position.set(-0.32, 1.27, 0.45);
      arc.add(stick);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff007f }));
      knob.position.set(-0.32, 1.35, 0.45);
      arc.add(knob);

      [0xff007f, 0x00f0ff, 0xfbbf24].forEach((col, i) => {
        const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12), new THREE.MeshBasicMaterial({ color: col }));
        btn.position.set(0.06 + i * 0.14, 1.22, 0.44);
        arc.add(btn);
      });

      // Upper monitor housing (recessed behind the tilted screen so nothing clips the screen)
      const upper = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.34, 0.62), cabMat);
      upper.position.set(0, 1.79, -0.18);
      arc.add(upper);

      // Marquee header
      const marquee = new THREE.Mesh(
        new THREE.PlaneGeometry(1.08, 0.28),
        new THREE.MeshBasicMaterial({
          map: makeSignTexture("CREDITS", "ACHIEVEMENTS & CERTS", "#1e1b4b", "#f97316", "#ffffff")
        })
      );
      marquee.position.set(0, 2.28, 0.14);
      arc.add(marquee);

      // Tilted Interactive Screen (positioned clearly in front of upper cabinet)
      const screenMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.02, 1.02),
        new THREE.MeshBasicMaterial({ map: this.arcadeScreen.texture })
      );
      screenMesh.position.set(0, 1.62, 0.26);
      screenMesh.rotation.x = -0.14;
      screenMesh.userData = { type: "screen", station: "credits", handler: this.arcadeScreen };
      arc.add(screenMesh);
      this.arcadeScreenMesh = screenMesh;
      this.screenTargets.push(screenMesh);

      this.scene.add(arc);
    }

    buildParticles() {
      // Ambient floating cyberpunk particles + bowl steam
      const count = 220;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 1] = Math.random() * 7.5 + 0.2;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 14;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.055,
        transparent: true,
        opacity: 0.65
      });
      this.particles = new THREE.Points(geo, mat);
      this.scene.add(this.particles);
    }

    computeScreenView(mesh, distance) {
      mesh.updateWorldMatrix(true, false);
      const center = new THREE.Vector3();
      const normal = new THREE.Vector3();
      mesh.getWorldPosition(center);
      mesh.getWorldDirection(normal);
      const camPos = center.clone().addScaledVector(normal, distance);
      return { camPos, lookAt: center };
    }

    start() {
      this.started = true;
      this.goToStation("home");
    }

    goToStation(station) {
      if (station === "github") {
        window.open(DATA.links.github.url, "_blank", "noopener,noreferrer");
        return;
      }

      this.currentStation = station;
      this.orbitYaw = 0;
      this.orbitPitch = 0;
      this.orbitZoom = 0;

      if (station === "home") {
        this.cameraPosTarget.set(-4.95, 3.45, 9.65);
        this.lookAtTarget.set(0.35, 2.35, 0.35);
      } else if (station === "projects") {
        const view = this.computeScreenView(this.vendingScreenMesh, 2.75);
        view.lookAt.y += 0.14;
        view.camPos.y += 0.14;
        this.cameraPosTarget.copy(view.camPos);
        this.lookAtTarget.copy(view.lookAt);
      } else if (station === "about") {
        const view = this.computeScreenView(this.aboutScreenMesh, 2.95);
        view.lookAt.y += 0.12;
        view.camPos.y += 0.12;
        this.cameraPosTarget.copy(view.camPos);
        this.lookAtTarget.copy(view.lookAt);
      } else if (station === "credits") {
        const view = this.computeScreenView(this.arcadeScreenMesh, 1.85);
        view.lookAt.y += 0.12;
        view.camPos.y += 0.12;
        this.cameraPosTarget.copy(view.camPos);
        this.lookAtTarget.copy(view.lookAt);
      }

      if (this.callbacks.onStationChange) {
        this.callbacks.onStationChange(station);
      }
    }

    updatePointer(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    bindEvents() {
      window.addEventListener("resize", () => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (!this.started) return;
        this.isDragging = true;
        this.dragMoved = false;
        this.prevPointer = { x: e.clientX, y: e.clientY };
        this.updatePointer(e.clientX, e.clientY);
      });

      window.addEventListener("pointermove", (e) => {
        if (!this.started) return;
        this.updatePointer(e.clientX, e.clientY);

        if (this.isDragging && this.currentStation === "home") {
          const dx = e.clientX - this.prevPointer.x;
          const dy = e.clientY - this.prevPointer.y;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.dragMoved = true;
          this.orbitYaw = Math.max(-0.55, Math.min(0.55, this.orbitYaw - dx * 0.0025));
          this.orbitPitch = Math.max(-0.22, Math.min(0.28, this.orbitPitch + dy * 0.002));
          this.prevPointer = { x: e.clientX, y: e.clientY };
        }

        this.checkHover();
      });

      window.addEventListener("pointerup", (e) => {
        if (!this.started) return;
        const wasDrag = this.dragMoved;
        this.isDragging = false;
        if (!wasDrag) {
          this.updatePointer(e.clientX, e.clientY);
          this.handleClick();
        }
      });

      this.canvas.addEventListener(
        "wheel",
        (e) => {
          if (!this.started || this.currentStation !== "home") return;
          e.preventDefault();
          this.orbitZoom = Math.max(-1.8, Math.min(2.6, this.orbitZoom + e.deltaY * 0.002));
        },
        { passive: false }
      );
    }

    checkHover() {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      let anyHover = false;

      // Reset hover scale on signs
      this.clickableSigns.forEach((s) => {
        s.userData.hovered = false;
      });
      // Reset screen hover states when not over them
      const screenHits = this.raycaster.intersectObjects(this.screenTargets, false);
      if (screenHits.length > 0) {
        const hit = screenHits[0];
        const handler = hit.object.userData.handler;
        if (this.currentStation === hit.object.userData.station) {
          anyHover = handler.handleHover(hit.uv);
        } else {
          // Clicking an inactive screen zooms to it
          anyHover = true;
        }
      } else {
        this.screenTargets.forEach((m) => m.userData.handler.handleHover(null));
      }

      const signHits = this.raycaster.intersectObjects(this.clickableSigns, false);
      if (signHits.length > 0) {
        signHits[0].object.userData.hovered = true;
        anyHover = true;
      }

      this.canvas.style.cursor = anyHover ? "pointer" : this.currentStation === "home" ? "grab" : "default";
    }

    handleClick() {
      this.raycaster.setFromCamera(this.pointer, this.camera);

      // 1. Check interactive screens first
      const screenHits = this.raycaster.intersectObjects(this.screenTargets, false);
      if (screenHits.length > 0) {
        const hit = screenHits[0];
        const st = hit.object.userData.station;
        if (this.currentStation !== st) {
          this.goToStation(st);
          return;
        }
        hit.object.userData.handler.handleClick(hit.uv);
        return;
      }

      // 2. Check streetlamp signpost arrows
      const signHits = this.raycaster.intersectObjects(this.clickableSigns, false);
      if (signHits.length > 0) {
        const station = signHits[0].object.userData.station;
        this.goToStation(station);
      }
    }

    animate() {
      requestAnimationFrame(() => this.animate());
      const t = this.clock.getElapsedTime();

      // Animate hologram bowl
      if (this.hologram) {
        this.hologram.rotation.y = t * 0.65;
        this.hologram.position.y = 4.62 + Math.sin(t * 2.0) * 0.08;
      }

      // Animate AC fan
      if (this.acFan) {
        this.acFan.rotation.x = t * 10.0;
      }

      // Sway lanterns gently
      this.animatedLanterns.forEach((l) => {
        l.mesh.rotation.z = Math.sin(t * 1.6 + l.phase) * 0.08;
      });

      // Sign hover micro-scale
      this.clickableSigns.forEach((s) => {
        const targetScale = s.userData.hovered ? 1.09 : 1.0;
        s.scale.x += (targetScale - s.scale.x) * 0.18;
        s.scale.y += (targetScale - s.scale.y) * 0.18;
      });

      // Subtle particle drift
      if (this.particles) {
        this.particles.rotation.y = t * 0.02;
      }

      // Smooth damped camera transition
      let desiredPos = this.cameraPosTarget.clone();
      if (this.currentStation === "home" && this.started) {
        const offset = desiredPos.clone().sub(this.lookAtTarget);
        const radius = Math.max(4.5, offset.length() + this.orbitZoom);
        offset.normalize().multiplyScalar(radius);

        // Apply subtle yaw & pitch
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.orbitYaw);
        const right = new THREE.Vector3().crossVectors(offset, new THREE.Vector3(0, 1, 0)).normalize();
        offset.applyAxisAngle(right, this.orbitPitch);
        desiredPos = this.lookAtTarget.clone().add(offset);
      }

      this.camera.position.lerp(desiredPos, 0.065);
      this.lookAtCurrent.lerp(this.lookAtTarget, 0.075);
      this.camera.lookAt(this.lookAtCurrent);

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.CyberpunkRamenWorld = CyberpunkRamenWorld;
})();

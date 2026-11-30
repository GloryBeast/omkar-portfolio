// Interactive diegetic HTML5 Canvas screens mapped onto 3D meshes via UV raycasting
(function () {
  const DATA = window.PORTFOLIO_DATA;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    let curY = y;
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + " ";
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[i] + " ";
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) {
      ctx.fillText(line.trim(), x, curY);
      curY += lineHeight;
    }
    return curY;
  }

  class InteractiveCanvasScreen {
    constructor(width, height, onNavigate) {
      this.canvas = document.createElement("canvas");
      this.canvas.width = width;
      this.canvas.height = height;
      this.ctx = this.canvas.getContext("2d");
      this.texture = new THREE.CanvasTexture(this.canvas);
      this.texture.anisotropy = 4;
      this.texture.encoding = THREE.sRGBEncoding;
      this.hitboxes = [];
      this.hoveredId = null;
      this.onNavigate = onNavigate;
    }

    clearHitboxes() {
      this.hitboxes = [];
    }

    addHitbox(id, x, y, w, h, action) {
      this.hitboxes.push({ id, x, y, w, h, action });
    }

    uvToPixel(uv) {
      return {
        x: uv.x * this.canvas.width,
        y: (1 - uv.y) * this.canvas.height
      };
    }

    findHit(uv) {
      if (!uv) return null;
      const pt = this.uvToPixel(uv);
      for (let i = this.hitboxes.length - 1; i >= 0; i--) {
        const b = this.hitboxes[i];
        if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
          return b;
        }
      }
      return null;
    }

    handleHover(uv) {
      const hit = this.findHit(uv);
      const nextId = hit ? hit.id : null;
      if (nextId !== this.hoveredId) {
        this.hoveredId = nextId;
        this.render();
      }
      return Boolean(hit);
    }

    handleClick(uv) {
      const hit = this.findHit(uv);
      if (hit && hit.action) {
        hit.action();
        return true;
      }
      return false;
    }
  }

  // -------------------------------------------------------------------------
  // 1. VENDING MACHINE SCREEN (Projects)
  // -------------------------------------------------------------------------
  class ProjectsScreen extends InteractiveCanvasScreen {
    constructor(onNavigate) {
      super(1024, 1280, onNavigate);
      this.selectedProject = null;
      this.render();
    }

    drawDrinkCan(ctx, cx, cy, color, accent, label) {
      ctx.save();
      // Glow behind bottle/can
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 78);
      g.addColorStop(0, color + "55");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 78, 0, Math.PI * 2);
      ctx.fill();

      // Can body
      roundRect(ctx, cx - 34, cy - 58, 68, 116, 14);
      const bodyGrad = ctx.createLinearGradient(cx - 34, cy, cx + 34, cy);
      bodyGrad.addColorStop(0, accent);
      bodyGrad.addColorStop(0.35, color);
      bodyGrad.addColorStop(1, accent);
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ffffffaa";
      ctx.stroke();

      // Top & bottom metallic rims
      ctx.fillStyle = "#e2e8f0";
      roundRect(ctx, cx - 30, cy - 62, 60, 10, 4);
      ctx.fill();
      roundRect(ctx, cx - 30, cy + 52, 60, 8, 4);
      ctx.fill();

      // Diagonal stripe
      ctx.fillStyle = "rgba(10, 15, 30, 0.78)";
      roundRect(ctx, cx - 30, cy - 18, 60, 36, 4);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, cx, cy + 4);
      ctx.restore();
    }

    render() {
      const { ctx, canvas } = this;
      const w = canvas.width;
      const h = canvas.height;
      this.clearHitboxes();

      // Mint-emerald vending screen background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#052e2b");
      bg.addColorStop(0.45, "#064e3b");
      bg.addColorStop(1, "#022c22");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle grid lines
      ctx.strokeStyle = "rgba(52, 211, 153, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 48) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 48) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      // Header bar
      ctx.fillStyle = "rgba(2, 20, 18, 0.78)";
      ctx.fillRect(0, 0, w, 130);
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "bold 24px 'Segoe UI', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("OMKAR'S VENDING // PROJECTS", 44, 54);
      ctx.fillStyle = "#a7f3d0";
      ctx.font = "18px 'Segoe UI', sans-serif";
      ctx.fillText(
        this.selectedProject
          ? "Project Blueprint & Tech Stack"
          : "Choose a drink to inspect a project...",
        44,
        92
      );

      // Top-right Back button
      const backHovered = this.hoveredId === "vending-back-street";
      roundRect(ctx, w - 235, 36, 195, 58, 12);
      ctx.fillStyle = backHovered ? "#10b981" : "#065f46";
      ctx.fill();
      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("← STREET VIEW", w - 137, 72);
      this.addHitbox("vending-back-street", w - 235, 36, 195, 58, () => {
        this.selectedProject = null;
        this.onNavigate("home");
      });

      if (!this.selectedProject) {
        // 2x2 grid of 4 projects
        const projects = DATA.projects;
        const padX = 48;
        const gap = 36;
        const cardW = (w - padX * 2 - gap) / 2;
        const cardH = 460;
        const startY = 170;

        projects.forEach((proj, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x = padX + col * (cardW + gap);
          const y = startY + row * (cardH + gap);
          const hid = "proj-" + proj.id;
          const isHover = this.hoveredId === hid;

          roundRect(ctx, x, y, cardW, cardH, 24);
          ctx.fillStyle = isHover ? "rgba(236, 253, 245, 0.98)" : "rgba(209, 250, 229, 0.92)";
          ctx.fill();
          ctx.lineWidth = isHover ? 5 : 2;
          ctx.strokeStyle = isHover ? "#00f0ff" : "#34d399";
          ctx.stroke();

          // Category tag
          roundRect(ctx, x + 22, y + 22, 160, 34, 17);
          ctx.fillStyle = "#064e3b";
          ctx.fill();
          ctx.fillStyle = "#6ee7b7";
          ctx.font = "bold 16px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(proj.category, x + 102, y + 45);

          // Drink bottle/can
          this.drawDrinkCan(ctx, x + cardW / 2, y + 150, proj.color, proj.accent, proj.drinkName.split(" ")[0]);

          // Title
          ctx.fillStyle = "#022c22";
          ctx.font = "bold 26px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(proj.title, x + cardW / 2, y + 258);

          // Summary
          ctx.fillStyle = "#1f2937";
          ctx.font = "18px 'Segoe UI', sans-serif";
          ctx.textAlign = "left";
          wrapText(ctx, proj.summary, x + 26, y + 296, cardW - 52, 25);

          // Inspect CTA pill
          roundRect(ctx, x + 26, y + cardH - 64, cardW - 52, 44, 12);
          ctx.fillStyle = isHover ? "#7c3aed" : "#4f46e5";
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 18px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("INSPECT PROJECT →", x + cardW / 2, y + cardH - 35);

          this.addHitbox(hid, x, y, cardW, cardH, () => {
            this.selectedProject = proj;
            this.render();
          });
        });
      } else {
        // Project Detail View
        const p = this.selectedProject;
        roundRect(ctx, 48, 168, w - 96, h - 220, 26);
        ctx.fillStyle = "rgba(236, 253, 245, 0.96)";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#34d399";
        ctx.stroke();

        // Top banner
        roundRect(ctx, 76, 198, w - 152, 185, 20);
        ctx.fillStyle = "#064e3b";
        ctx.fill();

        this.drawDrinkCan(ctx, 175, 290, p.color, p.accent, p.drinkName.split(" ")[0]);

        ctx.textAlign = "left";
        ctx.fillStyle = "#6ee7b7";
        ctx.font = "bold 20px 'Segoe UI', sans-serif";
        ctx.fillText(p.category.toUpperCase(), 265, 252);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 36px 'Segoe UI', sans-serif";
        ctx.fillText(p.title, 265, 302);

        ctx.fillStyle = "#d1fae5";
        ctx.font = "20px 'Segoe UI', sans-serif";
        ctx.fillText("Drink Code: " + p.drinkName, 265, 344);

        // Highlights
        ctx.fillStyle = "#064e3b";
        ctx.font = "bold 24px 'Segoe UI', sans-serif";
        ctx.fillText("Key Engineering Highlights", 82, 438);

        let curY = 482;
        ctx.fillStyle = "#111827";
        ctx.font = "22px 'Segoe UI', sans-serif";
        p.details.forEach((bullet) => {
          ctx.fillStyle = "#059669";
          ctx.fillText("▸", 82, curY);
          ctx.fillStyle = "#111827";
          curY = wrapText(ctx, bullet, 114, curY, w - 200, 31) + 16;
        });

        // Skills badges
        ctx.fillStyle = "#064e3b";
        ctx.font = "bold 24px 'Segoe UI', sans-serif";
        ctx.fillText("Tech Stack & Skills", 82, Math.max(curY + 24, 790));

        let pillX = 82;
        let pillY = Math.max(curY + 46, 812);
        ctx.font = "bold 19px 'Segoe UI', sans-serif";
        p.skills.forEach((sk) => {
          const tw = ctx.measureText(sk).width + 36;
          if (pillX + tw > w - 84) {
            pillX = 82;
            pillY += 54;
          }
          roundRect(ctx, pillX, pillY, tw, 42, 21);
          ctx.fillStyle = "#065f46";
          ctx.fill();
          ctx.fillStyle = "#ecfdf5";
          ctx.textAlign = "center";
          ctx.fillText(sk, pillX + tw / 2, pillY + 27);
          pillX += tw + 14;
        });

        // Bottom action buttons
        const btnY = h - 150;
        const backAllHover = this.hoveredId === "detail-go-back";
        roundRect(ctx, 82, btnY, 260, 68, 16);
        ctx.fillStyle = backAllHover ? "#047857" : "#064e3b";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 22px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("← ALL PROJECTS", 212, btnY + 42);
        this.addHitbox("detail-go-back", 82, btnY, 260, 68, () => {
          this.selectedProject = null;
          this.render();
        });

        const ghHover = this.hoveredId === "detail-open-gh";
        roundRect(ctx, w - 382, btnY, 300, 68, 16);
        ctx.fillStyle = ghHover ? "#7c3aed" : "#4f46e5";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText("VIEW ON GITHUB ↗", w - 232, btnY + 42);
        this.addHitbox("detail-open-gh", w - 382, btnY, 300, 68, () => {
          window.open(p.url, "_blank", "noopener,noreferrer");
        });
      }

      this.texture.needsUpdate = true;
    }
  }

  // -------------------------------------------------------------------------
  // 2. ROOFTOP MONITOR SCREEN (About / Skills / Experience)
  // -------------------------------------------------------------------------
  class AboutScreen extends InteractiveCanvasScreen {
    constructor(onNavigate) {
      super(1280, 880, onNavigate);
      this.activeTab = "about"; // about | skills | experience
      this.render();
    }

    render() {
      const { ctx, canvas } = this;
      const w = canvas.width;
      const h = canvas.height;
      this.clearHitboxes();

      // Dark code editor backdrop
      ctx.fillStyle = "#0b0e14";
      ctx.fillRect(0, 0, w, h);

      // Subtle glowing top border
      const topGrad = ctx.createLinearGradient(0, 0, w, 0);
      topGrad.addColorStop(0, "#00f0ff");
      topGrad.addColorStop(0.5, "#a855f7");
      topGrad.addColorStop(1, "#ff2a9d");
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, w, 6);

      // Editor top bar
      ctx.fillStyle = "#131722";
      ctx.fillRect(0, 6, w, 74);

      // Window dots
      ["#ef4444", "#f59e0b", "#10b981"].forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(42 + idx * 28, 43, 8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Back button
      const backHover = this.hoveredId === "about-back";
      roundRect(ctx, 145, 20, 150, 44, 10);
      ctx.fillStyle = backHover ? "#00f0ff" : "#1e293b";
      ctx.fill();
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = backHover ? "#0b0e14" : "#e2e8f0";
      ctx.font = "bold 18px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("← Back", 220, 48);
      this.addHitbox("about-back", 145, 20, 150, 44, () => {
        this.onNavigate("home");
      });

      ctx.fillStyle = "#94a3b8";
      ctx.font = "18px Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText("omkar_unde_portfolio.tsx", 330, 48);

      // Decorative miniature code bars on left gutter
      const codeColors = ["#fb7185", "#38bdf8", "#a855f7", "#34d399", "#fbbf24"];
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = codeColors[i % codeColors.length] + "55";
        const barW = 24 + ((i * 19) % 44);
        roundRect(ctx, 26, 120 + i * 32, barW, 8, 4);
        ctx.fill();
      }

      // Right-hand vertical tabs: About, Skills, Experience
      const tabs = [
        { id: "about", label: "About" },
        { id: "skills", label: "Skills" },
        { id: "experience", label: "Experience" }
      ];
      const tabX = w - 210;
      tabs.forEach((tab, i) => {
        const ty = 130 + i * 94;
        const active = this.activeTab === tab.id;
        const hover = this.hoveredId === "tab-" + tab.id;
        roundRect(ctx, tabX, ty, 174, 72, 12);
        ctx.fillStyle = active ? "#0e7490" : hover ? "#1e293b" : "#131722";
        ctx.fill();
        ctx.lineWidth = active ? 3 : 1.5;
        ctx.strokeStyle = active || hover ? "#00f0ff" : "#334155";
        ctx.stroke();

        ctx.fillStyle = active ? "#ffffff" : "#cbd5e1";
        ctx.font = "bold 22px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(tab.label, tabX + 87, ty + 44);

        this.addHitbox("tab-" + tab.id, tabX, ty, 174, 72, () => {
          this.activeTab = tab.id;
          this.render();
        });
      });

      // Content Area
      const cx = 128;
      const cw = w - 375;

      if (this.activeTab === "about") {
        ctx.fillStyle = "#38bdf8";
        ctx.font = "18px Consolas, monospace";
        ctx.textAlign = "left";
        ctx.fillText("<code>", cx, 134);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 46px 'Segoe UI', sans-serif";
        ctx.fillText("Hi, I'm Omkar Unde.", cx, 192);

        ctx.fillStyle = "#22d3ee";
        ctx.font = "bold 21px 'Segoe UI', sans-serif";
        ctx.fillText(
          `${DATA.owner.tagline}  •  ${DATA.owner.location}  •  ${DATA.owner.phone}`,
          cx,
          234
        );

        let y = 288;
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "21px 'Segoe UI', sans-serif";
        DATA.owner.bio.forEach((para) => {
          y = wrapText(ctx, para, cx, y, cw, 30) + 18;
        });

        // Education Cards
        ctx.fillStyle = "#f472b6";
        ctx.font = "bold 22px 'Segoe UI', sans-serif";
        ctx.fillText("Education", cx, y + 18);

        DATA.education.forEach((edu, idx) => {
          const ey = y + 36 + idx * 92;
          roundRect(ctx, cx, ey, cw, 78, 12);
          ctx.fillStyle = "#131a26";
          ctx.fill();
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 20px 'Segoe UI', sans-serif";
          ctx.fillText(edu.degree, cx + 20, ey + 32);

          ctx.fillStyle = "#94a3b8";
          ctx.font = "18px 'Segoe UI', sans-serif";
          ctx.fillText(`${edu.school} (${edu.period})`, cx + 20, ey + 60);

          ctx.fillStyle = "#00f0ff";
          ctx.font = "bold 20px 'Segoe UI', sans-serif";
          ctx.textAlign = "right";
          ctx.fillText(edu.score, cx + cw - 20, ey + 46);
          ctx.textAlign = "left";
        });

        ctx.fillStyle = "#38bdf8";
        ctx.font = "18px Consolas, monospace";
        ctx.fillText("</code>", cx, 738);
      } else if (this.activeTab === "skills") {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 42px 'Segoe UI', sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("Skills & Tech Stack", cx, 160);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "20px 'Segoe UI', sans-serif";
        ctx.fillText("Full-stack web development, applied AI/ML, computer vision, and data tooling.", cx, 198);

        let sy = 236;
        DATA.skills.forEach((group) => {
          roundRect(ctx, cx, sy, cw, 114, 14);
          ctx.fillStyle = "#121824";
          ctx.fill();
          ctx.strokeStyle = group.color + "66";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = group.color;
          ctx.font = "bold 21px 'Segoe UI', sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(group.category.toUpperCase(), cx + 22, sy + 34);

          let px = cx + 22;
          let py = sy + 52;
          ctx.font = "bold 17px 'Segoe UI', sans-serif";
          group.items.forEach((item) => {
            const tw = ctx.measureText(item).width + 26;
            if (px + tw > cx + cw - 20) {
              px = cx + 22;
              py += 40;
            }
            roundRect(ctx, px, py, tw, 34, 17);
            ctx.fillStyle = "#1e293b";
            ctx.fill();
            ctx.fillStyle = "#f8fafc";
            ctx.textAlign = "center";
            ctx.fillText(item, px + tw / 2, py + 23);
            px += tw + 10;
          });
          sy += 128;
        });
      } else if (this.activeTab === "experience") {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 42px 'Segoe UI', sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("Experience & Highlights", cx, 160);

        const exp = DATA.experience[0];
        roundRect(ctx, cx, 192, cw, 315, 16);
        ctx.fillStyle = "#121824";
        ctx.fill();
        ctx.strokeStyle = "#00f0ff88";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#00f0ff";
        ctx.font = "bold 28px 'Segoe UI', sans-serif";
        ctx.fillText(`${exp.role} — ${exp.company}`, cx + 26, 240);

        ctx.fillStyle = "#f472b6";
        ctx.font = "bold 19px Consolas, monospace";
        ctx.fillText(exp.period, cx + 26, 274);

        let by = 320;
        ctx.font = "20px 'Segoe UI', sans-serif";
        exp.bullets.forEach((b) => {
          ctx.fillStyle = "#00f0ff";
          ctx.fillText("▸", cx + 26, by);
          ctx.fillStyle = "#e2e8f0";
          by = wrapText(ctx, b, cx + 52, by, cw - 82, 28) + 12;
        });

        // Quick Achievements preview card
        roundRect(ctx, cx, 532, cw, 198, 16);
        ctx.fillStyle = "#131722";
        ctx.fill();
        ctx.strokeStyle = "#a855f766";
        ctx.stroke();

        ctx.fillStyle = "#c084fc";
        ctx.font = "bold 22px 'Segoe UI', sans-serif";
        ctx.fillText("Key Achievements", cx + 26, 570);

        let ay = 610;
        ctx.font = "19px 'Segoe UI', sans-serif";
        DATA.achievements.forEach((ach) => {
          ctx.fillStyle = "#fbbf24";
          ctx.fillText("★", cx + 26, ay);
          ctx.fillStyle = "#e2e8f0";
          ctx.fillText(`${ach.title} (${ach.org})`, cx + 54, ay);
          ay += 38;
        });
      }

      // Bottom-left Social / Contact Link Bar
      const linkKeys = ["linkedin", "github", "leetcode", "hackerrank", "email"];
      let lx = 128;
      const ly = h - 90;
      ctx.font = "bold 18px 'Segoe UI', sans-serif";
      linkKeys.forEach((key) => {
        const info = DATA.links[key];
        const bw = ctx.measureText(info.label).width + 44;
        const isHover = this.hoveredId === "social-" + key;
        roundRect(ctx, lx, ly, bw, 48, 12);
        ctx.fillStyle = isHover ? "#00f0ff" : "#1e293b";
        ctx.fill();
        ctx.strokeStyle = isHover ? "#ffffff" : "#00f0ff88";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = isHover ? "#0b0e14" : "#f8fafc";
        ctx.textAlign = "center";
        ctx.fillText(info.label, lx + bw / 2, ly + 31);
        this.addHitbox("social-" + key, lx, ly, bw, 48, () => {
          window.open(info.url, "_blank", "noopener,noreferrer");
        });
        lx += bw + 14;
      });

      this.texture.needsUpdate = true;
    }
  }

  // -------------------------------------------------------------------------
  // 3. RETRO ARCADE SCREEN (Achievements, Certifications & Credits)
  // -------------------------------------------------------------------------
  class ArcadeScreen extends InteractiveCanvasScreen {
    constructor(onNavigate) {
      super(1024, 1024, onNavigate);
      this.stage = "title"; // title | level1 | level2 | level3
      this.render();
    }

    drawSynthGrid(ctx, w, h) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#120428");
      bg.addColorStop(0.55, "#240046");
      bg.addColorStop(1, "#090218");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Perspective horizon grid at bottom
      ctx.strokeStyle = "rgba(0, 240, 255, 0.25)";
      ctx.lineWidth = 2;
      const horizonY = h * 0.62;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * 32, horizonY);
        ctx.lineTo(w / 2 + i * 160, h);
        ctx.stroke();
      }
      for (let r = 0; r < 8; r++) {
        const y = horizonY + Math.pow(r / 7, 1.7) * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }

    render() {
      const { ctx, canvas } = this;
      const w = canvas.width;
      const h = canvas.height;
      this.clearHitboxes();

      this.drawSynthGrid(ctx, w, h);

      // Retro HUD bar
      ctx.fillStyle = "#ff2a6d";
      ctx.font = "bold 24px Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText("1UP  OMKAR", 48, 56);
      ctx.textAlign = "center";
      ctx.fillStyle = "#00f0ff";
      ctx.fillText("HIGH SCORE  9999", w / 2, 56);
      ctx.textAlign = "right";
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(
        this.stage === "title"
          ? "READY"
          : this.stage === "level1"
          ? "LVL 0001"
          : this.stage === "level2"
          ? "LVL 0002"
          : "LVL 0003",
        w - 48,
        56
      );

      // Back button top-left under HUD
      const backHover = this.hoveredId === "arcade-back";
      roundRect(ctx, 48, 86, 175, 48, 8);
      ctx.fillStyle = backHover ? "#00f0ff" : "#1e1b4b";
      ctx.fill();
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = backHover ? "#090218" : "#ffffff";
      ctx.font = "bold 20px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("← STREET", 135, 117);
      this.addHitbox("arcade-back", 48, 86, 175, 48, () => {
        this.stage = "title";
        this.onNavigate("home");
      });

      if (this.stage === "title") {
        // Chrome Sunset Logo
        const logoGrad = ctx.createLinearGradient(0, 260, 0, 400);
        logoGrad.addColorStop(0, "#ffffff");
        logoGrad.addColorStop(0.45, "#00f0ff");
        logoGrad.addColorStop(0.55, "#ff007f");
        logoGrad.addColorStop(1, "#fbbf24");
        ctx.fillStyle = logoGrad;
        ctx.font = "bold 92px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("CREDITS", w / 2, 355);

        ctx.fillStyle = "#e0f2fe";
        ctx.font = "bold 28px Consolas, monospace";
        ctx.fillText("ACHIEVEMENTS • CERTIFICATIONS • LINKS", w / 2, 415);

        const startHover = this.hoveredId === "arcade-start";
        roundRect(ctx, w / 2 - 210, 500, 420, 86, 14);
        ctx.fillStyle = startHover ? "#ff007f" : "#00f0ff";
        ctx.fill();
        ctx.fillStyle = startHover ? "#ffffff" : "#090218";
        ctx.font = "bold 32px Consolas, monospace";
        ctx.fillText("▶ CLICK TO START", w / 2, 554);
        this.addHitbox("arcade-start", w / 2 - 210, 500, 420, 86, () => {
          this.stage = "level1";
          this.render();
        });

        ctx.fillStyle = "#c4b5fd";
        ctx.font = "22px Consolas, monospace";
        ctx.fillText("© 2026 OMKAR UNDE  •  PUNE, INDIA", w / 2, 880);
      } else if (this.stage === "level1") {
        ctx.fillStyle = "#fbbf24";
        ctx.font = "bold 38px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("LEVEL 0001 // ACHIEVEMENTS", w / 2, 200);

        let y = 260;
        DATA.achievements.forEach((ach) => {
          roundRect(ctx, 72, y, w - 144, 152, 16);
          ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
          ctx.fill();
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 3;
          ctx.stroke();

          roundRect(ctx, 96, y + 24, 138, 34, 8);
          ctx.fillStyle = "#fbbf24";
          ctx.fill();
          ctx.fillStyle = "#090218";
          ctx.font = "bold 18px Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillText(ach.badge, 165, y + 47);

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 25px 'Segoe UI', sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(ach.title, 96, y + 96);

          ctx.fillStyle = "#67e8f9";
          ctx.font = "21px 'Segoe UI', sans-serif";
          ctx.fillText(ach.org, 96, y + 130);
          y += 176;
        });

        const nextHover = this.hoveredId === "arcade-next-1";
        roundRect(ctx, w / 2 - 170, 835, 340, 76, 14);
        ctx.fillStyle = nextHover ? "#ff007f" : "#00f0ff";
        ctx.fill();
        ctx.fillStyle = nextHover ? "#ffffff" : "#090218";
        ctx.font = "bold 28px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("NEXT LEVEL ▶", w / 2, 883);
        this.addHitbox("arcade-next-1", w / 2 - 170, 835, 340, 76, () => {
          this.stage = "level2";
          this.render();
        });
      } else if (this.stage === "level2") {
        ctx.fillStyle = "#00f0ff";
        ctx.font = "bold 38px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("LEVEL 0002 // CERTIFICATIONS", w / 2, 200);

        let y = 250;
        DATA.certifications.forEach((cert, i) => {
          roundRect(ctx, 84, y, w - 168, 92, 14);
          ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
          ctx.fill();
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.fillStyle = "#f472b6";
          ctx.font = "bold 24px Consolas, monospace";
          ctx.textAlign = "left";
          ctx.fillText(`0${i + 1}.`, 114, y + 55);

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 25px 'Segoe UI', sans-serif";
          ctx.fillText(cert, 174, y + 55);
          y += 108;
        });

        const nextHover = this.hoveredId === "arcade-next-2";
        roundRect(ctx, w / 2 - 170, 835, 340, 76, 14);
        ctx.fillStyle = nextHover ? "#ff007f" : "#00f0ff";
        ctx.fill();
        ctx.fillStyle = nextHover ? "#ffffff" : "#090218";
        ctx.font = "bold 28px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("NEXT LEVEL ▶", w / 2, 883);
        this.addHitbox("arcade-next-2", w / 2 - 170, 835, 340, 76, () => {
          this.stage = "level3";
          this.render();
        });
      } else if (this.stage === "level3") {
        ctx.fillStyle = "#ff2a9d";
        ctx.font = "bold 38px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("LEVEL 0003 // LINKS & CREDITS", w / 2, 200);

        const items = [
          { key: "github", title: "GitHub — github.com/GloryBeast" },
          { key: "linkedin", title: "LinkedIn — linkedin.com/in/Omkarunde" },
          { key: "leetcode", title: "LeetCode — leetcode.com/Omkarunde" },
          { key: "hackerrank", title: "HackerRank — hackerrank.com/Omkarunde1418" },
          { key: "email", title: "Email — omkarunde1418@gmail.com" }
        ];
        let y = 250;
        items.forEach((it) => {
          const isHover = this.hoveredId === "arc-link-" + it.key;
          roundRect(ctx, 96, y, w - 192, 76, 14);
          ctx.fillStyle = isHover ? "#7c3aed" : "rgba(15, 23, 42, 0.9)";
          ctx.fill();
          ctx.strokeStyle = isHover ? "#ffffff" : "#c084fc";
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 24px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(it.title + " ↗", w / 2, y + 46);
          this.addHitbox("arc-link-" + it.key, 96, y, w - 192, 76, () => {
            window.open(DATA.links[it.key].url, "_blank", "noopener,noreferrer");
          });
          y += 94;
        });

        ctx.fillStyle = "#a5f3fc";
        ctx.font = "20px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("3D Ramen Stall concept inspired by jesse-zhou.com", w / 2, 760);

        const doneHover = this.hoveredId === "arcade-finish";
        roundRect(ctx, w / 2 - 200, 825, 400, 76, 14);
        ctx.fillStyle = doneHover ? "#10b981" : "#00f0ff";
        ctx.fill();
        ctx.fillStyle = "#090218";
        ctx.font = "bold 28px Consolas, monospace";
        ctx.fillText("FINISH → STREET VIEW", w / 2, 873);
        this.addHitbox("arcade-finish", w / 2 - 200, 825, 400, 76, () => {
          this.stage = "title";
          this.onNavigate("home");
        });
      }

      this.texture.needsUpdate = true;
    }
  }

  window.PortfolioScreens = {
    ProjectsScreen,
    AboutScreen,
    ArcadeScreen
  };
})();

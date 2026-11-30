<div align="center">

# 🍜 Omkar's Ramen — Interactive 3D Developer Portfolio

**A cyberpunk 3D ramen stall portfolio built with Three.js — inspired by [jesse-zhou.com](https://www.jesse-zhou.com/)**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-00f0ff?style=for-the-badge&logo=github)](https://glorybeast.github.io/omkar-portfolio/)
[![Three.js](https://img.shields.io/badge/Three.js-r139-ff007f?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Zero Build](https://img.shields.io/badge/Setup-Zero%20Build%20Static-a855f7?style=for-the-badge)](#run-locally)

<br />

<img src="assets/preview.png" alt="Omkar's Ramen 3D Cyberpunk Portfolio Preview" width="100%" />

</div>

---

## ✨ Overview

**Omkar's Ramen** turns a developer resume into an explorable **3D cyberpunk street stall**. Visitors start at an atmospheric night-street view—complete with glowing neon signage, swaying lanterns, a spinning wireframe ramen hologram, and a streetlamp signpost—and click signs or machines to smoothly zoom the camera into interactive diegetic 3D screens.

Built with **vanilla HTML/CSS/JavaScript + Three.js (`r139`)**, it requires **zero build tools, zero bundlers, and zero external API calls**—meaning you can open `index.html` directly from disk or host it instantly on GitHub Pages, Netlify, or Vercel.

---

## 🕹️ Interactive 3D Stations

| Station | 3D Object | What's Inside |
|---|---|---|
| **Navigation Hub** | Foreground Streetlamp Signpost | Clickable neon arrows (`projects`, `about me`, `github`, `credits`) with hover animations and smooth camera transitions |
| **Projects** | Mint-Green Vending Machine | 2×2 interactive drink-card grid for **Virtual Teacher (v-1.0)**, **Packet Sniffer (GeomapIP)**, **Weather Forecast**, and **SAR Change Detection**, each opening a detailed blueprint view with tech badges & GitHub links |
| **About / Skills / Experience** | Rooftop Code-Editor Monitor | Dark IDE-themed screen with **About**, **Skills**, and **Experience** tabs (Unified Mentor AI Intern, Education, tech stack) plus clickable social/contact pills |
| **Achievements & Certs** | Retro Synthwave Arcade Cabinet | Multi-stage arcade experience: **Level 0001** (Hackathon & competition achievements), **Level 0002** (5 certifications), and **Level 0003** (Links & credits) |

---

## 🚀 Key Features

- **Diegetic UV-Raymapped 3D Screens:** All station UIs (`ProjectsScreen`, `AboutScreen`, `ArcadeScreen`) render onto high-DPI HTML5 `<canvas>` textures mapped onto 3D meshes, supporting real-time hover highlights and click hitboxes via `THREE.Raycaster`.
- **Procedural 3D Scene:** Custom-built stall geometry, neon textures, reflective cyber-grid floor, animated AC fan, swaying lanterns, and floating particle field—no heavy external `.glb` downloads required.
- **Smooth Damped Camera & Orbit Controls:** Drag to look around and scroll to zoom in Street View, plus a top HUD pill bar (`Street`, `Projects`, `About Me`, `Arcade / Certs`, `GitHub ↗`) for one-click navigation on any screen size.
- **Offline & Lightweight:** Ships with `vendor/three.min.js` locally and caps pixel ratio for smooth frame rates even on integrated GPUs.

---

## 📁 Project Structure

```text
omkar-portfolio/
├── index.html          # Ramen loader, START overlay, HUD, and script entry points
├── style.css           # Cyberpunk neon overlays, HUD pills, and responsive styles
├── assets/
│   └── preview.png     # Street View preview screenshot
├── vendor/
│   └── three.min.js    # Local Three.js r139 UMD build
└── js/
    ├── data.js         # Resume data (bio, experience, education, projects, skills, links)
    ├── screens.js      # Interactive 2D canvas renderers & UV hitbox managers
    ├── scene.js        # 3D Three.js stall, lighting, camera fly-ins & raycasting
    └── main.js         # Loading sequence, START flow & HUD wiring
```

---

## 🛠️ Run Locally

No `npm install` or build step is needed:

```bash
git clone https://github.com/GloryBeast/omkar-portfolio.git
cd omkar-portfolio
```

- **Easiest:** Double-click `index.html` to open it directly in Chrome, Edge, or Firefox.
- **Or serve with any static server:**
  ```bash
  npx serve .
  # or
  python -m http.server 8080
  ```

### Customizing Content

All personal info, experience, projects, skills, achievements, certifications, and social URLs live in [`js/data.js`](js/data.js). Edit `window.PORTFOLIO_DATA` and refresh the browser to see your changes immediately.

---

## 🙏 Credits & Inspiration

- 3D cyberpunk ramen stall concept and spatial navigation inspired by **[Jesse Zhou (jesse-zhou.com)](https://www.jesse-zhou.com/)**.
- Built with **[Three.js](https://threejs.org/)**.

---

## 📬 Connect with Omkar Unde

- **GitHub:** [github.com/GloryBeast](https://github.com/GloryBeast)
- **LinkedIn:** [linkedin.com/in/Omkarunde](https://www.linkedin.com/in/Omkarunde)
- **LeetCode:** [leetcode.com/Omkarunde](https://leetcode.com/Omkarunde)
- **HackerRank:** [hackerrank.com/Omkarunde1418](https://www.hackerrank.com/Omkarunde1418)
- **Email:** [omkarunde1418@gmail.com](mailto:omkarunde1418@gmail.com)

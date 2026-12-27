# HANAMIYA — Festival Explorer

> **A joyful, 100% procedural Sakura Festival web adventure starring Hana the curious little fox.**  
> Built for **Round 2: Festival-Based Game Development Challenge** (Unstop Igniter's Club, SRM University-AP).

![License: MIT](https://img.shields.io/badge/License-MIT-cf2d2a.svg)
![Built with Vite](https://img.shields.io/badge/Vite-8-f3cb6e.svg)
![Phaser 4](https://img.shields.io/badge/Phaser-4-2a1f1b.svg)
![Zero Image Assets](https://img.shields.io/badge/Image%20Assets-0%20(100%25%20Code)-5e7354.svg)

---

## Live Demo

- **Deployed Game:** https://henamiya.netlify.app/ 
- **Repository:** https://github.com/Akshitha-hub348/HANAMIYA

---

## 1. Project Overview & Objectives

**HANAMIYA** turns a traditional Japanese *Hanami* (spring blossom-viewing) atmosphere into a cohesive, playable festival journey rather than a disconnected menu of arcade clones.

Meet **HANA**, a mischievous little fox who receives a golden invitation to become the **youngest-ever Festival Explorer**. There is no dying tree or world-ending crisis — just a warm, joyful adventure where Hana walks through the festival, visits attractions, plays competitions, dresses up in earned accessories, discovers hidden golden sakura charms, climbs an arched koi bridge, cooks steaming ramen, rings wind chimes, and choreographs a grand nighttime **Hanabi** fireworks finale.

### Key Objectives
- Deliver a **distinctive, cohesive woodblock-print aesthetic** (vermilion `#cf2d2a`, washi cream `#faf0df`, sumi ink `#2a1f1b`, antique gold `#f3cb6e`).
- Make **Hana the living star** across every screen — walking, idling, reacting to food stalls, climbing bridges, celebrating victories, and wearing unlocked accessories.
- Engineer a **zero-asset, silky-smooth browser experience** with procedural graphics, spring physics, and synthesized Web Audio.

## ⭐ IMPORTANT: Complete All 4 Festival Attractions to Unlock the Grand Sakura City!

**Don't miss the biggest part of HANAMIYA!**

HANAMIYA follows a progressive festival adventure. Players must complete **all FOUR festival attractions at least once** to earn their four Hanko stamps and unlock the magnificent **Grand Sakura Festival Street**.

### Your Four Challenges:
1. 🌸 **Petal Dash** – Collect petals and overcome obstacles.
2. 🏮 **Lantern Master** – Test your memory by repeating lantern sequences.
3. 🍡 **Dango Tower** – Build a perfectly balanced dango tower.
4. 🐟 **Koi Carnival** – Solve the koi pond pipe-connection puzzle.

### 🔓 The Grand Unlock
Once all four attractions have been completed and all four stamps are collected, the Grand Sakura Festival Street becomes accessible!

And that's where the extraordinary adventure begins:

- Explore a beautiful, expansive festival avenue.
- Discover interactive food stalls and festival activities.
- Cross the magnificent Koi Bridge.
- Find all **8 hidden Golden Sakura Charms**.
- Experience the spectacular **Hanabi Night Fireworks Finale**!

<blockquote>
🌸 **IMPORTANT FOR PLAYERS:** Playing only one or two attractions will not unlock the city. You must complete all FOUR attractions at least once to experience the full HANAMIYA adventure.
</blockquote>

**Play all four. Collect all four stamps. Unlock the city. Experience the grand finale!**

---

## 2. Festival Theme & Concept

Inspired by the spirit of Japanese **Hanami** (cherry-blossom viewing) and **Matsuri / Hanabi** (summer-style festival stalls, lanterns, chimes, and river fireworks). All competitions, characters, and stamp quests are original fictional creations designed respectfully as playful entertainment rather than historical depictions.

---

## 3. What Makes HANAMIYA Unique

1. **100% Zero-Asset Procedural Art & Audio** — Zero external PNGs, JPGs, sprite sheets, or MP3s. Hana, her outfits, swaying sakura trees, Kyoto-style skyline, stone lanterns, koi pond, woodblock icons, photographic fireworks, and pentatonic koto music are all synthesized live in code.
2. **Two-Layer Living Sakura Trees** — Trunks and branches stay firmly rooted while every individual blossom canopy cluster is pre-baked onto an offscreen sprite with an independent critically-damped spring that ripples smoothly as your cursor sweeps across the screen.
3. **Continuous Character Progression** — Earned Hanko stamps unlock wearable accessories (`Explorer Cap`, `Matsuri Mask`, `Starlight Charm`, `Dango Pin`, `Golden Crest`) rendered directly on Hana across the Title screen, Walkable Promenade, Explorer Closet, Grand Street, and Phaser mini-games.
4. **Unlocked Open-World Festival Street** — Earning all 4 stamps opens a scrollable `3,200px` avenue with landmark-specific mini-puzzles (*Ramen Order Dash*, *Feed the Lucky Koi*), clickable *Furin* chimes, *Taiko* rhythm drum combos, *Ema* wish plaques, and **8 Golden Sakura charms**.
5. **Photographic *Hanabi* Fireworks + Postcard Export** — Features illuminated volumetric smoke clouds, razor-thin curved chrysanthemum needles, pearl-glitter brocade bursts, triple angled mortar launches, layered sub-bass cannon boom synthesis, and a **Save Photo** button exporting a PNG keepsake.

---

## 4. Game Features & Gameplay Mechanics

### Four Stamp Attractions (5 Levels Each · Up to 60 Stars)

| Attraction | Engine | Gameplay & Mechanics | Unlockable Accessory |
|---|---|---|---|
| **Petal Dash** (`花びら`) | Phaser 4 | Scrolling festival lane runner. Move with mouse, touch, or `← →` / `A D`. Collect cream petals & gold wishes, dodge dark smoke puffs, grab the **Fan Magnet** power-up, trigger **`Space` / `Shift` Dash** (blasts through hazards!), and reach **Festival Fever ×2** at 8+ combo. | **Matsuri Mask** |
| **Lantern Master** (`提灯`) | DOM + Web Audio | Escalating **4 → 5 → 6** crested lanterns (`花 月 波 風 火 鈴`) with pentatonic chimes, speed bonuses, and **3 Festival Charms (lives)** with replay hints. | **Starlight Charm** |
| **Dango Tower** (`団子`) | Phaser 4 | Pendulum-swinging sweet stacking (*Sakura, Mochi, Matcha, Yuzu*) with **dynamic tower wobble physics**. Center drops trigger **PERFECT rings** that steady the lean. Hana cheers live beside the stall! | **Dango Pin** |
| **Koi Carnival** (`鯉池`) | DOM + BFS | Guaranteed-solvable `4×4` to `6×6` stream tile-rotation puzzle with **IN / OUT** gates, bonus **golden lotus pearls**, and an **animated koi fish** that swims along your completed path. | **Golden Crest** |

### Grand Sakura Festival Street *(Unlocks at 4 / 4 Stamps)*

Walk freely across a `3,200px` open-air avenue with smooth velocity inertia, camera follow, and **exact quadratic arch climbing + slope tilting** over the **Koi Bridge**:
- **Torii Gate** (`桜祭`) — Sacred entrance salute, petal burst, and bell chime.
- **Ema Wish Board** — Hang golden wish plaques displaying rotating spring wishes.
- **Ramen & Dango Yatai Alley** — Launch **Ramen Order Dash**, matching 3 requested toppings in order into a steaming ceramic bowl.
- **Furin Wind Chime Pavilion** — Click any of the 7 individual glass chimes to play its own pentatonic note and swing in the breeze.
- **Koi Bridge & Pond** — Climb up and over the arch, tap the pond to feed leaping koi, or launch the **Feed the Lucky Koi** sequence puzzle.
- **Taiko Yagura Stage** — Beat the drumhead to bounce the lantern garland and build **`BOOM ×N`** combos.
- **Explorer Shrine** — Displays all 4 earned Hanko stamp seals and unlocks the **Night Hanabi Finale** once all 8 Golden Sakura charms are collected.

### Hanabi Festival — *Sky Choreographer* (Night Finale)
- Pick **`Champagne (1)`**, **`Pearl Rose (2)`**, or **`Crimson (3)`** shells from the viewing dock (keys `1` / `2` / `3` or click).
- Match glowing colored sky rings while the **outer golden timing ring** hits its sweet spot for **`PERFECT`** bonuses.
- Chain **Twin Linked Pairs** (`SYNC` bonus), tap drifting **Golden Bonus Lanterns (`+✦`)** for extra lives and Salvo charge, and press **`F` / `B`** (or click **`BOOM! Salvo`**) at `4/4` charge for a screen-clearing mortar barrage.
- Finish all 12 matches to trigger a **14-shell Grand Finale**, record your high score, and **Save Photo** as a PNG postcard.

### Quality-of-Life Features
- **Global `Dark / Day` Theme Toggle** — Available on every screen (lacquered-crimson night vs. vermilion-washi day), synced live with the street sky and persisted in `localStorage`.
- **Global `Petals On / Off` Toggle** — Accessible across Title, Village, Street, and every mini-game.
- **Music & Sound Toggles** — Independent gain-ramped mute controls with clear on/off SVG icons (no accidental beep when muting).
- **Cursor Breeze Ribbon** — Smooth tapering cream trail & evenly spaced floating petals following pointer movement, plus gentle wind waves through the trees.
- **Safe `Reset` Confirmation** — Inline 2-step reset clears all saved progress (`hanamiya_v2` and legacy `hanamiya`) for a clean replay.
- **Responsive Design** — Works on desktop, tablet, and mobile viewports.

---

## 5. Technology Stack & Tools

| Layer | Technology |
|---|---|
| **Build Tool & Dev Server** | [Vite 8](https://vite.dev/) (ES Modules) |
| **Action / Physics Mini-Games** | [Phaser 4](https://phaser.io/) (`Petal Dash`, `Dango Tower`) |
| **UI Transitions** | [GSAP 3](https://gsap.com/) |
| **Scenery, Street & Fireworks** | HTML5 2D Canvas (offscreen pre-baked sprites, additive blending, damped spring physics) |
| **Character & Iconography** | Handcrafted inline SVG (`src/hana.js`, `src/icons.js`) + Canvas 2D sprite generation |
| **Audio Engine** | Web Audio API (32-step Yo-pentatonic koto synth, master lowpass filter, delay echo bus, layered cannon boom synthesis) |
| **Persistence** | Browser `localStorage` |
| **Typography** | Google Fonts — `Cinzel`, `Shippori Mincho`, `Cormorant Garamond`, `Plus Jakarta Sans` |
| **Deployment** | Static hosting via Netlify (`netlify.toml`) |

---

## 6. System Architecture & Project Structure

```mermaid
flowchart TD
    HTML["index.html<br/>#bg · #stage · #ui · #fx"] --> MAIN["src/main.js<br/>Screen Router & Lifecycle"]
    MAIN --> STATE["src/state.js<br/>Progress, Stamps, Accessories, Theme"]
    MAIN --> WORLD["src/world.js<br/>Parallax Scenery, Spring Trees, Petal Rain"]
    MAIN --> AUDIO["src/audio.js<br/>Pentatonic Koto Synth & Hanabi Boom SFX"]
    MAIN --> VILLAGE["src/village.js<br/>Walkable Promenade & Booths"]
    MAIN --> STREET["src/street.js<br/>3200px Avenue, Bridge Climb & Mini-Puzzles"]
    MAIN --> GAMES["src/games/"]
    GAMES --> CATCH["catch.js (Phaser 4)"]
    GAMES --> DANGO["dango.js (Phaser 4)"]
    GAMES --> PUZ["puzzles.js (Lanterns & Koi BFS)"]
    GAMES --> HANABI["hanabi.js (Canvas Fireworks)"]
    HANA["src/hana.js<br/>Procedural Fox & Accessories"] --> MAIN
    HANA --> VILLAGE
    HANA --> STREET
    HANA --> CATCH
    HANA --> DANGO
    HANA --> HANABI
    ICONS["src/icons.js<br/>Woodblock SVG Icons"] --> MAIN
    ICONS --> VILLAGE
```

```text
hanamiya/
├── index.html            # Clean 4-layer entry shell (#bg, #stage, #ui, #fx)
├── netlify.toml          # Preconfigured Netlify build & publish settings
├── package.json          # Scripts & dependencies (vite, phaser, gsap)
├── LICENSE               # MIT License
├── README.md             # Project documentation
├── docs/                 # Add gameplay screenshots here
└── src/
    ├── main.js           # Screen manager, Passport/Closet, global toggles & reset flow
    ├── state.js          # localStorage persistence, stamps, accessories & theme state
    ├── style.css         # Woodblock-print UI system, Day/Dark themes & animations
    ├── audio.js          # Procedural Web Audio koto music & firework cannon SFX
    ├── hana.js           # Original animated Hana fox (SVG + Canvas frame generator)
    ├── icons.js          # Custom woodblock game medallions & UI toggle icons
    ├── world.js          # Multi-plane parallax backdrop, 2-layer spring trees & cursor breeze
    ├── village.js        # Interactive walkable Festival Promenade & Yatai Snack Cart
    ├── street.js         # 3,200px Grand Sakura Street, Koi Bridge climb, Ramen & Koi puzzles
    └── games/
        ├── catch.js      # Petal Dash (Phaser 4)
        ├── dango.js      # Dango Tower (Phaser 4)
        ├── puzzles.js    # Lantern Master & Koi Carnival (DOM + BFS)
        └── hanabi.js     # Sky Choreographer Hanabi Finale + PNG postcard export
```

---

## 7. Installation, Setup & Running Locally

**Prerequisites:** [Node.js](https://nodejs.org/) v18+ and `npm`.

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### Production Build & Preview

```bash
npm run build      # Compiles production bundle to dist/
npm run preview    # Previews the built dist/ folder locally
```

---

## 8. Deployment

The project is 100% static with no backend or environment variables required.

### Netlify (Preconfigured)
1. Push this repository to a **public GitHub repository**.
2. Go to [Netlify](https://app.netlify.com/) → **Add new site** → **Import an existing project**.
3. Select the repository; `netlify.toml` automatically sets:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site** and verify the live URL in an incognito browser window.

*(Also works out-of-the-box on **Vercel** and **Cloudflare Pages** with the same build command and output directory.)*

---

## 9. Screenshots

Add captured screenshots to `docs/` and link them here:

| Screen | Preview |
|---|---|
| Title Screen & Home World | `docs/title.png` |
| Walkable Village Promenade | `docs/village.png` |
| Grand Sakura Street & Koi Bridge | `docs/street.png` |
| Hanabi Night Fireworks Finale | `docs/hanabi.png` |

---

## 10. Credits & Acknowledgments

- **Concept, Design & Direction:** Chukkapalli Akshitha
- **Libraries & Frameworks:** [Vite](https://vite.dev/), [Phaser 4](https://phaser.io/), [GSAP](https://gsap.com/)
- **Typography:** [Google Fonts](https://fonts.google.com/) (`Cinzel`, `Shippori Mincho`, `Cormorant Garamond`, `Plus Jakarta Sans`, `Chewy`)
- **Artwork & Audio:** 100% procedurally generated in HTML5 Canvas, inline SVG, and Web Audio API (zero external image or audio assets).
- **AI Assistance:** Developed with AI coding assistance (in accordance with the Round 2 guidelines permitting AI tools).

---

## 11. License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for full details.

# ⭐ Star Catcher

A space-themed 2D arcade game that runs in the browser and installs on your phone like a native app. Catch falling stars, build combos, dodge meteors, climb the **global leaderboard** and challenge a friend in a **real-time online duel**.

![HTML5](https://img.shields.io/badge/HTML5-Canvas-orange) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow) ![Firebase](https://img.shields.io/badge/Firebase-Realtime%20DB-ffca28) ![PWA](https://img.shields.io/badge/PWA-installable-5a0fc8) ![Languages](https://img.shields.io/badge/languages-KK%20%7C%20EN%20%7C%20TR%20%7C%20JA-blue)

**▶ Play:** https://Genuis-Kazakh.github.io/star-catcher/

<img width="1292" height="726" alt="image" src="https://github.com/user-attachments/assets/bf56129c-a547-492a-99eb-d382813c0c63" />
<img width="1302" height="732" alt="image" src="https://github.com/user-attachments/assets/352ab094-af09-4c79-ba74-887d55d7b69f" />
<img width="1305" height="727" alt="image" src="https://github.com/user-attachments/assets/7488eba8-ef26-42e7-a835-90f0ba912639" />
<img width="1311" height="730" alt="image" src="https://github.com/user-attachments/assets/b92068ff-4030-42a6-90df-6f67fd666caf" />
<img width="1320" height="732" alt="image" src="https://github.com/user-attachments/assets/e4d682bd-5b43-412b-89f8-d162b7a6ab22" />
<img width="1600" height="736" alt="WhatsApp Image 2026-11-29 at 15 22 04" src="https://github.com/user-attachments/assets/a7bf821e-e086-4698-96ef-fa2966866550" />


---

## ✨ Features

**Gameplay**
- 3 maps with different mechanics: a static arena, moving platforms with a star rain, and a free-flight hover map where 5 meteor hits end the run
- Combo system: every 5 catches in a row raises the score multiplier (up to x10); a miss resets it
- Collectables: normal stars, golden stars (swaying path, +50), meteors (stun), and power-ups (magnet, x2 score, +10 seconds)
- Difficulty ramps up over time: items fall faster and spawn more often
- Game feel: particles, floating score pop-ups, screen shake, squash and stretch, soft acceleration
- Skin shop (spend collected stars), daily reward, local progress saving

**Online**
- 🌍 **Global leaderboard**: one entry per player, only the personal best is kept. A better score replaces the old one automatically, which keeps the database small
- ⚔️ **Online duel**: two players join a room by code and play at the same time. You see your opponent's live score, not their screen. Both players receive the **same item sequence**, so the match is fair
- Username system with name ownership, so nobody can overwrite your leaderboard entry

**Platform**
- 📱 Installable PWA: full screen, own icon, works offline (except online features)
- Touch controls (drag, swipe up or tap to jump) and keyboard controls
- Responsive 16:9 layout that fits any phone, including the mobile browser toolbar problem
- 4 languages: Қазақша, English, Türkçe, 日本語 (switch in Settings)

---

## 🎮 Controls

| | Move | Jump / Fly |
|---|---|---|
| Keyboard | `A` `D` or `←` `→` | `Space`, `W` or `↑` (Map 3: `W` `S` fly up and down) |
| Touch | Drag a finger | Swipe up or tap (Map 3: the character flies to your finger) |
| Pause | `P` or `Esc` or the ⏸ button | (disabled in online duels) |

---

## 🛠 Tech stack

| Area | Technology |
|---|---|
| Rendering and game loop | HTML5 Canvas 2D, `requestAnimationFrame`, delta-time update loop |
| Language | Vanilla JavaScript (ES6), no frameworks, no build step |
| UI | HTML and CSS (scales with a single `em` unit tied to the viewport) |
| Sound | Web Audio API, all sounds and music are synthesized in code (no audio files) |
| Storage | `localStorage` for progress, settings and language |
| Backend | Firebase Realtime Database and Anonymous Authentication |
| Security | Firebase Security Rules (ownership, validation, "score can only go up") |
| Offline and install | Web App Manifest and Service Worker (PWA) |
| Localization | Custom lightweight i18n (`t("key")`, `data-i18n` attributes) |
| Hosting | GitHub Pages |

---

## 🧱 Project structure

```
star-catcher/
├─ index.html              # page structure, HUD, menus, screens
├─ style.css               # styling, responsive scaling
├─ manifest.webmanifest    # PWA manifest
├─ sw.js                   # service worker (offline cache)
├─ firebase-rules.json     # database security rules
├─ icons/                  # app icons
├─ assets/                 # sprites and background
└─ js/
   ├─ config.js            # all tunable numbers, maps, skins
   ├─ i18n.js              # translations (kk, en, tr, ja)
   ├─ save.js              # save system (localStorage)
   ├─ audio.js             # synthesized sound effects and music
   ├─ firebase-config.js   # Firebase project keys
   ├─ net.js               # leaderboard and room functions
   ├─ ui.js                # menus, HUD, screens, install/fullscreen
   ├─ duel.js              # online duel flow
   └─ game.js              # game loop, physics, spawning, drawing
```

---

## 🧠 How it works

### Game loop and state machine
The game runs a fixed cycle every frame: **update (logic) → draw (render)**. Time is measured with a clamped delta time, so movement is the same on every device. The game is a small state machine: `MENU → PLAYING ⇄ PAUSED → GAME_OVER`.

### Physics
- Gravity, jump buffer (a jump pressed slightly early still works) and **one-way platforms** (the player lands from above and passes through from below)
- Moving platforms carry the player with them
- Circle vs circle and circle vs rectangle collision for catching stars and getting hit by meteors

### Data-driven maps
Maps, skins and balance values live in `config.js`. A new map is one extra object with platforms, spawn rate and rules, so adding content does not require touching the game logic.

### Online design
```
/leaderboard/{name}   → { name, score, uid, ts }
/rooms/{code}         → { host, guest, map, state, startAt, seed,
                          players/{uid}: { name, score, combo, hits, done } }
```
- **One record per player:** the leaderboard key is the username. A transaction only writes when the new score beats the old one, and the security rules enforce the same on the server
- **Name ownership:** Anonymous Auth gives every device a stable `uid`. Rules allow changes only to the owner of an entry. Renaming deletes the old entry
- **Fair duels:** the host sends a random `seed`. Both clients use a seeded RNG (mulberry32), so meteors and stars appear in the same order for both players
- **Synchronized start:** the host writes a start time based on the server clock; both clients correct for the server time offset and start together after a 3-2-1 countdown
- **Self-cleaning:** rooms are removed with `onDisconnect` and by the host after the match, so no leftover data stays in the database

### PWA
The service worker serves cached files instantly and refreshes them in the background (stale-while-revalidate), so the game opens offline and updates silently.

---

## 🚀 Run locally

Online features need `http://` or `https://`, so do not open `index.html` by double-clicking.

```bash
# Option 1: VS Code → install "Live Server" → right-click index.html → Open with Live Server
# Option 2:
python3 -m http.server 8000
# then open http://localhost:8000
```

Without Firebase keys the game still works offline. The leaderboard shows local scores and the duel button explains that online is not set up.

### Enable online features (free)
1. Create a project at the [Firebase console](https://console.firebase.google.com)
2. **Authentication → Sign-in method →** enable **Anonymous**
3. **Realtime Database → Create database**, then paste `firebase-rules.json` into **Rules** and publish
4. **Project settings → Your apps → Web**, copy the config into `js/firebase-config.js` (keep the variable name `FIREBASE_CONFIG`)
5. **Authentication → Settings → Authorized domains:** add `YOUR_USERNAME.github.io` (and `127.0.0.1` for Live Server)

### Deploy
Push to GitHub and enable **Settings → Pages → Branch: main**.

---

## 🧩 Challenges and how I solved them

| Problem | Solution |
|---|---|
| The game bottom was cut off on phones | `100vh` on mobile includes the browser toolbar. The layout now measures the real visible area with `visualViewport` and fits the 16:9 stage into it |
| A blank screen after a copy-paste mistake | Added an error banner that shows missing files and JavaScript errors on screen, so bugs are easy to find |
| Fair online matches | Seeded random number generator shared through the room, plus a server-synchronized start time |
| Leaderboard growing forever | One key per player, and writes allowed only when the score increases; rename removes the old entry |
| Someone overwriting another player's name | Anonymous Auth `uid` stored in the entry, checked by security rules |
| Playing in a browser is not full screen | PWA install, plus a fullscreen button and landscape lock where supported |
| Typing a name triggered jump/movement | Game key handlers ignore events coming from input fields |

---

## 📚 What I learned

- How a real-time game loop works: delta time, state machines, collision, input handling for keyboard and touch
- Building a complete product from idea to deployment: design document → prototype → game feel → UI → online → app install
- Designing a small backend: data model, transactions, security rules, cleanup of temporary data
- Making a web game feel like a native app: PWA, offline cache, responsive scaling, fullscreen
- Localization from the start: separating text from code so a new language is only one translation block
- Working with an AI coding assistant: writing clear requirements, reporting bugs with screenshots and console errors, and reviewing and testing every change

---

## ⚠️ Known limitations

- Scores are sent from the browser, so a determined user could fake a score. The rules cap and validate values, which is enough for a friendly game but not for a competitive one
- A username is tied to the device (no password). Clearing browser data means a new identity
- Online duels need an internet connection; the rest of the game works offline

## 🗺 Roadmap
- Boss encounters and more maps
- Real recorded sound effects and music
- Daily quests and achievements
- Optional login (so the username survives device changes)
- Google Play package (via PWABuilder / Trusted Web Activity)

---

## 🙏 Credits and license

- Game design, direction and content: **Abzal Zeinabidin**
- Code written with AI assistance (Claude by Anthropic) under my direction, testing and review
- Art assets (background, characters, platforms, items): **add your source and license here**. Please make sure you have the right to use and publish them
- Code license: MIT (add a `LICENSE` file)

---

## 🇰🇿 Қазақша қысқаша

**Star Catcher: ғарыштағы 2D аркада ойыны.** Жұлдыздарды ұста, комбо жина, метеориттерден қаш. Әлемдік рейтингте орын ал немесе досыңмен нақты уақытта онлайн сайыс ойна.

- 3 карта, комбо жүйесі, бонустар, киім дүкені, күнделікті сыйлық
- Әлемдік рейтинг: әр ойыншыға бір жазба, тек ең жақсы нәтиже сақталады (ескісі өздігінен өшеді)
- Онлайн сайыс: код арқылы қосылып, екеуі бір мезгілде ойнайды, қарсыластың ұпайы көрініп тұрады
- Телефонға қолданба ретінде орнатылады (толық экран, интернетсіз де ашылады)
- 4 тіл: қазақша, ағылшынша, түрікше, жапонша

**Қолданылған технологиялар:** HTML5 Canvas, JavaScript, CSS, Web Audio API, Firebase (Realtime Database + Anonymous Auth), PWA (Service Worker), GitHub Pages.

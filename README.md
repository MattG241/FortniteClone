# THE GLOAM

*A Roleplaying Game of Small Towns & the Things That Hunger Beneath Them.*

THE GLOAM is a **complete, free tabletop RPG** about kids on bikes in a small
1980s town, facing the supernatural with nothing but their wits, their gear, and
each other. It's an original work inspired by the whole genre of small-town
analog horror — and it uses **no** names, characters, or trademarks from any
existing franchise.

This repository contains the full game **and** a deployable website that
presents it:

- 📖 **Player's Rulebook** — the Flashlight System, character creation, and eight playbooks.
- 🗺️ **Setting** — Marrow Creek, Oregon (Oct. 1986) and the Underneath.
- 🐾 **Bestiary** — the creatures of the Underneath, with stat blocks and weaknesses.
- 🎲 **GM's Guide** — moves, mysteries, clocks, difficulty, and safety tools.
- 🔦 **STATIC** — a complete, ready-to-run adventure (with maps, NPCs & handouts).
- 🧒 **Pre-Gens** — a ready-made crew of five kids.
- 🛠️ **Live tools** — a working dice roller and a printable character sheet.

## The Flashlight System in 30 seconds

- Four Attributes: **Brains, Brawn, Charm, Guts** (rated 1–4).
- When something is risky, roll a pool of d6 = Attribute (+ bonuses). Each **5 or 6** is a Success.
- Read the result on one ladder: **0 = Trouble · 1 = Yes, but… · 2 = Clean Hit · 3+ = Yes, and…**
- **Bonds** (friendship) and **Pluck** (luck/courage) let you turn the tide. **Dread** is the horror you carry.

## Repository layout

```
docs/                     The website (static; GitHub Pages-ready)
  index.html              Landing page
  rules.html              Player's Rulebook
  setting.html            Setting
  bestiary.html           Bestiary
  gm.html                 GM's Guide
  adventure.html          STATIC (spoiler-gated, GM-facing)
  pregens.html            Pre-generated crew (player-safe)
  tools.html              Dice roller + character sheet
  about.html              About / how to play / license
  assets/                 style.css, md.js, app.js, dice.js, sheet.js
  content/                All game text as Markdown (the source of truth)
    rulebook.md  setting.md  bestiary.md
    gm-guide.md  adventure-static.md  pregens.md
GAME-CANON.md             Internal design bible (rules + naming canon)
.github/workflows/pages.yml   Auto-deploys docs/ to GitHub Pages
```

The website renders the Markdown in `docs/content/` at runtime with a small,
dependency-free renderer (`docs/assets/md.js`) — there is **no build step** and
**no external/paid services**. The Markdown files are also perfectly readable on
their own (e.g., right here on GitHub).

## Read the game

You can read everything directly:
[rulebook](docs/content/rulebook.md) ·
[setting](docs/content/setting.md) ·
[bestiary](docs/content/bestiary.md) ·
[GM guide](docs/content/gm-guide.md) ·
[adventure (spoilers!)](docs/content/adventure-static.md) ·
[pre-gens](docs/content/pregens.md).

## Run the site locally

The pages fetch Markdown, which browsers block over `file://`, so use any tiny
static server:

```bash
cd docs
python3 -m http.server 8000
# open http://localhost:8000
```

## Put it live (free)

The site is just static files in `docs/`. To host it on **GitHub Pages**:

1. Push to GitHub.
2. **Settings → Pages →** set the source to the **`main`** branch / **`/docs`** folder,
   *or* simply rely on the included Actions workflow (`.github/workflows/pages.yml`),
   which deploys `docs/` automatically on every push to `main`.
3. The site goes live at `https://<user>.github.io/<repo>/`.

## License

- **Game text, setting, and rules:** [CC BY 4.0](LICENSE-CONTENT) — play it, remix it, share it.
- **Website source code:** [MIT](LICENSE-CODE).

THE GLOAM is original and is not affiliated with, endorsed by, or derived from
any film, television series, novel, or game franchise.

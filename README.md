# PlayApp Technologies — Official Gaming Website

A fast, responsive, zero-build **GitHub Pages** showcase website for **PlayApp Technologies** (`PlayApp Technology` on Google Play), featuring all **11 live Android games** with local high-resolution icons, portrait screenshot previews, direct Google Play redirection, an interactive Tic Tac Toe mini-demo, About Us, Contact Us, and Privacy Policy links.

- **Live Website:** https://playapptechnologies-alt.github.io/
- **Repository:** https://github.com/playapptechnologies-alt/playapptechnologies-alt.github.io
- **Google Play Developer Page:** https://play.google.com/store/apps/dev?id=6113541436689171515
- **Support Email:** `playapp.technologies@gmail.com`
- **Privacy Policy:** https://sites.google.com/view/playapptechnologies/home

## Features

- **11-Game Catalog with Live Filters & Search** — Filter by `All Games`, `Board`, `Puzzle`, `Casual`, or `Word`; search by keyword; sort by popularity, update date, or A–Z.
- **Interactive Featured Spotlight** — Switch between flagship games (*Arrow Escape: Tap Away*, *DiceNest: Classic Ludo Game*, *Ludo Offline Game: 2–4 Players*, and *Tic Tac Toe: 2 Player & XO*).
- **Game Preview Modal & Zoom Lightbox** — Browse portrait mobile screenshots with thumbnails, keyboard arrows (`←` / `→` / `Esc`), trailer links, key specs, What's New notes, copyable Play Store links, and direct install buttons.
- **Playable Browser Demo** — Includes a built-in Tic Tac Toe mini-game (`vs Smart AI` or `2 Player Local`).
- **About Us & Contact Us** — Studio story, verified milestones, values, one-click email copy, and a static-friendly `mailto:` contact form.
- **100% Self-Contained Assets** — All game icons, official studio logo, banner, and 57 screenshots are saved locally inside `assets/` so links never break on GitHub Pages.

## Project Structure

```text
PlayAppWebsite/
├── index.html          # Home page (hero, banner, featured spotlight & quick links)
├── games.html          # All 11 games catalog (filters, search, sort)
├── game.html           # Dedicated game details page (?id=<slug>)
├── play-demo.html      # Interactive Tic Tac Toe browser demo
├── about.html          # About Us page
├── contact.html        # Contact Us page & support form
├── privacy.html        # Full Privacy Policy page
├── app-ads.txt         # Authorized digital sellers file for AdMob
├── robots.txt          # Search engine crawling rules
├── sitemap.xml         # Sitemap for Google Search Console
├── css/
│   └── styles.css      # Cosmic arcade responsive design system
├── js/
│   ├── games-data.js   # Structured catalog of all 11 Play Store games
│   └── app.js          # Page-aware logic for spotlight, catalog, game details, demo & contact
├── assets/
│   ├── brand/          # Official PlayApp logo & banner
│   ├── icons/          # All 11 app icons (.webp)
│   └── screenshots/    # 57 portrait gameplay screenshots (.webp)
├── .nojekyll           # Disables Jekyll on GitHub Pages
└── .gitignore
```

## Updating & Redeploying

GitHub Pages automatically redeploys whenever changes are pushed to `main`:

```bash
git add .
git commit -m "Update game catalog"
git push
```

## Updating Games Later

To add a new game or update download counts/versions/What's New notes, simply edit [`js/games-data.js`](js/games-data.js) and place the game's icon and screenshots in `assets/icons/` and `assets/screenshots/<game-id>/`.

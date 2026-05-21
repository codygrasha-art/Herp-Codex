# Herp Codex 🐍

A South Texas & Upper Gulf Coast herp field codex — installable as an app on your iPhone via the magic of PWA (Progressive Web App).

## What's in here

```
herp-codex/
├── index.html          ← entry point
├── styles.css          ← all the styling
├── data.js             ← all 107 species + regions + tabs (edit this to add critters)
├── app.js              ← app logic (search, filters, sightings log, etc.)
├── sw.js               ← service worker (makes it work offline)
├── manifest.json       ← PWA manifest (tells iOS it's an app)
└── icons/              ← app icons
    ├── icon-192.png
    ├── icon-512.png
    └── apple-touch-icon.png
```

## Step 1: Get this onto GitHub

1. Go to [github.com](https://github.com) and click the **+** in the top right → **New repository**
2. Name it `herp-codex` (or whatever you want — but the name becomes part of your URL)
3. Make it **Public** (required for free GitHub Pages)
4. **Don't** check "Add a README" since this folder already has files
5. Click **Create repository**

GitHub will show you a setup page. You've got two ways to upload — pick whichever is easier for you:

### Option A: Drag-and-drop (easiest)

1. On the new repo page, click **"uploading an existing file"** in the quick setup section
2. Drag every file from this `herp-codex` folder into the upload area, including the `icons` folder
3. Scroll down, hit **Commit changes**

### Option B: Git command line (if you've used Git before)

```bash
cd herp-codex
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/herp-codex.git
git push -u origin main
```

## Step 2: Enable GitHub Pages

1. In your new repo, click **Settings** (top right of the repo page)
2. In the left sidebar, click **Pages**
3. Under **Source**, choose **Deploy from a branch**
4. Branch: **main**, Folder: **/ (root)**, then **Save**
5. Wait 1–2 minutes. Refresh the page. You'll see:
   > Your site is live at `https://YOUR-USERNAME.github.io/herp-codex/`

That's your app URL. Bookmark it.

## Step 3: Install on your iPhone

1. Open **Safari** (must be Safari, not Chrome — iOS only installs PWAs via Safari)
2. Go to `https://YOUR-USERNAME.github.io/herp-codex/`
3. Tap the **Share** button (the square with the arrow pointing up)
4. Scroll down, tap **"Add to Home Screen"**
5. Tap **Add** in the top right

Done. You now have a "Herp Codex" app icon on your home screen. Tap it and it opens fullscreen, no Safari bars, no browser chrome. After the first load it caches everything and works offline (except Wikipedia images, which need internet to load the first time).

## Sharing with friends

Just send them the URL. They open it in Safari, hit Share → Add to Home Screen, and they've got it too. No App Store, no $99, no expiration.

## Editing or adding species

All species data is in **`data.js`**. Each one looks like this:

```js
{
  id: "unique-id-here",
  common: "Common Name",
  sci: "Scientificus namius",
  cat: "snakes",                    // snakes, lizards, turtles, amphibians, salamanders, croc
  regions: ["k", "l"],               // k = Kingsville, l = League City (or both)
  venom: false,
  prot: false,                       // protected status
  rarity: "Common",                  // or { k: "Common", l: "Uncommon" } for region-specific
  size: "3–5 ft",
  habitat: "Where it lives",
  season: "When to look",
  desc: "Description / ID tips",
  wiki: "Wikipedia_URL_slug"         // last part of en.wikipedia.org/wiki/THIS
}
```

To add a critter:
1. Edit `data.js` in any text editor (VS Code is free and good)
2. Copy an existing species entry, change the values
3. Save the file
4. Commit and push to GitHub (or upload the new `data.js` via the GitHub web UI)
5. Wait ~1 minute, then refresh the app on your phone

## Updating the app on your phone

When you push changes to GitHub, the site updates automatically. To get the new version on your phone:

1. Close the app completely (swipe up from the home indicator and swipe the app away)
2. Reopen it. The service worker will check for updates.

If you change `index.html`, `app.js`, etc., **bump `CACHE_VERSION` in `sw.js`** (e.g., `'herp-codex-v1'` → `'herp-codex-v2'`) so phones know to grab the new files instead of serving the cached old ones.

## Troubleshooting

**"Add to Home Screen" missing in Safari**
→ Make sure you're in Safari (not Chrome / Firefox / etc.). iOS only installs PWAs from Safari.

**App doesn't update with my changes**
→ Bump `CACHE_VERSION` in `sw.js`, push, then close and reopen the app on your phone.

**Images aren't loading**
→ Wikipedia images need internet on first load. Once cached, they work offline. Open each tab once with WiFi to pre-load.

**GitHub Pages says "site is not live"**
→ Wait 2 more minutes. First deploy can be slow. Then hard-refresh (Cmd+Shift+R).

---

Enjoy. Send pics of the lifers. 🐍

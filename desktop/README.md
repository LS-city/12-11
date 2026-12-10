# 12/11 desktop app

This folder wraps the web game in Electron so it runs as a normal PC game (and can ship on Steam).

## Try it on your computer

1. Install Node.js 22 or newer.
2. In this folder run `npm install`, then `npm start`.

## Build it

- Windows: `npm run build:win` (on Windows, use `npm run build:win:ci` to also set the .exe icon)
- Linux / Steam Deck: `npm run build:linux`
- Mac: `npm run build:mac` (must be run on a Mac)

Builds land in `desktop/dist/`. Every build copies the latest game files from the repo first, so you never edit anything in here to change the game.

You can also build on GitHub: open the **Actions** tab, pick **Desktop builds**, press **Run workflow**, then download the zips from the finished run.

## Controls

- F11 or Alt+Enter: fullscreen
- `--fullscreen` launch option (or running on a Steam Deck) starts in fullscreen
- Saves are kept in the player's app data folder automatically.

## Steam notes

When you upload to Steam, point the launch option at `12-11 Journey to the West.exe` (Windows) or `12-11 Journey to the West` (Linux).

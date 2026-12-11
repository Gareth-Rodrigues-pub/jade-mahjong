# Jade Mahjong Solitaire

A free Mahjong Solitaire (tile-matching) game. No ads, no purchases, no tracking, no network access — the whole
game is the `www` folder.

## Play on your PC

Either double-click `www\index.html`, or run a local server and open http://localhost:5190 :

```powershell
node serve.js
```

Press F11 in the browser for full screen. Keyboard: `H` hint, `S` shuffle, `U` undo, `Esc` pause.

## What is in the game

- 144-tile traditional set drawn as vector art (sharp at any resolution).
- 11 layouts from 32 tiles up to the classic 144-tile Turtle; 66 levels per difficulty, unlocked in order, 1-3 stars each.
- Every deal is generated so that it can be solved.
- Difficulty:
  - **Easy** – four of each tile, playable tiles lit up, unlimited hints / shuffles / undo.
  - **Normal** – standard mix, 5 hints and 3 shuffles per level, unlimited undo.
  - **Hard** – fewest duplicates, 2 hints, 1 shuffle, 5 undos per level.
- Hints, shuffles and undos simply refill at the start of every level. There is nothing to buy or watch.
- Progress and the game in progress are saved automatically on the device.

## Build the Android APK

**On this PC it is already set up:** double-click `build-apk.bat` to rebuild `JadeMahjong.apk` after changing
anything in `www`. It uses the JDK and Android SDK in `C:\JadeMahjong-tools`. The steps below are for a fresh PC.

One-time installs: [Node.js](https://nodejs.org) (already present) and [Android Studio](https://developer.android.com/studio)
(it brings the Android SDK and Java with it).

```powershell
cd C:\JadeMahjong
npm install
npx cap add android
```

Lock the app to landscape — in `android\app\src\main\AndroidManifest.xml`, on the `<activity ...>` tag add
`android:screenOrientation="sensorLandscape"`.

The manifest keeps Android's standard `INTERNET` permission because the app's built-in web view loads the game
through a local address. The game itself never contacts any server.

Then build:

```powershell
npx cap sync android
npx cap open android
```

In Android Studio choose **Build > Build App Bundle(s) / APK(s) > Build APK(s)**. The file appears at
`android\app\build\outputs\apk\debug\app-debug.apk` — copy it to the phone and tap it to install
(allow "install unknown apps" when asked).

After changing anything in `www`, run `npx cap sync android` again and rebuild.

## Project layout

| Path | Purpose |
| --- | --- |
| `www/index.html`, `www/css/style.css` | Screens and styling |
| `www/js/tiles.js` | Tile artwork (SVG) |
| `www/js/engine.js` | Layouts, dealing, rules, levels, difficulty |
| `www/js/app.js` | Input, HUD, dialogs, sound, saving |
| `tests/engine.test.js` | Layout and deal checks (`npm test`) |
| `serve.js` | Tiny local web server for PC testing |

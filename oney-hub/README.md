# Oney Hub

A touch-first smart home kiosk for a 1920x1200 landscape display (Raspberry Pi 5 +
10-inch touchscreen), built with Electron, React, Vite, TypeScript and Tailwind CSS.
It runs in a scaled desktop preview window first, so you can develop on any computer.

## Run it

```sh
cd oney-hub
npm install
npm run dev          # Electron, 1280x800 preview window, hot reload
npm run dev:kiosk    # same, but starts in kiosk fullscreen
npm run dev:web      # renderer only, in a browser tab (iframe fallback, no webview)
```

Production build:

```sh
npm run build        # typecheck + renderer to dist/ + main process to dist-electron/
npm start            # run the built app (add `-- --kiosk`, or use `npm run start:kiosk`)
```

## Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Open / close the bot drawer (when not typing) |
| `Ctrl/Cmd + Space` | Same, even while an embedded app has keyboard focus |
| `Esc` | Close the drawer, then settings, then go Home |
| `Ctrl/Cmd + H` | Home |
| `F11` or `Ctrl/Cmd + Shift + F` | Toggle kiosk fullscreen and the 1280x800 preview window |
| `Ctrl/Cmd + Q` | Quit |
| `Ctrl/Cmd + Shift + I` | DevTools (dev only) |

## What is in the prototype

- **Home**: date, status pill, mic mute, settings, large clock, time-of-day greeting,
  daily verse (from `src/data/verses.json`, KJV), bot chips, the glowing "Ask Grok Bot"
  bar and the dock.
- **Embedded apps** (YouTube, Spotify, Apple Music, Plex): each opens in an Electron `<webview>` with
  a slim dock that keeps Back, Reload, Close, Home, the app switcher and the bot bar on
  screen. Opened apps stay loaded in the background; video apps pause when you leave,
  Spotify and Apple Music keep playing. URLs are editable in Settings.
- **Bot drawer**: opens from the bar, `Space`, or the "Simulate wake word" button. It
  pauses and mutes any playing media, shows the active bot, a live waveform, the
  transcript, a text input and the reply, then closes on tap / `Esc` / a timer and
  resumes the media.
- **Demo Mode** (on by default): simulated replies per bot, so the whole flow works
  with no backend.
- **Dashboard**: placeholder Shopify orders and Bambu P1S widgets (sample data).
- **Idle dimmer**: fades to a faint drifting clock after inactivity on Home / Dashboard;
  tap to wake. The moon button dims immediately.

Status colours are driven by one CSS variable (`--status`): cyan = ready, pulsing
bright cyan = listening, amber = thinking, red = mic muted.

## Layout of the code

```
electron/
  main.ts            window, kiosk toggle, global shortcuts, webview hardening, webhook proxy
  preload.ts         the small bridge exposed to the renderer as window.oney
scripts/dev.mjs      starts Vite + Electron together
src/
  config/            bots.ts, apps.ts (dock items, default URLs, design size)
  data/verses.json   daily verses
  state/             store.tsx (app state), settings.ts (persisted settings)
  services/
    botClient.ts     BotClient interface, DemoBotClient, WebhookBotClient
    demoReplies.ts   simulated per-bot replies
    speech.ts        SpeechToText / TextToSpeech interfaces + simulated/browser versions
    media.ts         pause / resume / mute for embedded apps
    dashboard.ts     sample Shopify + printer data (swap for real sources)
    platform.ts      wrapper around the Electron bridge with browser fallbacks
  hooks/             clock, idle timer, stage scaling, keyboard shortcuts
  components/        TopBar, Dock, GrokBar, BotChips, Clock, VerseCard, Waveform, ...
  screens/           HomeScreen, DashboardScreen, AppHost, GrokOverlay, SettingsPanel, IdleDimmer
```

The UI is drawn on a fixed 1920x1200 stage and scaled uniformly to the window
(`components/Stage.tsx`), so the preview window shows exactly what the panel will,
and a panel with a different resolution still gets a correctly proportioned UI.

## Connecting the real Grok Bot

1. Settings → Grok Bot → turn **Demo Mode** off.
2. Enter the webhook URL and Bearer token.

`src/services/botClient.ts` then sends:

```
POST <webhook URL>
Authorization: Bearer <token>
Content-Type: application/json

{ "bot": "jarvis", "botName": "Jarvis", "message": "...", "user": "Adam",
  "history": [{ "role": "user", "content": "..." }],
  "source": "oney-hub", "timestamp": "..." }
```

The reply can be plain text or JSON with the text in `reply`, `text`, `message`,
`output`, `response`, `answer`, `content`, or `choices[0].message.content`. Adjust
`buildPayload` / `extractReply` if your endpoint differs. In Electron the request is
made from the main process, so CORS does not apply.

The token is stored in plain text in the app's local storage. That is fine for a
prototype on your own device; move it to the OS keychain (`safeStorage`) before
sharing the device or the build.

## Speech (later)

`src/services/speech.ts` defines `SpeechToText` and `TextToSpeech`. Today they are a
simulated recogniser (types out a phrase) and the system voice. To go live, add
implementations that call local services (faster-whisper for STT, Piper for TTS) and
return them from `createSpeech()`. For a real wake word, call
`openAssistant('wake')` from the store when your engine fires.

## Raspberry Pi notes

- Install Node 20+ on Raspberry Pi OS (64-bit), copy the project, then
  `npm ci && npm run build && npm run start:kiosk`. The `electron` package downloads
  the ARM64 binary automatically. Nothing in the app is architecture specific.
- Autostart: launch `npm run start:kiosk` from a systemd user service or the
  compositor's autostart file. On Wayland (labwc) add
  `--ozone-platform-hint=auto` to the Electron arguments.
- Text entry on the touchscreen relies on the system on-screen keyboard
  (for example `squeekboard` or `wvkbd`); the app does not ship its own.
- **DRM (Apple Music, Spotify, protected video)**: the project uses the
  [castLabs Electron build](https://github.com/castlabs/electron-releases), a drop-in
  replacement for Electron that adds Widevine. It downloads the Widevine module from
  Google on first launch, so the first run needs internet. Settings → About →
  "Protected playback" shows whether it is ready; reload an app that was opened before
  it finished. castLabs ships a Linux ARM64 build, but whether Google serves a Widevine
  module for the Pi has to be confirmed on the device. If it says "Could not install"
  there, the fallbacks are AirPlay to the Pi (`shairport-sync`) or opening those apps
  in system Chromium with the `libwidevinecdm0` package.
- On Windows and macOS the castLabs build is signed for development only. If a service
  refuses to play there, sign the app with castLabs' free EVS service (see their wiki).
  Linux has no such signing step.
- The pointer is hidden in kiosk mode.

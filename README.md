# 502 — Burgundy Royale

Malik Usman — i233020  
Abdul Basit — i233018

A mobile-first 502 card game built with Expo, React Native, and JavaScript. Play offline against up to five bots with a traditional Burgundy Royale visual theme.

## Screenshots

<p>
  <img src="Screenshots/01-home.png" width="180" alt="Home" />
  <img src="Screenshots/07-gameplay.png" width="180" alt="Gameplay" />
  <img src="Screenshots/08-choose-demand.png" width="180" alt="Choose a demand" />
  <img src="Screenshots/10-round-complete.png" width="180" alt="Round complete" />
</p>

All screenshots are in [`Screenshots/`](Screenshots/).

## Gameplay video

The compressed gameplay recording is in [`Screenrecording/gameplay-compressed.mp4`](Screenrecording/gameplay-compressed.mp4), and also on [Google Drive](https://drive.google.com/file/d/16cnQZukejOqRlWw8e4HFQLPdgrLkVg8L/view?usp=sharing).

## Getting started

Requirements: Node.js and npm.

```sh
npm install
npx expo start
```

Use the Expo terminal menu to open the app on a device, emulator, or web browser. You can also run `npm run android`, `npm run ios`, or `npm run web`.

## How to play

Choose **Play vs Bot**, set the number and difficulty of the opponents, and deal. Play a card matching the discard pile by suit or rank. Special cards create demands, draw penalties, skips, or end the round. Keep your total score below 502; the last player remaining wins.

The **How to Play** screen has a compact rules summary. **Highscores** lists finished games recorded during the current app session. Student names and registration numbers on the Credits screen are placeholders to fill in before submission.

## Development

```sh
npx expo lint
npm test
npx expo export --platform web
```

The core game rules live in `shared/engine/`, the bot is in `bots/`, and Expo Router screens are in `src/app/`.

## Design system

Colors are centralized in `src/theme/colors.js` and follow `design.md`. The background is Burgundy (`#240B18`), table surfaces use Wine (`#351020`), panels use Rich Wine and Dark Plum, and Antique Gold is reserved for emphasis and frames. Supporting gradients use only colors from the palette. The frame, divider, overlay, and disabled-state values are the component-specific values documented in `design.md`.

The app loads Black Chancery and Lato from bundled assets before showing the router. Black Chancery is used for titles, section headings, prominent player names, and button labels; Lato Regular is used for instructions, descriptions, supporting labels, and statistics. Lato Bold and Lato Black are available for emphasis and score values.

### Firebase leaderboard

Copy `.env.example` to `.env` and set the Firebase Web app configuration values. Firebase Authentication anonymous sign-in and Cloud Firestore are used by the leaderboard. Match-end scores are written to the `scores` collection with `uid`, `username`, `score`, and a server-generated `endTime`. Firestore rules are kept in `firestore.rules` and target project `game-f0a63` through `.firebaserc`.

## Project structure

| Path                         | Purpose                                                                |
| ---------------------------- | ---------------------------------------------------------------------- |
| `src/app/`                   | Home, setup, game, highscores, rules, credits, and router layout       |
| `src/components/royal/`      | Shared royal buttons, panels, headers, backgrounds, and floating cards |
| `src/components/game/`       | Shuffle-and-deal visual overlay                                        |
| `src/content/`               | Rules copy and fill-in credit placeholders                             |
| `src/game/`                  | UI-only deal animation state and local game history                    |
| `src/theme/`                 | Palette, gradients, font scale, spacing, and card image map            |
| `shared/engine/`             | Pure JavaScript card rules and game state machine                      |
| `bots/`                      | Local bot decisions using shared legal move rules                      |
| `assets/cards/`              | Provided card faces and card backs                                     |
| `assets/font/blackchancery/` | Provided Black Chancery TrueType font                                  |

## Project status

Local single-player gameplay, bot opponents, round scoring, replay, and a history screen are implemented. History is currently held in memory for the running app session. Rule behavior is covered by automated engine tests in `tests/` (run with `npm test`). Live multiplayer is not yet included.

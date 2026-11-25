# 502 — Midnight Casino

A mobile-first 502 card game built with Expo, React Native, and TypeScript. Play offline against up to five bots, with a dark casino-inspired interface and the included card artwork.

## Getting started

Requirements: Node.js and npm.

```sh
npm install
npx expo start
```

Use the Expo terminal menu to open the app on a device, emulator, or web browser. You can also run `npm run android`, `npm run ios`, or `npm run web`.

## How to play

Choose **Play vs Bot**, set the number and difficulty of the opponents, and deal. Play a card matching the discard pile by suit or rank. Special cards create demands, draw penalties, skips, or end the round. Keep your total score below 502; the last player remaining wins.

## Development

```sh
npx expo lint
npx tsc --noEmit
```

The core game rules live in `shared/engine/`, the bot is in `bots/`, and Expo Router screens are in `src/app/`.

## Project status

Local single-player gameplay, bot opponents, round scoring, replay, and a history screen are implemented. History is currently held in memory for the running app session. Firebase persistence, live multiplayer, and automated engine tests are not yet included.

# 502 App: UI/UX Redesign Instructions

Instructions for the coding agent. Redesign the entire visual layer of the existing 502 app with a **royal theme**. This is a **presentation-only change**.

## 0. Ground rules

1. **Do NOT change core game logic.** The engine, rules, scoring, bot, elimination and round-order modules are read-only. Check the README file table to identify them. If a UI need seems to require an engine change, stop and report it instead of changing it.
2. Do not add features that are out of scope. No voice, no chat, no Firebase, no server, no multiplayer in this pass.
3. Use `design.md` (project root) as the **only source of truth** for the color palette. Do not invent unrelated colors. If `design.md` cannot be found, stop and ask.
4. Use the font file `assets/fonts/blackchancery/BLKCHCRY.ttf` for the whole app.
5. Card images from `assets/cards` stay as they are (existing `cardImages` mapping).
6. The app must still run with no errors. Run `npx expo lint` and `npx expo export --platform web` before finishing.
7. All code must follow the formatting rules in section 10. **This applies to existing code too.**

---

## 1. Design tokens (theme)

Read `design.md` fully, then create or update `src/theme/` so that no screen or component contains a hard-coded color or font name.

```
src/theme/
  colors.js        <- every color, named by role
  fonts.js         <- font family names and size scale
  spacing.js       <- spacing, radii, border widths
  gradients.js     <- named gradient definitions (arrays of colors)
  index.js
```

### 1.1 Color roles

Map the palette from `design.md` onto these roles. If the document names colors differently, map by intent. If a role has no direct match, derive it from the closest palette colors (lighter or darker shade of an existing one) and note the derivation in the README.

| Role | Used for |
|---|---|
| `background` / `backgroundDeep` | Screen background gradient (edges to centre) |
| `surface` / `surfaceRaised` | Panels, modals, seat plates |
| `primary` / `primaryLight` / `primaryDark` | Gold-style metallic accents, borders, titles |
| `secondary` | Secondary gradients and highlights |
| `text` / `textMuted` / `textOnPrimary` | Text on dark, secondary text, text on gold/gradient buttons |
| `success` | Playable highlight, positive states |
| `danger` | Penalties, eliminated, destructive buttons |
| `overlay` | Modal scrim |

Expose gradients as named arrays, for example:

```ts
export const gradients = {
  buttonPrimary: [colors.primaryLight, colors.primary, colors.primaryDark],
  buttonSecondary: [colors.secondary, colors.surfaceRaised],
  buttonDanger: [colors.danger, colors.dangerDark],
  frame: [colors.primaryLight, colors.primaryDark, colors.primaryLight],
  background: [colors.backgroundDeep, colors.background],
} as const;
```

### 1.2 Font

- Load `BLKCHCRY.ttf` with `expo-font` (`useFonts`) in the root layout. Keep the splash screen visible until the font is loaded (`expo-splash-screen`).
- Register it under a single family name, for example `BlackChancery`, exported from `fonts.js`.
- Use it for **all** text: titles, buttons, scores, labels and banners.
- This is a blackletter font and it is hard to read when small. Enforce a type scale with a **minimum of 16 pt** for any text, and make numbers (scores, card counts) at least 18 pt. Do not use bold weights, because the font has none and fake bold looks bad.
- If `design.md` names a secondary font, use it only for dense, small body text.

---

## 2. Required packages

Install with `npx expo install` so versions match the Expo SDK. The animation libraries must be visible in `package.json` because the instructor checks it.

- `react-native-reanimated`
- `react-native-gesture-handler` (if not already present)
- `expo-linear-gradient`
- `react-native-svg`
- `expo-font`
- `expo-splash-screen`
- `@react-native-masked-view/masked-view` (optional, for gradient title text)

Make sure the Reanimated Babel plugin is configured (`react-native-reanimated/plugin` last in the plugin list if the SDK requires it).

---

## 3. Shared royal components

Create these in `src/components/royal/`. Every screen must use them. No plain `Button`, `TouchableOpacity` text button or default styled modal may remain anywhere.

### 3.1 `RoyalButton`

Every button in the app uses this component. No exceptions: menu buttons, setup buttons, modal buttons, restart/quit confirmations, game-over buttons, back buttons, the suit and rank choosers in the Jack demand sheet (small variant).

**Look:**

- **Fill:** a `LinearGradient` (never a solid color). Use the gradients from `gradients.js`. Diagonal or vertical direction.
- **Royal boundary:** a layered ornate frame, not a normal border.
  - Outer metallic frame: a gradient border (`gradients.frame`), about 3 to 4 px thick.
  - A thin dark gap line, then an inner thin line in the `primaryLight` color (a double-border, "engraved" look).
  - Decorative **corner ornaments** at all four corners (small diamond or fleur shapes drawn with `react-native-svg`). Optionally cut or notch the corners instead of a plain rounded rectangle.
  - Small centred diamond ornaments on the left and right ends of the button.
- **Label:** `BlackChancery`, `textOnPrimary` color, a subtle text shadow for an embossed feel.
- **Size:** width 78% of the screen width (min 220, max 360), height at least 56, so it is easy to tap. Buttons in a stack are all the same width.

**Behaviour:**

- Press: scale to 0.97 with a Reanimated spring and a lightened gradient. Release: spring back.
- `disabled`: reduced opacity, desaturated gradient, no press animation.
- Variants: `primary` (default), `secondary`, `danger`, and `small` (for chooser buttons and inline actions).

**Props (suggested):**

```ts
interface RoyalButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'regular' | 'small';
  disabled?: boolean;
}
```

### 3.2 `RoyalPanel`

A container for modals, setup cards, list rows and info boxes. Gradient surface fill (`surface` to `surfaceRaised`), the same ornate double frame and corner ornaments as the buttons (slightly thinner), a soft inner shadow. Used by the round summary, game over, restart confirmation, Jack demand sheet, history rows, how-to-play sections and credits.

### 3.3 `RoyalHeader`

A screen title plus an ornamental divider (a gold line with a centred diamond or crown shape drawn in SVG). The title uses `BlackChancery` at a large size in `primary` with a soft glow.

### 3.4 `ScreenBackground`

A shared wrapper used by every screen:

- Full-screen `LinearGradient` using `gradients.background`.
- A radial-style vignette effect (an extra translucent gradient overlay darker at the edges).
- Handles `SafeAreaView` insets.
- A prop `floatingCards` (boolean) turns the floating card layer on (home screen only, see section 4). The other screens use the plain gradient so the game stays readable.

### 3.5 Layout rule for all screens

Content is **horizontally centred**. Buttons are stacked vertically, centred, with equal spacing (use a spacing token, about 16 to 20 px). Screens with long content (Highscores, How to Play) scroll, and their action buttons stay centred beneath the content or pinned at the bottom.

---

## 4. Home screen (main menu)

**Remove all unnecessary text.** The screen contains only the title and the four buttons. No subtitle, no tagline, no version, no hints.

### 4.1 Layout

- **Title:** "502" at the top, **very large** (about 25 to 30% of the screen height region, for example 120 to 160 pt), in `BlackChancery`.
  - Preferred: gradient-filled text (`MaskedView` + `LinearGradient` using the `primary` family) with a soft gold glow shadow.
  - Fallback if MaskedView is not used: solid `primary` text with a strong glow (`textShadow`).
- **Buttons**, centred in the lower-middle of the screen in this exact order (Credits is last):
  1. **Start Game** (primary variant)
  2. **How to Play**
  3. **Highscores**
  4. **Credits**
- All four buttons use `RoyalButton`, same width, equal spacing.

### 4.2 Navigation

| Button | Goes to |
|---|---|
| Start Game | The existing bot setup screen (bot count 1 to 5, difficulty), then the game |
| How to Play | New `how-to-play` screen (section 7.1) |
| Highscores | The existing history screen, restyled and renamed "Highscores" in the UI (section 7.2) |
| Credits | New `credits` screen (section 7.3) |

Route names may stay as they are, but the visible text must be the new names.

### 4.3 Floating card background

A decorative layer behind the title and buttons:

- Render **6 to 9 card images** taken from `assets/cards` (a mix of faces and card backs). Use the existing card image mapping.
- Cards are **enlarged** (each roughly 55 to 90% of the screen width, partly cut off by the screen edges) and **rotated** (each at a different angle between about -35 and +35 degrees).
- They **float slowly**: each card loops a gentle drift in x and y (30 to 60 px) and a small rotation sway (3 to 8 degrees), each with a different duration (8 to 16 s) and phase offset. Use Reanimated (`withRepeat`, `withTiming`, `Easing.inOut(Easing.sin)`, `withSequence`), with every animation running on the UI thread.
- The cards sit **behind** everything, are dimmed (opacity about 0.18 to 0.35) and are covered by a dark gradient overlay so the title and buttons stay perfectly readable.
- The layer must set `pointerEvents="none"`, and must not cause dropped frames on a mid-range phone. If performance is a problem, reduce the number of cards rather than the quality of the animation.
- Respect reduced motion: if the system setting is on, show the cards static.

Put the layer in `src/components/royal/FloatingCards.jsx` and let `ScreenBackground` render it when `floatingCards` is true.

---

## 5. Setup screen (Start Game)

- Uses `ScreenBackground` and `RoyalHeader` ("Start Game" or similar, short).
- The bot count and difficulty choosers are `RoyalPanel`s with `RoyalButton small` options. The selected option has the brighter gradient plus a gold frame glow.
- The **Play** button (primary) is centred at the bottom. A **Back** button (secondary) is below it, also centred.
- The defaults stay as they are (1 bot, medium).

---

## 6. Game screen redesign (royal table)

Do not change how the game works, only how it looks. Keep every existing interaction (tap card to select/play, draw pile tap, demand sheet, restart menu).

- **Table:** dark royal background gradient. Add a subtle ornamental table ring or crest in the centre, drawn with SVG at a very low opacity, behind the piles.
- **Opponent seats:** `RoyalPanel`-style medallions. Show the name, the face-down card count and the total score with a progress bar toward 502 (gradient fill). The active seat has a pulsing gold glow. Eliminated seats are desaturated with an "OUT" ribbon.
- **Draw and discard piles:** the existing card images, with a gold glow ring around the discard pile top. The pending penalty badge ("+4") and the demand badge are small royal medallions (gradient, ornate edge).
- **Banners** ("Your turn", penalty or skip warnings): royal ribbon style (gradient fill with ornate ends), auto-hiding.
- **Hand:** the fanned cards with playable cards lifted and glowing in the `success` color, non-playable dimmed. Keep the existing behaviour.
- **Jack demand sheet:** a `RoyalPanel` bottom sheet with `RoyalButton small` suit buttons and rank buttons.
- **Round summary and game over:** `RoyalPanel` modals. The winner is shown with a crown or laurel ornament drawn in SVG. All their action buttons (Next round, Play again, Home, Highscores) are `RoyalButton`s, centred and stacked.
- **Restart/quit confirmation:** a small `RoyalPanel` with two `RoyalButton`s (danger variant for the destructive one).
- **Menu icon** (top corner): replace it with a small royal round medallion button.

---

## 7. New and restyled secondary screens

All use `ScreenBackground`, `RoyalHeader`, `RoyalPanel` and `RoyalButton`, with centred buttons. Each has a centred **Back** button (secondary variant).

### 7.1 How to Play (new screen, route `how-to-play`)

A scrollable screen with `RoyalPanel` sections. Keep the text short. Content, taken from the project rules:

- **Goal:** be the last player below 502 points.
- **Your turn:** play a card matching the top card's suit or value. If you cannot, draw one card and your turn ends.
- **Ending a round:** empty your hand to score 0, or play 7♥ to end the round instantly (your remaining cards still count against you).
- **Special cards:** J (wild, demand a suit or value), 7♥ (instant win), 2 (draw 2, stackable), A♠ (draw 5, stackable with Aces), 8 (skip, cancel with an 8).
- **Card points:** a compact table (7♥ and A♠ 100; 2, J, 8 30; Ace 20; 10, Q, K 10; 3, 4, 5, 6, 7, 9 5).
- **Elimination:** reaching 502 or more points eliminates a player.

Put the strings in `src/content/howToPlay.js` so the screen only renders data. Use small card images in the point-value table where it looks good.

### 7.2 Highscores (restyled existing history screen)

- Visible title: "Highscores". Keep the existing data and logic.
- Each finished game is a `RoyalPanel` row: the winner, final scores and the date.
- The empty state is a single short centred line inside a panel.
- A centred Back button.

### 7.3 Credits (new screen, route `credits`)

- `RoyalHeader` "Credits".
- A `RoyalPanel` with: the student name(s) and registration number(s), the course "Software for Mobile Devices", and acknowledgements (card image pack, the Black Chancery font, animation sources if any).
- Put the values in `src/content/credits.js` as exported constants. **Use clearly marked placeholders** such as `'[Student name]'`. Do not invent names. The student will fill them in.
- A centred Back button.

---

## 8. Round-start animation: shuffle and deal

At the **start of every round**, play an intro: the deck is shuffled, then the cards are dealt to every player **one at a time, round-robin**, like dealing in solitaire. This applies to round 1, after every "Next round", and after Play again / Restart.

### 8.1 Hard constraint

This is a **visual overlay only**. The engine still creates the round state exactly as it does today. The UI replays the dealing visually, using the already-dealt hands. Do not change how the engine shuffles or deals.

### 8.2 Sequence

1. **Gather:** a stack of card backs appears in the centre of the table as the deck.
2. **Shuffle (about 1.2 to 1.6 s):** the deck splits into two halves, which riffle together (cards interleave with a small bounce). Repeat two or three passes with a slight rotation. Use card-back images.
3. **Deal:** cards fly off the top of the deck one by one to each player, in the **turn order for the round** (starting with the first player), going around until every player has their full hand.
   - Each card travels in a slight arc, with a small random rotation on arrival.
   - Per-card stagger about 70 to 90 ms. Scale the stagger so the **whole deal never exceeds about 4 s**, even with 6 players.
   - Opponents receive face-down cards. The seat's card count increments as each card lands.
   - The human's cards land in the hand area face-down and **flip face-up** as they settle (quick flip with Reanimated rotateY or scaleX).
4. **Turn the first card:** the top card of the draw pile flips over onto the discard pile. This is the starting discard.
5. **Hand over control:** the animation ends, inputs are enabled and (if it is a bot's turn) bot scheduling starts.

### 8.3 Implementation guidance

- Create `src/components/game/DealAnimation.jsx` and a hook `useDealAnimation`.
- Measure the target positions with `onLayout` / `measureInWindow` for each seat and for the hand area, instead of hard-coding pixel positions, so it works with 2 to 6 players and on different screen sizes.
- Keep a UI-only counter per seat (`dealtCount`) so the displayed hands and counts match the animation. Show the real state once the animation finishes.
- A **processing lock** must disable every game input (card taps, draw pile, menu actions except Quit) and must hold off bot turns while the dealing is playing.
- Tapping anywhere during the animation **skips** it (no on-screen text for this, just the gesture).
- Reduced motion: skip directly to the dealt state with a short fade.
- Animate with Reanimated shared values (`withDelay`, `withTiming`, `withSpring`, `runOnJS` for the counter updates) so it stays smooth.
- Make sure it is safe if the player quits or restarts during the animation (cancel animations, no state updates after unmount).

---

## 9. Responsiveness

- Portrait-first. Test on a small phone width (360 px) and a large phone.
- Test the game table with 2 players and with 6 players (no overflow, seats stay readable).
- Use `useWindowDimensions` for sizing rather than fixed pixel widths. Buttons use the width rule in 3.1.

---

## 10. Code formatting (applies to ALL code, existing and new)

Code must be **properly formatted and readable, never compressed onto single lines.** This is mandatory for everything the agent writes from now on, and the existing codebase must be reformatted as part of this task.

### 10.1 Tooling

1. Install Prettier and the ESLint integration:

   ```
   npm install --save-dev prettier eslint-config-prettier
   ```

2. Add `.prettierrc`:

   ```json
   {
     "printWidth": 80,
     "tabWidth": 2,
     "useTabs": false,
     "semi": true,
     "singleQuote": true,
     "trailingComma": "all",
     "bracketSpacing": true,
     "arrowParens": "always",
     "singleAttributePerLine": true,
     "endOfLine": "lf"
   }
   ```

3. Add `.prettierignore` (`node_modules`, `.expo`, `dist`, `assets`, lock files) and an `.editorconfig` (UTF-8, LF, 2 spaces, final newline).
4. Add `eslint-config-prettier` to the ESLint config so the lint rules do not fight the formatter.
5. Add scripts to `package.json`:

   ```json
   {
     "scripts": {
       "format": "prettier --write .",
       "format:check": "prettier --check ."
     }
   }
   ```

6. Run `npm run format` once over the **whole existing codebase** and make it its own commit ("Format codebase with Prettier") before the redesign changes, so the redesign diff stays readable.
7. Run `npm run format` again at the end and make sure `npm run format:check` passes.

### 10.2 Style rules

- One statement per line. Never chain several statements on a line with semicolons.
- Objects, arrays with more than a few items, function parameter lists that do not fit, and JSX with more than one prop are written **across multiple lines**, one item or prop per line.
- Never write long one-line ternaries, chained calls or JSX. Break them up.
- A blank line between logical blocks and between functions.
- Short comment at the top of each file stating its purpose. Comments on non-obvious logic only.
- Descriptive names, no abbreviations that need explaining.
- Style objects: use `StyleSheet.create` with one property per line.

Example of the required style:

```tsx
export function PlayerSeat({ player, isActive }: PlayerSeatProps) {
  return (
    <RoyalPanel
      style={[
        styles.seat,
        isActive && styles.activeSeat,
      ]}
    >
      <Text style={styles.name}>{player.name}</Text>
      <Text style={styles.score}>{player.total}</Text>
    </RoyalPanel>
  );
}

const styles = StyleSheet.create({
  seat: {
    width: 96,
    padding: spacing.small,
  },
  activeSeat: {
    borderColor: colors.primary,
  },
  name: {
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 18,
  },
  score: {
    color: colors.primaryLight,
    fontFamily: fonts.regular,
    fontSize: 20,
  },
});
```

---

## 11. Suggested file changes

```
src/theme/                 <- colors, fonts, spacing, gradients (new/updated)
src/components/royal/
  RoyalButton.jsx
  RoyalPanel.jsx
  RoyalHeader.jsx
  ScreenBackground.jsx
  FloatingCards.jsx
src/components/game/
  DealAnimation.jsx
  useDealAnimation.js
src/content/
  howToPlay.js
  credits.js
src/screens (or app routes)
  home, setup, game, how-to-play, highscores, credits   <- restyled / new
README.md                  <- update the file table and the palette derivations
.prettierrc, .prettierignore, .editorconfig
```

---

## 12. Order of work

1. Format the existing codebase (section 10) and commit.
2. Install packages, load the font, and build the theme tokens from `design.md`.
3. Build the royal components (`RoyalButton`, `RoyalPanel`, `RoyalHeader`, `ScreenBackground`).
4. Rebuild the home screen with `FloatingCards`.
5. Restyle the setup, highscores, and the new how-to-play and credits screens.
6. Restyle the game screen and modals.
7. Build the shuffle-and-deal animation and hook it to the round start.
8. Update the README, run the format and lint/type checks, and test on a small and large device and with 2 and 6 players.

---

## 13. Acceptance checklist

- [ ] The home screen shows only "502" and four buttons in this order: Start Game, How to Play, Highscores, Credits. There is no other text.
- [ ] Large, rotated, slowly floating card images sit behind the home screen, and the text stays readable.
- [ ] Every button in the app is a `RoyalButton` with a gradient fill and an ornate frame, and all buttons are centred.
- [ ] All colors come from `design.md` through the theme. No hard-coded hex values in the screens.
- [ ] `BLKCHCRY.ttf` is used everywhere, with no text under 16 pt.
- [ ] Every screen uses the shared background and royal components and has centred buttons.
- [ ] How to Play, Highscores and Credits screens exist and are reachable and have a Back button.
- [ ] Every round starts with the shuffle and one-by-one deal animation, which can be skipped by tapping, and inputs and bots stay locked while it plays.
- [ ] The game plays exactly as before: the engine, bot, scoring and rules are untouched (the diff shows no changes in those modules).
- [ ] `npm run format:check`, `npx expo export --platform web` and `npx expo lint` all pass, and the code is formatted everywhere.
- [ ] `package.json` visibly lists `react-native-reanimated` and `expo-linear-gradient`.
- [ ] The app runs on a small and a large device and with 2 and 6 players.

# 502 — Color System Specification
Version: 1.0  
Theme name: **Burgundy Royale**  
Status: Implementation reference

This document is the authoritative color specification for the 502 game's user interface. Use the exact HEX values and role assignments below. Do not substitute, approximate, or invent colors unless the design owner explicitly approves a revision.

## 1. Design direction

The game is a traditional card game. Its visual identity should feel classic, warm, elegant, and polished—not like a casino, fantasy RPG, or neon arcade game.

The dominant identity is **deep burgundy**, supported by **royal blue** and **antique gold**. Use warm ivory for readable text and traditional playing-card faces.

### Color hierarchy

Approximate overall visual distribution:

- 60%: deep burgundy and its darker/lighter surface shades
- 20%: burgundy surface variations and panels
- 10%: antique gold and champagne gold
- 5%: royal blue and midnight blue
- 5%: status colors and other supporting accents

These are visual guidelines, not literal pixel-count requirements. Burgundy must remain the dominant color.

## 2. Core palette — canonical color tokens

The following names, roles, and HEX values are canonical. HEX values are six-digit RGB values.

| Token name | HEX | Intended role |
|---|---|---|
| `color-burgundy` | `#240B18` | Main app background; darkest primary brand surface |
| `color-wine` | `#351020` | Secondary background; main playing-table surface |
| `color-rich-wine` | `#46182B` | Cards/panels used as UI containers; player information panels |
| `color-dark-plum` | `#522238` | Elevated surfaces; active or emphasized panels |
| `color-crimson` | `#8E2945` | Primary action/button background |
| `color-antique-gold` | `#C5A15D` | Primary gold accent; borders, icons, important highlights |
| `color-champagne-gold` | `#E5CA8A` | Bright gold accent; selected states and high-priority highlights |
| `color-bronze` | `#80602F` | Dark gold; restrained borders and decorative details |
| `color-royal-blue` | `#233F70` | Secondary action/button background; opponent/secondary indicators |
| `color-midnight-blue` | `#172B4D` | Dark blue supporting surface |
| `color-ivory` | `#F5EBDD` | Primary text on dark surfaces; button text where specified |
| `color-muted-beige` | `#C1AE9B` | Secondary text on dark surfaces |
| `color-dusty-taupe` | `#81716D` | Disabled text |
| `color-emerald` | `#36765B` | Success feedback |
| `color-burnt-amber` | `#C18A3A` | Warning feedback |
| `color-error-crimson` | `#B84A53` | Error/invalid-action feedback |

## 3. Backgrounds and surfaces

Use these assignments consistently:

| UI region | Required color |
|---|---|
| Entire app / screen background | `#240B18` (`color-burgundy`) |
| Main game table / large central play area | `#351020` (`color-wine`) |
| Standard panels and player information panels | `#46182B` (`color-rich-wine`) |
| Elevated panel or active player panel | `#522238` (`color-dark-plum`) |
| Dark blue supporting surface, only where a blue surface is needed | `#172B4D` (`color-midnight-blue`) |

### Optional background gradient

A subtle gradient may be used on the main playing area:

- Start: `#240B18`
- End: `#351020`

Keep the gradient low-contrast and understated. A flat fill using `#351020` is the fallback. Do not introduce additional gradient stop colors.

## 4. Buttons

Use the following exact button styles. Do not swap the text and background colors.

| Button type | Background | Text | Border |
|---|---|---|---|
| Primary | `#8E2945` | `#FFF3E0` | `#C5A15D` |
| Secondary | `#233F70` | `#F5EBDD` | `#80602F` |
| Gold / special | `#C5A15D` | `#240B18` | `#E5CA8A` |
| Disabled | `#49313A` | `#81716D` | `#59404A` |
| Destructive | `#702536` | `#F5EBDD` | `#9D4654` |

The disabled and destructive button colors above are component-specific supporting colors. They are not replacements for the canonical palette tokens.

### Button behavior and states

- Primary buttons are the default choice for the main action on a screen (for example, Play, Deal, or Confirm).
- Secondary buttons are for less prominent actions (for example, Settings, Back, or Cancel).
- Gold/special buttons are reserved for rare or especially important actions. Do not use them for every button.
- Destructive buttons are only for actions that remove, reset, or abandon something.
- Disabled buttons must use the disabled row's exact colors and must not look interactive.
- For pressed/hover states, use a subtle opacity or brightness adjustment of the same button color. Do not invent a new brand color or change the button's semantic category.
- Preserve readable text contrast. If a button's label is not legible, do not solve this by adding an unapproved color; adjust size, weight, or surrounding treatment.

## 5. Text colors

| Text role | Required color |
|---|---|
| Main headings and primary labels on dark surfaces | `#F5EBDD` (`color-ivory`) |
| Body text on dark surfaces | `#F5EBDD` (`color-ivory`) |
| Secondary descriptions and supporting labels | `#C1AE9B` (`color-muted-beige`) |
| Disabled labels | `#81716D` (`color-dusty-taupe`) |
| Important scores / highlighted numbers | `#E5CA8A` (`color-champagne-gold`) |
| Text on gold/special buttons | `#240B18` (`color-burgundy`) |
| Text on primary crimson buttons | `#FFF3E0` |
| Text on secondary blue buttons | `#F5EBDD` |

Do not use pure white (`#FFFFFF`) as the default text color. Warm ivory is the intended primary text color.

## 6. Borders, dividers, and decorative details

| Element | Required color |
|---|---|
| Standard subtle gold border | `#80602F` (`color-bronze`) |
| Important panel/card outline | `#C5A15D` (`color-antique-gold`) |
| Selected card outline / selected-state highlight | `#E5CA8A` (`color-champagne-gold`) |
| Decorative gold icon or ornament | `#C5A15D` (`color-antique-gold`) |
| Subtle divider on dark surfaces | `#70502F` |

Use gold selectively. Do not outline every component in bright gold. Prefer bronze for quiet separators and antique gold for meaningful emphasis.

`#70502F` is a component-specific divider shade, not a new general-purpose palette color.

## 7. Playing-card appearance

The playing cards should remain visually traditional and easy to read. Do not recolor the card faces burgundy.

| Card element | Required color |
|---|---|
| Card face | `#F8F1E4` |
| Card border | `#C5A15D` |
| Card shadow | `#100710` |
| Red suit symbols (hearts/diamonds) | `#A52D40` |
| Black suit symbols (spades/clubs) | `#20212A` |
| Card back base | `#351020` |
| Card-back pattern / ornament | `#C5A15D` |
| Selected card outline | `#E5CA8A` |

### Card styling rules

- Card faces use the warm off-white `#F8F1E4`, not the app's burgundy background.
- Hearts and diamonds use `#A52D40`.
- Spades and clubs use `#20212A`.
- Card backs use burgundy `#351020` with antique-gold `#C5A15D` patterning.
- A selected card is identified with a champagne-gold `#E5CA8A` outline or restrained glow.
- Do not fill an entire selected card with gold.
- Card rank and suit symbols must remain legible at the smallest supported card size.

## 8. Player indicators and game feedback

| Meaning / state | Required color | Usage |
|---|---|---|
| Current player's turn | `#E5CA8A` | Turn marker, active-player highlight |
| Opponent / secondary player indicator | `#233F70` | Secondary player marker or blue accent |
| Successful move / success | `#36765B` | Success message or confirmation indicator |
| Invalid move / error | `#B84A53` | Invalid-action feedback |
| Important warning / notification | `#C18A3A` | Warning badge or notification accent |
| Score highlight | `#D4AF62` | Important score emphasis |
| Inactive player text | `#C1AE9B` | Less prominent player information |

`#D4AF62` is an approved score-specific gold shade. Use `#E5CA8A` for the current-turn highlight and selected-card outline; do not interchange these roles without reason.

Status colors should be used sparingly. Burgundy, gold, and blue remain the game's visual identity.

## 9. Suggested component mapping

| Component | Background / fill | Text / icon | Border / highlight |
|---|---|---|---|
| App screen | `#240B18` | `#F5EBDD` | — |
| Game table | `#351020` | `#F5EBDD` | `#80602F` if a border is needed |
| Player panel | `#46182B` | `#F5EBDD` | `#80602F` |
| Active player panel | `#522238` | `#F5EBDD` | `#E5CA8A` |
| Primary action button | `#8E2945` | `#FFF3E0` | `#C5A15D` |
| Secondary action button | `#233F70` | `#F5EBDD` | `#80602F` |
| Special action button | `#C5A15D` | `#240B18` | `#E5CA8A` |
| Settings panel | `#46182B` | `#F5EBDD` | `#80602F` |
| Secondary setting text | — | `#C1AE9B` | — |
| Card face | `#F8F1E4` | `#20212A` / `#A52D40` by suit | `#C5A15D` |
| Card back | `#351020` | — | `#C5A15D` pattern |
| Selected card | Existing card-face colors | Existing card text/suits | `#E5CA8A` |
| Success message | `#36765B` | `#F5EBDD` | — |
| Error message | `#B84A53` | `#F5EBDD` | — |
| Warning message | `#C18A3A` | `#240B18` | — |

A dash means no additional color is specified for that property; do not add a decorative fill or border just to populate it.

## 10. Usage rules — do and don't

### Do

- Keep deep burgundy (`#240B18`) as the dominant app background and brand color.
- Use wine (`#351020`) for the central playing table.
- Use lighter burgundy surfaces to create hierarchy between panels.
- Use antique gold for meaningful emphasis, card-back ornamentation, and selected outlines.
- Use royal blue for secondary actions and selected opponent/secondary indicators.
- Use warm ivory for most text on dark backgrounds.
- Keep card faces traditional and light.
- Use status colors only when their meaning is clear.

### Don't

- Do not make royal blue the main background; burgundy must dominate.
- Do not use bright yellow in place of antique gold.
- Do not use pure white as the default text color.
- Do not make every border gold or every button gold.
- Do not apply burgundy fills to traditional card faces.
- Do not add neon colors, gradients with unlisted colors, or random accent colors.
- Do not use status colors as decorative brand colors.
- Do not silently change HEX values. If a value needs changing, update this specification first.

## 11. Implementation guidance

Create centralized color constants/design tokens rather than scattering HEX values throughout the codebase. Use the token names in this document where practical.

Suggested token object (language/framework-neutral):

```text
burgundy       = #240B18
wine           = #351020
richWine       = #46182B
darkPlum       = #522238
crimson        = #8E2945
antiqueGold    = #C5A15D
champagneGold  = #E5CA8A
bronze         = #80602F
royalBlue      = #233F70
midnightBlue   = #172B4D
ivory          = #F5EBDD
mutedBeige     = #C1AE9B
dustyTaupe     = #81716D
emerald        = #36765B
burntAmber     = #C18A3A
errorCrimson   = #B84A53
```

The component-specific values below must also be centralized if used:

```text
primaryButtonText  = #FFF3E0
disabledButtonBg   = #49313A
disabledButtonText = #81716D
disabledButtonLine = #59404A
destructiveButtonBg = #702536
destructiveButtonLine = #9D4654
divider            = #70502F
cardFace           = #F8F1E4
cardShadow         = #100710
redSuit             = #A52D40
blackSuit           = #20212A
scoreHighlight      = #D4AF62
```

Before considering the UI complete, check every screen and component against this document. If a color is not specified here, prefer an existing token or ask for approval rather than inventing one.

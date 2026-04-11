# TrashMon Go – App Interface Design

## Overview

TrashMon Go is a children's mobile game that encourages kids to pick up real-world trash by rewarding them with collectible "TrashMon" creatures. The app follows a Pokémon GO-inspired loop: find trash in the real world, scan it with the phone camera, and receive a unique TrashMon monster as a reward. The design targets children aged 6–12, with bright, playful visuals and simple one-handed interactions.

---

## Screen List

| Screen | Purpose |
|--------|---------|
| **Home (Collection)** | Displays the child's TrashMon collection in a grid. Shows total trash collected, XP level, and a prominent "Scan Trash" button. |
| **Scan** | Opens the camera viewfinder with a fun overlay. Child points at trash, taps the capture button, and a new TrashMon is revealed. |
| **Monster Reveal** | Full-screen celebration when a new TrashMon is caught. Shows the monster image, name, rarity, and XP earned. |
| **Monster Detail** | Tapping a monster in the collection opens its detail card: image, name, type, rarity, description, and date caught. |
| **Profile / Impact** | Shows the child's avatar/name, total trash collected, XP bar, level, badges earned, and environmental impact stats. |

---

## Primary Content and Functionality

### Home (Collection) Screen
The home screen is the main hub. At the top, a greeting banner shows the child's name/avatar and their current level with an XP progress bar. Below that, a large grid (2 columns) displays all collected TrashMons as cards with the monster image and name. Uncollected slots show a mystery silhouette with a "?" to encourage discovery. A floating action button (FAB) at the bottom center reads "SCAN TRASH!" and pulses gently to draw attention.

### Scan Screen
The scan screen uses the device camera as a full-screen viewfinder. A playful animated frame/crosshair overlay guides the child to aim at a piece of trash. A large circular capture button sits at the bottom. When tapped, a brief "scanning" animation plays (sparkles, rotating icon), then transitions to the Monster Reveal screen. In the prototype, the scan will simulate detection and randomly assign a TrashMon from the available pool.

### Monster Reveal Screen
A full-screen modal with confetti/particle animation. The newly caught TrashMon appears with a bounce-in animation. Below the image: the monster's name, type (e.g., "Metal Type", "Plastic Type"), rarity stars, and XP earned. Two buttons: "Add to Collection" (returns to Home) and "View Details" (opens Monster Detail).

### Monster Detail Screen
A card-style layout showing the TrashMon's full image at the top, followed by its name, type badge, rarity, a short fun description/lore, and the date it was caught. A "Share" button lets the child show off their catch.

### Profile / Impact Screen
Shows the child's chosen avatar and display name at the top. Below: a large XP bar with current level, total trash pieces collected (with a fun counter animation), and a grid of achievement badges (e.g., "First Catch", "10 Trash Collected", "Rare Find"). An "Environmental Impact" section shows fun equivalents like "You cleaned up 2 kg of trash – that's like saving 5 fish!"

---

## Key User Flows

**Flow 1 – Catch a TrashMon:**
1. Child opens app → Home screen with collection grid
2. Taps the "SCAN TRASH!" FAB
3. Camera viewfinder opens (Scan screen)
4. Child points at trash and taps the capture button
5. Scanning animation plays (2 seconds)
6. Monster Reveal screen appears with confetti
7. Child sees new TrashMon name, type, rarity, XP
8. Taps "Add to Collection" → returns to Home with new monster in grid

**Flow 2 – Browse Collection:**
1. Child scrolls through Home grid
2. Taps on a collected TrashMon card
3. Monster Detail screen opens with full info
4. Child reads the fun description and checks rarity
5. Taps back to return to collection

**Flow 3 – Check Progress:**
1. Child taps Profile tab
2. Sees their level, XP bar, total trash count
3. Scrolls down to view badges and environmental impact
4. Motivated to go collect more trash

---

## Color Choices

The color palette is inspired by the warm, earthy tones of the user-provided TrashMon characters combined with vibrant accents to appeal to children.

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `primary` | `#FF8C42` | `#FF9F5A` | Main accent – warm orange matching the TrashMons |
| `background` | `#FFF8F0` | `#1A1A2E` | Warm cream / deep navy |
| `surface` | `#FFF0E0` | `#252540` | Cards and elevated surfaces |
| `foreground` | `#2D2D2D` | `#F5F5F5` | Primary text |
| `muted` | `#8B7355` | `#A89580` | Secondary text |
| `border` | `#E8D5C0` | `#3D3D5C` | Borders and dividers |
| `success` | `#4CAF50` | `#66BB6A` | XP gains, level ups |
| `warning` | `#FFB300` | `#FFCA28` | Rare monster alerts |
| `error` | `#E53935` | `#EF5350` | Error states |

The overall feel should be warm, inviting, and slightly "crafty" – matching the handmade aesthetic of the real TrashMon figures.

---

## Tab Bar Structure

| Tab | Icon | Screen |
|-----|------|--------|
| **Collection** | Grid/backpack icon | Home (Collection) screen |
| **Scan** | Camera icon | Scan screen |
| **Profile** | Person icon | Profile / Impact screen |

The Scan tab is the center tab and should be visually prominent (larger, raised, or colored differently) to encourage the core action.

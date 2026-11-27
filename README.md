# 12/11: Journey to the West

**On 12/11, THC and THCa become federally illegal everywhere except Colorado.** McDaniels, known to every stoner as **Pufinton**, is 31, broke and done hiding. He sets out across seven states of crackdowns to reach the last THC sanctuary, the Colorado border everyone calls **the Line**.

12/11 is a 16-bit, SNES-style road-trip RPG: full-color pixel art, animated cutscenes, turn-based JRPG battles with smoke weapons, a recruitable crew, and **Da Shop**, an underground market with mini-games and ultimate moves.

Created by Rassir.

## Play it

Open `index.html` in any modern browser, or play online at https://ls-city.github.io/12-11/. There is no build step. Keyboard, touch and gamepads all work.

The original Game Boy version is in `classic/`.

## Controls

| Action | Keyboard | Gamepad |
| --- | --- | --- |
| Walk, move the cursor | Arrow keys or WASD | D-pad / left stick |
| Talk, confirm, next line (A) | Z, Enter or Space | A |
| Back out of a menu (B) | X or Backspace | B |
| Burner phone (Start) | Esc, Shift or Tab | Start |

## Da Shop

Every state has a **DA SHOP** storefront near where you arrive. Face the door and press A.

- **Da Plug** at the counter sells and buys. The shelves sell by category: **Edibles** (heal CHILL), **Wraps** (papers, cones, hemp wraps), **Pipes** (spoon pipe, glass bong, screens), **E-juice** (HAZE) and **Specials** (Gold Grinder, Lucky Lighter, Smoke Bomb, Munchie Box).
- **Lefty** runs the rolling table. Use it, or **CRAFT** on the burner phone, to play the mini-games:
  - **ROLL IT UP**: grind (mash A), spread (A in the zones), roll (arrow combo). Makes joints, blunts and cross joints.
  - **PACK IT**: catch nugs and dodge seeds, tamp in the sweet spot, then hold A and let go in the green. Makes packed bowls and packed bongs.
  - 85+ points earns a bonus item. Under 25 it falls apart.

## Ultimate moves

When the **Hotbox** is full, ultimates show up under SMOKE. Each burns one crafted item and plays its own cinematic.

| Ultimate | Fuel | Effect |
| --- | --- | --- |
| Mighty Cross Joint | Cross joint | Hits every enemy, dazes them |
| Godly Bong Rip | Packed bong | Hits every enemy, fully heals and revives the crew |
| Blunt Force | Blunt | Hardest single hit in the game |
| Haze Hurricane | Cloud Chaser e-juice | Six hits plus a 3-turn smoke screen |
| Dragon Exhale | none (Pufinton) | Hits every enemy |

## Files

```
index.html       page, scaling, fullscreen and touch controls
js/core.js       screen, drawing helpers, input, audio and music
js/art.js        16-bit art: characters, portraits, tiles, enemies, backdrops
js/data.js       items, skills, crew, enemies and the 7-chapter story
js/scenes.js     animated cutscenes
js/game.js       world, dialogue, menus, battles, saving, main loop
js/dashop.js     Da Shop, the mini-games and the ultimate moves
classic/         the original Game Boy version
```

## Content note

12/11 is fiction set in an alternate timeline. The ban, the Task Force and every character in it are made up. The game contains drug references and is intended for adults.

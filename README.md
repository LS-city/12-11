# 12/11: Journey to the West

**On 12/11, THC and THCa become federally illegal everywhere except Colorado.** McDaniels, known to every stoner as **Pufinton**, is 31, broke and done hiding. He sets out across seven states of crackdowns to reach the last THC sanctuary, the Colorado border everyone calls **the Line**.

12/11 is a 16-bit, SNES-style road-trip RPG: full-color pixel art, animated cutscenes, turn-based JRPG battles with smoke weapons, a recruitable crew, and **Da Shop**, an underground market with mini-games and ultimate moves.

Created by Rassir.

## Play it

Open `index.html` in any modern browser, or play online at https://ls-city.github.io/12-11/. There is no build step. Keyboard, touch and gamepads all work.

The original Game Boy version is in `classic/`.

## Bonus episode: The Higher Power

Pick **VEGAS EPISODE** on the title screen. It has its own save, so it never touches your main trip.

Seven years before 12/11, Pufinton and his attorney Manny Ruiz roll into Las Vegas in a borrowed purple convertible to cover the Higher Power Expo for BLAZE MONTHLY. The whole Strip is tripping on little paper squares handed out by a guru called Saint Lucent. To get into his casino, the Oracle, Puf has to see three visions: the fountain (LSD), the desert garden (mushrooms) and the chapel (DMT). Each one changes how the world looks and teaches him a new move. Then he faces THE HIGHER POWER, a boss that switches between all three every few turns.

New in Vegas: Manny (COUNSEL), the HIGH ROLLERS duo move, Lizard Loungers, Neon Moths, Pit Bosses, Hyper Elves, and a side job for Roxy at the Lizard Lounge.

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

## Timed hits

When Pufinton or the crew attacks, a bar pops up. Press A as the marker crosses the green for a **NICE** hit (+20% damage). Hit the white line dead center for a **PERFECT** (+40% and extra Hotbox).

When an enemy attacks, the bar turns blue. Press A in the zone to **BLOCK** (half damage), or nail the line for a **PERFECT BLOCK** (70% less). Ultimates and Dragon Exhale don't use the bar.

Turn timed hits off or on any time from the burner phone (**TIMED: ON/OFF**).

## Heat

Every fight in a state raises your **HEAT**, shown in the top-left corner. Winning a fight adds 7 and running adds 4.

| Heat | What happens |
| --- | --- |
| 0 to 49 | Fewer patrols than before |
| 50+ | Patrols show up more and squads get bigger |
| 80+ | **WANTED.** Extra backup joins fights and foes are a level higher, but they drop 50% more cash |

A session at the smoke spot lays you low and sets HEAT back to 0. Getting busted drops it to 30. Every new state starts at 0.

## Duo moves

From Chapter 4 on, when the **Hotbox** is half full, two crew members fighting side by side can team up. Duo moves show up under SMOKE marked **DUO** and use half the Hotbox. Every pair in the crew has one, so switch up who fights (START, then ORDER) to find all 12.

| Duo | Pair | Effect |
| --- | --- | --- |
| Hotbox Drift | Puf + Dot | Hits every enemy, may daze |
| Soul Food | Puf + Jean | Heals the crew 60% and cures |
| Signal Fire | Puf + Wren | Hits every enemy and jams them |
| Strike Zone | Puf + Strike | Huge single hit |
| Old Flame | Puf + Pops | Hits every enemy and burns |
| Meals on Wheels | Dot + Jean | Heals 50% and revives anyone down |
| Ghost Route | Dot + Wren | Hits every enemy and jams them |
| Back Roads | Dot + Pops | Smoke screen plus healing over time |
| Kitchen Raid | Jean + Strike | Big single hit |
| Family Recipe | Jean + Pops | Healing over time plus guard up |
| Inside Job | Wren + Strike | Big single hit and steals an item |
| Old School New School | Wren + Pops | Heals, cures and raises guard |

## Side jobs

Moss (Arkansas), Dee (Oklahoma) and June (Kansas) each have a side job: run off a certain number of one kind of Task Force unit. Track progress under TEXTS on the burner, then go back to them for cash and rare gear.

## Story extras

- Somebody outside the network has been texting Puf since the first morning. Keep an eye on the burner.
- Between chapters 4 and 7 you can hear the Task Force on a secure channel.
- Your choice about Strike in Oklahoma comes back in the final fight.
- Find all **7 rare strains** for the true ending.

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
js/vegas.js      bonus episode: The Higher Power (Las Vegas)
classic/         the original Game Boy version
```

## Content note

12/11 is fiction set in an alternate timeline. The ban, the Task Force and every character in it are made up. The game contains drug references and is intended for adults.

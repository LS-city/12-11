# 12/11: Journey to the West

**On 12/11, THC and THCa become federally illegal everywhere except Colorado.** McDaniels, known to every stoner as **Pufinton**, is 31, broke and done hiding. He sets out across seven states of crackdowns to reach the last THC sanctuary, the Colorado border everyone calls **the Line**.

12/11 is a story-driven road-trip RPG in Game Boy style: a 160×144 screen, four shades per state, chunky 8×8 tiles and four-channel chiptune. You explore a top-down map, fight turn-based JRPG battles with smoke weapons, and recruit fellow stoners from secret smoke spots along the way.

Created by Rassir.

## Play it

Open `index.html` in any modern browser. There is no build step and nothing to install.

To host it for free, turn on **GitHub Pages** for this repo: Settings → Pages → Deploy from branch → `main` / root.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Walk, move the cursor | Arrow keys or WASD | D-pad |
| Talk, confirm, next line (A) | Z or Enter | A |
| Back out of a menu (B) | X or Backspace | B |
| Burner phone menu (Start) | Esc or Shift | START |

Saves happen at every smoke spot session and at the start of each chapter. Save data stays in your browser.

## The trip

| Ch. | State | Smoke spot | Who joins | Boss |
| --- | --- | --- | --- | --- |
| 1 | Florida | Mango's tiki bar | — | Deputy Crane |
| 2 | Alabama | The old drive-in | Dot, Driver | Sgt. Hollis |
| 3 | Mississippi | Bayou Jean's houseboat | Bayou Jean, Cook | Cpt. Marlowe |
| 4 | Arkansas | Ozark radio cave | Wren, Brains | The Warden Drone |
| 5 | Oklahoma | Strike Lanes | Strike, Sneak | Agent Voss |
| 6 | Kansas | Pops' grain silo | Pops, Elder | The Combine |
| 7 | Colorado | Rosa's ranger cabin | — | Commander Vera Kask |

One choice in Oklahoma changes the ending, and there is one rare strain hidden in every state.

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

## How battles work

- Up to three crew members fight at once. Pick who fights from the burner phone (Start → ORDER).
- **Chill** is health and **Haze** powers Smoke skills.
- Strains are the elements: **Sativa** beats **Indica**, Indica beats **Hybrid**, and Hybrid beats Sativa.
- The shared **Hotbox** gauge fills as you hit and get hit. When it's full, Pufinton can use Dragon Exhale.
- Status effects: **Paranoid** (may freeze up), **Cottonmouth** (no Smoke skills) and dazed enemies.
- Enemies don't die. They get dazed, cough and retreat.

## Files

```
index.html     page, console shell and controls
js/game.js     the whole game: engine, maps, story, battles, audio
```

## Content note

12/11 is fiction set in an alternate timeline. The ban, the Task Force and every character in it are made up. The game contains drug references and is intended for adults.

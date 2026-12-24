# Math Games

No build step: open index.html or serve the folder (e.g. GitHub Pages).

    index.html          game hub
    shared/             code any game can reuse (colors, utils, sounds, particles)
    games/calc-duel/
      index.html, style.css, manifest.webmanifest, sw.js, icons/
      js/questions/     one file per question family + round plan
      js/               config, state, round flow, input, CPU, results, menu

Scripts are plain globals: load order in the game's index.html matters (menu.js, history.js, then app.js, last).

Adding a game: create games/<name>/, link ../../shared/, add a card to the root index.html,
and prefix localStorage keys with the game name.

Word problems: games/calc-duel/js/questions/words.js.

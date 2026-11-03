# Times Tables Games has moved

Times Tables Games is at **https://timestables.hearthandwit.com/**. Its code lives in the `timestables` repository.

This repository holds only the page that the app's old address, www.andrew-mceachin.com/times-tables-games/, now serves. That page reads the progress, tables, and settings the app saved in the browser at the old address and opens the app at its new address with them in the link's fragment, which browsers never send to any server. `sw.js` replaces the old offline copy's worker and removes the copy. The source of these files, their tests, and the headless check that walks a browser through the move are in the app's repository, in `move/`, `tests/move.test.js`, and `tools/move-check.js`.

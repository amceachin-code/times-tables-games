/*
 * Times Tables Games moved from www.andrew-mceachin.com/times-tables-games/
 * to timestables.hearthandwit.com (plans/89-hearthandwit-move.md in the
 * app's repository). This page runs at the old address and does one thing:
 * it reads what the app saved in this origin's storage (the progress record,
 * the tables last chosen, and the settings), and sends the browser to the
 * new address with them in the URL fragment, which browsers never send to
 * any server. The app reads the fragment once (games-core.js, readMove),
 * joins the progress with whatever is already there, and tidies the address.
 *
 * Nothing is removed here: a browser that comes back goes through again, and
 * the join on the other side adds nothing the second time.
 *
 * The encoding is the app's toBase64Url, copied, so this page needs no other
 * file; tests/move.test.js in the app's repository holds the two to one rule.
 * In Node (the tests) the file exports its functions and does nothing else.
 */
(function (root) {
  "use strict";

  const TARGET = "https://timestables.hearthandwit.com/";
  // The app's storage keys (app.js). Anything else in this origin's storage is not read.
  const KEYS = { progress: "ttg.progress.v1", tables: "ttg.tables", settings: "ttg.settings.v1" };

  /** base64url (no padding) of a string's UTF-8 bytes. */
  function toBase64Url(text) {
    const bytes = new TextEncoder().encode(String(text));
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  /** The app's three items from a store with getItem, each only if it parses; an empty object when nothing is saved. */
  function read(store) {
    const out = {};
    for (const name of Object.keys(KEYS)) {
      let value = null;
      try { value = JSON.parse(store.getItem(KEYS[name])); } catch { value = null; }
      if (value !== null && value !== undefined) out[name] = value;
    }
    return out;
  }

  /** The route the old link named, kept when it is one ("#/" and printable ASCII), else the home screen. */
  function moveRoute(hash) {
    return typeof hash === "string" && /^#\/[\x21-\x7e]*$/.test(hash) ? hash : "#/";
  }

  /** Where to send the browser: straight to the app when nothing is saved, else the move route with the data and the old link's route. */
  function moveUrl(target, data, hash) {
    const to = moveRoute(hash);
    if (!Object.keys(data).length) return target + (to === "#/" ? "" : to);
    return target + "#/move?v=1&d=" + toBase64Url(JSON.stringify(data)) + "&to=" + encodeURIComponent(to);
  }

  const api = { TARGET, KEYS, toBase64Url, read, moveRoute, moveUrl };
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    let store = null;
    try { store = root.localStorage; } catch { store = null; }   // blocked storage: nothing to carry
    const data = store ? read(store) : {};
    root.location.replace(moveUrl(TARGET, data, root.location.hash));
  }
})(typeof self !== "undefined" ? self : this);

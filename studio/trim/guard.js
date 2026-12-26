'use strict';
// First script on the page. The game keeps its characters in localStorage; this page must never see or touch them.
// The game's own reads and writes land in a drawer that lives only as long as the page. Only TRIM_BOX reaches the browser's store, and only under gravetide.trim.
const TRIM_BOX = (() => {
  let real = null; try { real = window.localStorage; } catch (e) { } const PRE = 'gravetide.trim.', m = new Map();
  const box = { getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } };
  try { Object.defineProperty(window, 'localStorage', { configurable: true, value: box }); } catch (e) { } if (window.localStorage !== box) throw new Error('The page could not set its own drawer up, so it does not start: your real characters are safe.');
  return { get: k => { try { return JSON.parse(real.getItem(PRE + k)); } catch (e) { return null; } }, put: (k, v) => { try { real.setItem(PRE + k, JSON.stringify(v)); } catch (e) { } } };
})();

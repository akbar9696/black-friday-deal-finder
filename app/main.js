// The deal finder, running entirely from its own files: no network request,
// no tracking, no remote font. Hash routes: #/ is the board, #/deal/<id> is
// one deal. window.__shotReady flips true once a page is on screen, so a
// screenshot script knows when to capture.

import { deals, SOURCES } from "./data.js";
import { boardStats, card, dealPage, listPage, notFoundPage, pctOff, saveAmount } from "./views.js";

const app = document.getElementById("app");
const footer = document.getElementById("sources");

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

function sortList(list, mode) {
  const copy = [...list];
  if (mode === "save") copy.sort((a, b) => saveAmount(b) - saveAmount(a));
  else if (mode === "low") copy.sort((a, b) => a.price - b.price);
  else if (mode === "high") copy.sort((a, b) => b.price - a.price);
  else copy.sort((a, b) => pctOff(b) - pctOff(a) || saveAmount(b) - saveAmount(a));
  return copy;
}

function applyFilters() {
  const q = document.getElementById("q").value.trim().toLowerCase();
  const cat = document.getElementById("cat").value;
  const store = document.getElementById("store").value;
  const min = Number(document.getElementById("minoff").value);
  const sort = document.getElementById("sort").value;
  const shown = sortList(
    deals.filter(
      (d) =>
        (q === "" || `${d.name} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
        (cat === "" || d.category === cat) &&
        (store === "" || d.store === store) &&
        pctOff(d) >= min,
    ),
    sort,
  );
  const grid = document.getElementById("grid");
  grid.innerHTML = shown.length
    ? shown.map(card).join("\n")
    : `<p class="empty">No deal matches those filters. Clear the search or lower the minimum discount.</p>`;
  document.getElementById("count").textContent = `${shown.length} of ${deals.length} deals`;
}

function wireList() {
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  for (const c of categories) cat.insertAdjacentHTML("beforeend", `<option>${c}</option>`);
  for (const s of stores) store.insertAdjacentHTML("beforeend", `<option>${s}</option>`);
  for (const id of ["q", "cat", "store", "minoff", "sort"]) {
    document.getElementById(id).addEventListener("input", applyFilters);
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.name : "Not found"} | Black Friday, checked.`;
    app.innerHTML = found ? dealPage(found, deals) : notFoundPage();
  } else {
    document.title = "Black Friday, checked. — 20 real deals";
    app.innerHTML = listPage(sortList(deals, "off"), boardStats(deals));
    wireList();
  }
  if (footer) {
    footer.innerHTML = `<h2>Where the prices come from</h2><ul>${SOURCES.map((s) => `<li>${s}</li>`).join("")}</ul>
<p>All 20 deals checked 28 Nov 2026, 08:45 WIB (01:45 UTC). Sale runs: Amazon through Cyber Monday
30 Nov; Walmart through 29 Nov; Best Buy 19–28 Nov; Target through 29 Nov. Prices can change.</p>`;
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();

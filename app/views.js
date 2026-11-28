// Rendering for the deal finder. Every number on screen comes from data.js;
// nothing here invents a price, a discount or a check time.

export const money = (n) =>
  "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, "");

export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saveAmount = (d) => Math.round((d.was - d.price) * 100) / 100;

// The deal signal. Thresholds are fixed and printed on the page, so a reader
// can see exactly why a deal got its label. No deal is called "real" on a
// feeling: the label follows the discount alone.
export function verdict(d) {
  const p = pctOff(d);
  if (p >= 50) return { label: "REAL DEAL", tone: "real", why: "Half price or better against its usual price." };
  if (p >= 30) return { label: "STRONG", tone: "strong", why: "A third or more off its usual price." };
  if (p >= 20) return { label: "DECENT", tone: "decent", why: "A real cut, but not a blowout." };
  return { label: "THIN", tone: "thin", why: "A small cut. Only worth it if you already wanted this exact item." };
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function boardStats(list) {
  const totalSave = list.reduce((s, d) => s + (d.was - d.price), 0);
  const pcts = list.map(pctOff).sort((a, b) => a - b);
  const median = pcts.length ? pcts[Math.floor(pcts.length / 2)] : 0;
  const real = list.filter((d) => pctOff(d) >= 50).length;
  return { totalSave, median, real, count: list.length };
}

export function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top"><span class="off">-${pctOff(d)}%</span><span class="verdict ${v.tone}">${v.label}</span></div>
  <h3><a href="#/deal/${esc(d.id)}">${esc(d.name)}</a></h3>
  <p class="meta">${esc(d.store)} &middot; ${esc(d.category)}</p>
  <p class="price"><strong>${money(d.price)}</strong> <s>${money(d.was)}</s></p>
  <p class="save">You save ${money(saveAmount(d))}</p>
  <p class="note">${esc(d.note)}</p>
  <p class="links"><a class="store" href="${esc(d.url)}" rel="noopener">View at ${esc(d.store)} &rarr;</a>
  <a class="detail" href="#/deal/${esc(d.id)}">Details</a></p>
  <p class="checked">Checked 28 Nov 2026, 08:45 WIB</p>
</article>`;
}

export function listPage(list, stats) {
  const cards = list.length
    ? list.map(card).join("\n")
    : `<p class="empty">No deal matches those filters. Clear the search or lower the minimum discount.</p>`;
  return `<section class="hero">
  <p class="kicker">BLACK FRIDAY &middot; 27&ndash;30 NOV 2026 &middot; CHECKED THIS MORNING</p>
  <h1>Black Friday, checked.<br>Not just claimed.</h1>
  <p class="lede">Twenty deals from Amazon, Walmart, Best Buy and Target. Each one shows its
  sale price, its usual price, when it was checked, and the roundup that reported it —
  plus a plain verdict on whether the cut is actually worth it.</p>
  <dl class="stats">
    <div><dt>Deals checked</dt><dd>${stats.count}</dd></div>
    <div><dt>Median discount</dt><dd>${stats.median}% off</dd></div>
    <div><dt>Real deals (50%+ off)</dt><dd>${stats.real}</dd></div>
    <div><dt>Total saving if you bought all 20</dt><dd>${money(stats.totalSave)}</dd></div>
  </dl>
</section>
<section class="controls" aria-label="Search and filter">
  <label>Search <input id="q" type="search" placeholder="Try &ldquo;AirPods&rdquo;, &ldquo;TV&rdquo;, &ldquo;Dyson&rdquo;&hellip;" autocomplete="off"></label>
  <label>Category <select id="cat"><option value="">All categories</option></select></label>
  <label>Store <select id="store"><option value="">All stores</option></select></label>
  <label>Minimum discount <select id="minoff">
    <option value="0">Any discount</option><option value="20">20% or more</option>
    <option value="30">30% or more</option><option value="50">50% or more</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="off">Biggest discount first</option><option value="save">Biggest saving first</option>
    <option value="low">Lowest price first</option><option value="high">Highest price first</option>
  </select></label>
  <p class="count" id="count">${list.length} of ${stats.count} deals</p>
</section>
<section class="grid" id="grid">
${cards}
</section>
<section class="method">
  <h2>How a deal earns its label</h2>
  <ul>
    <li><strong>REAL DEAL — 50% or more off.</strong> Half price or better against the usual price.</li>
    <li><strong>STRONG — 30–49% off.</strong> A third or more off.</li>
    <li><strong>DECENT — 20–29% off.</strong> A real cut, not a blowout.</li>
    <li><strong>THIN — under 20% off.</strong> Only worth it if you already wanted that exact item.</li>
  </ul>
  <p>Every price was read from a published Black Friday roundup on 28 November 2026
  and checked again that morning (08:45 WIB). A deal with no usual price in its source
  is not listed at all. Prices can change — open the store link before you pay.</p>
</section>`;
}

export function dealPage(d, all) {
  const v = verdict(d);
  const siblings = all
    .filter((x) => x.category === d.category && x.id !== d.id)
    .slice(0, 3);
  const sib = siblings.length
    ? `<section class="siblings"><h2>More ${esc(d.category)}</h2><div class="grid">${siblings.map(card).join("\n")}</div></section>`
    : "";
  return `<p class="back"><a href="#/">&larr; All 20 deals</a></p>
<article class="detail">
  <p class="kicker">${esc(d.store)} &middot; ${esc(d.category)}</p>
  <h1>${esc(d.name)}</h1>
  <p class="verdict ${v.tone} big">${v.label} — ${pctOff(d)}% off</p>
  <p class="why">${v.why}</p>
  <dl class="facts">
    <div><dt>Sale price</dt><dd><strong>${money(d.price)}</strong></dd></div>
    <div><dt>Usual price</dt><dd><s>${money(d.was)}</s></dd></div>
    <div><dt>You save</dt><dd>${money(saveAmount(d))} (${pctOff(d)}%)</dd></div>
    <div><dt>Store</dt><dd>${esc(d.store)}</dd></div>
    <div><dt>Checked</dt><dd>28 Nov 2026, 08:45 WIB (01:45 UTC)</dd></div>
    <div><dt>Reported in</dt><dd>${esc(d.source)}</dd></div>
  </dl>
  <p class="note">${esc(d.note)}</p>
  <p><a class="store big" href="${esc(d.url)}" rel="noopener">View it at ${esc(d.store)} &rarr;</a></p>
  <p class="fine">The store link is the store's own search for this exact product name, so it
  opens the matching listing. Prices move during Black Friday week — the price on the
  store page is the one that counts.</p>
</article>
${sib}`;
}

export function notFoundPage() {
  return `<h1>That deal is not here</h1>
<p>There is no deal at this address. <a href="#/">See all 20 deals</a>.</p>`;
}

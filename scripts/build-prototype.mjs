// Builds the interactive prototype as one standalone page: prototype/site/index.html.
// The sources are the design canvas's own files (prototype/src/*.dc.html, copied from the canvas);
// prototype/runtime.js renders them with React. Run: node scripts/build-prototype.mjs
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'prototype');
const srcDir = join(root, 'src');
const outDir = join(root, 'site');

// JSON that is safe inside an inline <script>
const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const sources = Object.fromEntries(
  readdirSync(srcDir)
    .filter((f) => f.endsWith('.dc.html'))
    .map((f) => [f.replace(/\.dc\.html$/, ''), readFileSync(join(srcDir, f), 'utf8')]),
);
const runtime = readFileSync(join(root, 'runtime.js'), 'utf8');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<meta name="theme-color" content="#F5F3EC">
<title>bskt — interactive prototype</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Crect width=%2264%22 height=%2264%22 rx=%2214%22 fill=%22%23111113%22/%3E%3Cg transform=%22translate%2813 9.5%29 scale%280.47%29 translate%28-2 -6%29%22%3E%3Cpath d=%22M14 34H26V84Q26 98 12 98H6V87H9Q14 87 14 82Z%22 fill=%22%23F6F6F3%22/%3E%3Ccircle cx=%2220%22 cy=%2218%22 r=%227.5%22 fill=%22%236A5CFF%22/%3E%3Cpath d=%22M35.5 57H73.5A19 19 0 1 0 69.1 69.2%22 fill=%22none%22 stroke=%22%23F6F6F3%22 stroke-width=%2211%22/%3E%3C/g%3E%3C/svg%3E">
<style>
:root { --label: #4B5E3B; --ink: #1B2B22; --muted: rgba(27, 43, 34, 0.62); --line: rgba(27, 43, 34, 0.14); --pill: #3B2BEF; --on-pill: #FFFFFF; --on: #245A3D; }
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; overflow: hidden; overscroll-behavior: none; }
body { background: #D9E2D1; color: var(--ink); font-family: Inter, system-ui, sans-serif; -webkit-tap-highlight-color: transparent; display: flex; flex-direction: column; }
body.stack, html.stack { height: auto; min-height: 100%; overflow-x: hidden; overflow-y: auto; overscroll-behavior: auto; }
header { position: relative; flex: none; z-index: 4; padding: 16px 20px; display: flex; align-items: center; gap: 10px;
  color: #1B2B22; font: 600 17px/1.2 system-ui, -apple-system, "Segoe UI", sans-serif; letter-spacing: -0.01em; }
header .home { flex: none; display: block; color: inherit; border-radius: 8px; -webkit-tap-highlight-color: transparent; }
header .home:focus-visible { outline: 2px solid var(--pill, #3B2BEF); outline-offset: 4px; }
header .je { width: 30px; height: 36px; display: block; transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
header .home:hover .je { transform: translate(-2px, -2px); }
@media (prefers-reduced-motion: reduce) { header .je { transition: none; } }
header .sep { flex: none; margin: 0 1px; font-size: 22px; line-height: 1; font-weight: 300; color: rgba(27, 43, 34, 0.45); }
header h1 { margin: 0; font: inherit; white-space: nowrap; min-width: 0; }
@media (max-width: 389px) { header h1 .ip { display: none; } }
header h1 span { color: rgba(27, 43, 34, 0.6); font-weight: 400; }
@media (max-width: 519px) { header { padding: 12px 16px; font-size: 15px; } }
main { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; align-items: center; gap: 64px; padding: 0 0 24px; }
#col { position: relative; flex: none; }
/* label running up the phone's left edge, starting where the top corner's curve ends */
.pk { position: absolute; right: 100%; top: 0; margin: 0 12px 0 0; writing-mode: vertical-rl; transform: rotate(180deg);
  font-size: 13px; line-height: 16px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; color: var(--label); }
#wrap { position: relative; flex: none; }
#phone { position: absolute; left: 0; top: 0; width: 390px; height: 844px; transform-origin: 0 0; border-radius: 48px; overflow: hidden;
  background: #F5F3EC; box-shadow: 0 0 0 10px #1B2B22, 0 30px 80px rgba(27, 43, 34, 0.28); }
#back { margin-left: auto; flex: none; display: inline-flex; align-items: center; gap: 12px; height: 44px; padding: 0 6px 0 18px; border: 0;
  border-radius: 22px; background: color-mix(in srgb, #1B2B22 7%, transparent); color: #1B2B22; font-family: inherit; font-size: 15px; font-weight: 500; line-height: 1; letter-spacing: 0;
  cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background 0.25s; }
#back:hover { background: color-mix(in srgb, #1B2B22 12%, transparent); }
#back .dot { width: 32px; height: 32px; border-radius: 16px; background: #3B2BEF; color: #FFFFFF; display: grid; place-items: center;
  transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
#back:hover .dot { transform: translate(-2px, -2px); }
#back:active .dot { transform: scale(0.92); }
#back:focus-visible { outline: 2px solid #3B2BEF; outline-offset: 3px; }
@media (max-width: 519px) { #back { height: 40px; border-radius: 20px; padding: 0 6px 0 16px; gap: 10px; font-size: 14px; } #back .dot { width: 28px; height: 28px; border-radius: 14px; } }
@media (prefers-reduced-motion: reduce) { #back .dot { transition: none; } }
/* case study: a scrolling column beside the phone on desktop, below it on phones */
#case { width: min(560px, 100%); padding: 4px 28px 48px 4px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--line) transparent;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 20px, #000 calc(100% - 48px), transparent 100%);
          mask-image: linear-gradient(to bottom, transparent 0, #000 20px, #000 calc(100% - 48px), transparent 100%); }
#case::-webkit-scrollbar { width: 6px; } #case::-webkit-scrollbar-thumb { background: var(--line); border-radius: 3px; }
#case .kicker { margin: 20px 0 6px; font-size: 13px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--label); }
#case h2 { margin: 0; font-family: 'Bricolage Grotesque', Inter, sans-serif; font-size: clamp(40px, 4.6vw, 56px); line-height: 1; font-weight: 700; letter-spacing: -0.03em; }
#case .lede { margin: 12px 0 28px; font-size: 20px; line-height: 1.35; color: var(--muted); }
#case .facts { margin: 0 0 8px; display: grid; gap: 10px; padding: 18px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
#case .facts div { display: grid; grid-template-columns: 96px 1fr; gap: 12px; }
#case dt { color: var(--muted); font-size: 14px; } #case dd { margin: 0; font-size: 15px; }
#case section { padding-top: 36px; }
#case h3 { margin: 0 0 14px; font-size: 13px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
#case h4 { margin: 26px 0 8px; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; display: flex; align-items: center; gap: 10px; }
#case h4 span { width: 26px; height: 26px; border-radius: 13px; flex: none; display: grid; place-items: center; font-size: 13px; font-weight: 600; background: var(--pill); color: var(--on-pill); }
#case p, #case li { font-size: 16.5px; line-height: 1.6; }
#case p { margin: 0 0 14px; }
#case p.big { font-size: 24px; line-height: 1.35; font-weight: 500; letter-spacing: -0.01em; }
#case em { font-style: normal; color: var(--on); }
#case strong { font-weight: 600; }
#case ul { margin: 0 0 14px; padding-left: 20px; } #case li { margin: 0 0 8px; }
body.stack main { flex-direction: column; align-items: center; gap: 8px; }
body.stack #case { height: auto !important; margin-top: 0 !important; overflow: visible; -webkit-mask-image: none; mask-image: none; padding: 8px 20px 56px; }
body.phone #case h2 { font-size: 44px; }
body.stack main { flex-direction: column; align-items: center; gap: 8px; padding-top: 20px; }
body.phone #col { margin-left: 28px; }
#fail { display: none; position: fixed; inset: 0; padding: 24px; font: 15px/1.5 system-ui, sans-serif; color: #1B2B22; }
</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700&family=Inter:wght@400;500;600&display=swap">
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
</head>
<body>
<header>
  <a class="home" href="https://johnedwarda.github.io/" aria-label="Back to the portfolio"><svg class="je" viewBox="2 6 81 96" aria-hidden="true"><path d="M14 34H26V84Q26 98 12 98H6V87H9Q14 87 14 82Z" fill="currentColor"/><circle cx="20" cy="18" r="7.5" fill="#6A5CFF"/><path d="M35.5 57H73.5A19 19 0 1 0 69.1 69.2" fill="none" stroke="currentColor" stroke-width="11"/></svg></a><span class="sep" aria-hidden="true">/</span>
  <h1>bskt</h1>
  <button id="back" class="pill" type="button"><span>Back</span><span class="dot"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M10.5 10.5 3.5 3.5M3.5 9V3.5H9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
</header>
<main><div id="col"><p class="pk">Interactive prototype</p><div id="wrap"><div id="phone"></div></div></div>
<article id="case" aria-labelledby="case-title">
  <p class="kicker">Case study</p>
  <h2 id="case-title">bskt</h2>
  <p class="lede">Never run out of the usual.</p>
  <dl class="facts">
    <div><dt>Role</dt><dd>Product design, prototyping, app build</dd></div>
    <div><dt>Type</dt><dd>Solo personal project</dd></div>
    <div><dt>Platform</dt><dd>iOS and Android, with this interactive prototype</dd></div>
  </dl>

  <section>
    <h3>The problem</h3>
    <p>Household shopping lists live in group chats, on fridge notes and in someone’s head. Generic list apps can share a list, but they treat a shopping list like a to-do list, and that misses how shopping actually works.</p>
    <p><strong>You forget the usual things.</strong> Nobody writes “milk” until it’s already gone. The things you buy every week or every month are exactly the ones nobody remembers to add.</p>
    <p><strong>The list is in the wrong order.</strong> Items appear in the order people added them, so you zig-zag through the shop, scrolling up and down, and walk back for the one thing you missed.</p>
    <p><strong>Ticking off is fiddly.</strong> Tiny checkboxes, a phone in one hand and a basket in the other: it’s easy to tick the wrong thing, and then the item silently drops off the list.</p>
  </section>

  <section>
    <h3>The idea</h3>
    <p class="big">A shared list that knows your rhythm. It remembers what you buy and how often, sorts itself the way you walk the shop, and makes “got it” a deliberate move into the cart rather than a tap on a checkbox.</p>
  </section>

  <section>
    <h3>Design decisions</h3>
    <h4><span>1</span>Due soon, without anyone writing it down</h4>
    <p>Every time an item goes into the cart, bskt records a purchase. After two purchases it knows the usual gap; before that it uses a typical interval for that kind of item. When something is due, it shows up under <em>Due soon</em>, with the quantity you normally buy (the most common amount from your last five purchases).</p>
    <h4><span>2</span>A list that sorts itself the way you walk the shop</h4>
    <p>Items start in aisle order. Then, each time you put something in the cart, it moves closer to just after the item you picked before it. Over a few trips, <em>by shopping order</em> comes to match your shop and your route.</p>
    <h4><span>3</span>Drag into the cart, not a tick</h4>
    <p>Picking something up is a deliberate drag of its tile into the cart at the bottom of the screen, not a tap on a checkbox. That makes accidental check-offs much harder, and if you do drag the wrong thing, you can put it straight back on the list.</p>
    <p>It also fixes something I kept running into with other shopping list apps: I’d know I had ticked off the wrong item, but not <em>which</em> one. It had simply disappeared. In bskt nothing disappears. The cart shows everything you’ve picked up in the order you added it, so a mistake is always the last thing in there, and one move puts it back. The cart button fills up as you go, showing how much is left (for example “2 of 6”). Screen-reader users get a “Put in cart” action instead of the drag.</p>
    <h4><span>4</span>Tiles you can recognise at a glance</h4>
    <p>Each item is a colour-coded tile with its own illustration, so you can scan the list while walking instead of reading every line. Variants such as <em>Oat</em> milk or <em>Rye</em> bread sit under the item’s name rather than becoming separate items.</p>
    <h4><span>5</span>Add things the way you’d say them</h4>
    <p>Typing “2 l oat milk” adds two litres of milk, variant Oat. Quantities start empty the first time, and the step size follows the unit: one at a time for pieces, more for grams.</p>
    <h4><span>6</span>Shared, live</h4>
    <p>One list for the whole household. Everyone adds, everyone ticks off, and you all see it live. Invite by email, or share an invite link.</p>
  </section>

  <section>
    <h3>From prototype to app</h3>
    <p>I first built the design as this interactive prototype to test the core loop: Due soon, shopping order and dragging into the cart. Then I built bskt as a working app for iOS and Android with Expo and Supabase. It has real accounts, shared lists that stay in sync across everyone’s phones, and the due-soon and shopping-order logic described above.</p>
    <p>Building it changed the design in small ways. The cart got a <em>Finish shopping</em> button so finished items leave the list and come back when they’re due, and the drawn keyboard in the prototype gave way to the phone’s own.</p>
  </section>

  <section>
    <h3>What I’d do next</h3>
    <ul>
      <li>Reminders when something is due, and when someone else is already shopping.</li>
      <li>Invite links that open straight in the app or the app store.</li>
      <li>Support for other languages, starting with item names in the catalogue.</li>
    </ul>
  </section>
</article></main>
<div id="fail">The prototype couldn't load. Check your connection and reload the page.</div>
<script>
${runtime}
</script>
<script>
(function () {
  if (!window.React || !window.ReactDOM || !window.DCRuntime) { document.getElementById('fail').style.display = 'block'; return; }
  var sources = ${js(sources)};
  Object.keys(sources).forEach(function (n) { DCRuntime.register(n, sources[n]); });
  var phone = document.getElementById('phone');
  var back = document.getElementById('back');
  // Always show the phone frame (10px border) scaled to fit below the header, with the case study
  // beside it on wide screens (scrolling on its own) and below it on narrower ones.
  var wrap = document.getElementById('wrap');
  var kase = document.getElementById('case');
  var header = document.querySelector('header');
  function fit() {
    var w = document.documentElement.clientWidth;
    var stack = w < 940;
    document.body.classList.toggle('stack', stack);
    document.documentElement.classList.toggle('stack', stack);
    document.body.classList.toggle('phone', w < 520);
    var hh = header.offsetHeight, h = window.innerHeight - hh;
    var pad = w < 600 ? 40 : 64;
    var s = Math.min(1, (w - pad - (w < 600 ? 28 : 0)) / 410, (h - pad) / 864);
    phone.style.transform = 'scale(' + s + ')';
    wrap.style.width = 390 * s + 'px';
    wrap.style.height = 844 * s + 'px';
    wrap.style.margin = 10 * s + 'px';
    document.querySelector('.pk').style.top = 58 * s + 'px'; // corner radius 48 + border 10
    // the label starts where the frame's outer corner (radius 48 + border 10) stops curving
    document.querySelector('.pk').style.top = 58 * s + 'px';
    kase.style.height = stack ? '' : (864 * s) + 'px';
  }
  // Same as the browser's Back button; if this page was opened in a new tab, return to the page that linked here.
  back.addEventListener('click', function () {
    if (window.history.length > 1) { window.history.back(); return; }
    if (document.referrer) { window.location.href = document.referrer; return; }
    window.close();
  });
  fit();
  window.addEventListener('resize', fit);
  // the je mark at the top left does the same as Back
  // je does the same as Back; opened directly (no history), it simply follows its link to the portfolio
  document.querySelector('header .home').addEventListener('click', function (e) {
    if (window.history.length > 1 || document.referrer) { e.preventDefault(); document.getElementById('back').click(); }
  });
  if (document.fonts) document.fonts.ready.then(fit);
  // case study: sections rise in as they scroll into view (in the column on desktop, the page on phones)
  if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    var mm = gsap.matchMedia();
    var reveal = function (scroller) {
      gsap.from('#case > .kicker, #case > h2, #case > .lede, #case > .facts', { y: 24, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.2 });
      gsap.utils.toArray('#case section > *').forEach(function (el) {
        gsap.from(el, { y: 28, autoAlpha: 0, duration: 0.7, ease: 'power3.out',
          scrollTrigger: { trigger: el, scroller: scroller, start: 'top 92%', once: true } });
      });
    };
    mm.add('(min-width: 940px)', function () { reveal('#case'); });
    mm.add('(max-width: 939px)', function () { reveal(window); });
  }
  DCRuntime.mount('Prototype', phone);
})();
</script>
</body>
</html>
`;

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'index.html'), html);
console.log('wrote ' + join(outDir, 'index.html') + ' (' + Math.round(html.length / 1024) + ' KB)');

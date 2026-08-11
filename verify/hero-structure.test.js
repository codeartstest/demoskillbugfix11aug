/* =========================================================================
   Hero structural verification (dependency-free)
   Run:  node verify/hero-structure.test.js

   Verifies the spec/requirements for the "big light hero" component:
   - index.html exists and is well-formed (doctype, meta viewport, title)
   - Hero <section> is the FIRST prominent component inside <body>
   - Hero contains h1 headline, a subheading <p>, and a CTA button
   - Stylesheet and (optional) script are linked
   - No third-party framework CDN tags (React/Vue/Tailwind/etc.)
   - CSS contains the light theme tokens and big-height rule

   No external deps — uses only Node built-ins. Honors the project's
   "no build tools / no frameworks" constraint.
   ========================================================================= */
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const INDEX = path.join(ROOT, "index.html");
const CSS = path.join(ROOT, "css", "styles.css");
const JS = path.join(ROOT, "js", "script.js");

let passed = 0;
function ok(name, cond) {
  assert.ok(cond, "FAIL: " + name);
  passed += 1;
  console.log("  \u2713 " + name);
}

const html = fs.readFileSync(INDEX, "utf8");
const css = fs.readFileSync(CSS, "utf8");
const js = fs.readFileSync(JS, "utf8");

// --- HTML shell ---
ok("has <!DOCTYPE html>", /<!DOCTYPE html>/i.test(html));
ok("has <meta viewport>", /<meta[^>]+name=["']viewport["']/i.test(html));
ok("has descriptive <title>", /<title>[^<]+<\/title>/i.test(html));
ok("links stylesheet css/styles.css", /<link[^>]+href=["']css\/styles\.css["']/i.test(html));
ok("links script js/script.js", /<script[^>]+src=["']js\/script\.js["']/i.test(html));

// --- Hero is the first prominent component in <body> ---
const bodyStart = html.indexOf("<body");
const bodyEnd = html.indexOf("</body>");
assert.ok(bodyStart !== -1 && bodyEnd !== -1, "FAIL: <body> not found");
const bodyInner = html.slice(bodyStart, bodyEnd);
// Strip the opening <body ...> tag itself, then HTML comments, so a
// leading <!-- comment --> does not count as the "first" component.
const bodyNoComments = bodyInner
  .replace(/^<body[^>]*>/i, "")
  .replace(/<!--[\s\S]*?-->/g, "");
const firstTagMatch = bodyNoComments.match(/<(\w+)/);
ok("body has at least one element", Boolean(firstTagMatch));
ok("first element in <body> is the hero <section>", firstTagMatch && firstTagMatch[1] === "section");
ok("hero section has class 'hero'", /<section[^>]*class=["'][^"']*hero[^"']*["']/i.test(bodyNoComments));

// --- Hero content: headline, subheading, CTA ---
ok("hero has <h1> headline", /<h1[^>]*>\s*\S[\s\S]*<\/h1>/i.test(bodyNoComments));
ok("hero has a subheading <p>", /<p[^>]*class="hero__subtitle"/i.test(bodyNoComments));
ok("hero has a CTA <button>", /<button[^>]*\bid="hero-cta"/i.test(bodyNoComments));
ok("CTA button has descriptive text", /Get Started/i.test(bodyNoComments));

// --- No frameworks ---
ok("no React CDN", !/react[\.\-]?(dom|umd|production|development)|cdn\.jsdelivr.*react|unpkg\.com\/react/i.test(html));
ok("no Vue CDN", !/vue@|unpkg\.com\/vue|cdn\.jsdelivr.*vue/i.test(html));
ok("no Tailwind CDN", !/cdn\.tailwindcss|tailwindcss/i.test(html));
ok("no other framework CDN (unpkg/jsdelivr/cdnjs)", !/(unpkg\.com|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)/i.test(html));

// --- CSS: light theme + big height + responsive ---
ok("CSS defines light hero background token", /--hero-bg:\s*#f[5-9a-f]/i.test(css));
ok("CSS defines dark text token", /--text-strong:\s*#([01][0-9a-f]|1f)/i.test(css));
ok("CSS hero min-height is 80-100vh", /--hero-min-height:\s*(8[0-9]|9[0-9]|100)vh/i.test(css));
ok("CSS hero is full width (width:100%)", /\.hero\s*\{[\s\S]*?width:\s*100%/i.test(css));
ok("CSS uses fluid typography (clamp)", /clamp\(/i.test(css));
ok("CSS has a media query (responsive)", /@media/i.test(css));
ok("CSS respects prefers-reduced-motion", /prefers-reduced-motion/i.test(css));

// --- JS: minimal, vanilla, no imports of frameworks ---
ok("JS uses no framework imports", !/import\s+.*from\s+['"]react|vue|jquery|tailwind/i.test(js));
ok("JS attaches CTA click handler", /addEventListener\(\s*["']click["']/i.test(js));

// --- Footer (light variant) ---
const footerMatch = bodyNoComments.match(/<footer[\s\S]*?<\/footer>/i);
ok("body has a <footer>", Boolean(footerMatch));
ok("footer appears after the hero section",
  Boolean(footerMatch &&
    bodyNoComments.indexOf("<section") !== -1 &&
    bodyNoComments.indexOf("<footer") !== -1 &&
    bodyNoComments.indexOf("<section") < bodyNoComments.indexOf("<footer")));
ok("footer contains copyright text",
  Boolean(footerMatch && /(&copy;|copyright)/i.test(footerMatch[0])));
ok("footer has secondary nav with Home, About, Contact links",
  Boolean(footerMatch && /Home/i.test(footerMatch[0]) &&
    /About/i.test(footerMatch[0]) && /Contact/i.test(footerMatch[0])));
ok("footer uses semantic <nav> landmark",
  Boolean(footerMatch && /<nav/i.test(footerMatch[0])));
ok("CSS defines light footer background token", /--footer-bg:\s*#/i.test(css));
ok("CSS defines footer border token", /--footer-border:\s*#/i.test(css));
ok("CSS defines footer text token", /--footer-text:\s*#/i.test(css));
ok("CSS footer is full width (width:100%)", /\.site-footer\s*\{[\s\S]*?width:\s*100%/i.test(css));
ok("CSS footer has subtle top border", /\.site-footer\s*\{[\s\S]*?border-top:\s*1px/i.test(css));

console.log("\nAll " + passed + " checks passed.");
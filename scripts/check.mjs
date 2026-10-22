// Thought Contracts check: plain Node, no dependencies.
// It checks the paper against its writing rules, its sections, citations and links, and that the
// page loads no script from another site (three.js is served from this repository, pinned by hash),
// and that its share card points at a real 1200x630 image in the repository.
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let passed = 0, failed = 0;
function check(name, ok, detail = "") {
  if (ok) { passed++; console.log("  ok   " + name); }
  else { failed++; console.log("  FAIL " + name + (detail ? "  (" + detail + ")" : "")); }
}
const read = (p) => readFileSync(join(root, p), "utf8");

console.log("paper");
const paper = read("paper.html");
const text = paper.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
const count = (t) => t.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
const bodyStart = text.indexOf("The short version"), bodyEnd = text.lastIndexOf("8 · References");
const bodyWords = count(text.slice(bodyStart, bodyEnd));
console.log("  word count, short version through section 7: " + bodyWords + " (whole page: " + count(text) + ")");
check("body word count between 3,000 and 4,500", bodyStart > 0 && bodyEnd > bodyStart && bodyWords >= 3000 && bodyWords <= 4500, String(bodyWords));
const files = ["paper.html", "index.html", "README.md"];
for (const f of files) check(f + " has no em-dashes", !/—|&mdash;/.test(read(f)));
for (const h of ["The short version", "A hologram that reacts while it talks", "the way we think", "MCP: built for tools that live apart", "Thought contracts", "Presence is ability", "Reduction to practice", "Related work", "Limitations", "What MCP buys", "Conclusion", "What this paper leaves out", "References"]) check("section: " + h, text.includes(h));
const required = [
  "https://modelcontextprotocol.io/specification/2025-06-18/",
  "https://kody-w.github.io/frame-chains/paper.html",
  "https://kody-w.github.io/living-holograms/paper.html",
  "https://github.com/kody-w/rapp-1",
  "rapp_brainstem/agents/manage_memory_agent.py",
  "rapp_brainstem/agents/context_memory_agent.py",
  "rapp_brainstem/brainstem.py"
];
for (const u of required) check("paper links " + u, paper.includes(u));
check("no links to the old demo path", !files.some((f) => /play\//.test(read(f))));
{
  const { readdirSync } = await import("node:fs");
  const stubPath = join(root, "play/forget.html");
  const stub = existsSync(stubPath) ? read("play/forget.html") : "";
  check("old demo address is a plain redirect to the paper",
    existsSync(stubPath) && readdirSync(join(root, "play")).join() === "forget.html" &&
    /<meta http-equiv="refresh" content="0; url=\.\.\/paper\.html">/.test(stub) && /<a href="\.\.\/paper\.html">/.test(stub) && !/<script/i.test(stub) && /^<!doctype html>/i.test(stub));
}
check("title and series line", paper.includes("<h1>Thought Contracts</h1>") && paper.includes("Part 3 of Frame Chains → Living Holograms → Thought Contracts."));
check("thesis opens the page", /<p class="dek">A thought contract is how a living hologram thinks and reacts to its surroundings as they\s+change, during the conversation\./.test(paper));
check("one-sentence summary near the top", paper.indexOf('class="summary"') > 0 && paper.indexOf('class="summary"') < paper.indexOf("The short version"));
check("the page leads with the hologram animation", (paper.slice(paper.indexOf("<main>")).match(/data-scene="(\w+)"/) || [])[1] === "holo");
check("Part 4 line closes the conclusion", /<p>What happens when two holograms share one present\? Part 4\.<\/p>\s*<h2>7&nbsp;·&nbsp;What this paper leaves out/.test(paper));
check("canonical address", paper.includes('<link rel="canonical" href="https://kody-w.github.io/thought-contracts/paper.html">'));
for (const m of ['property="og:title"', 'property="og:description"', 'property="og:image"', 'name="twitter:card" content="summary_large_image"', 'name="twitter:image"']) check("share meta " + m, paper.includes(m));
{
  const img = join(root, "assets/share.png");
  const ok = existsSync(img) && (() => { const b = readFileSync(img); return b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630; })();
  check("share image is a 1200x630 PNG in the repository", ok);
}
check("byline", paper.includes("Kody Wildfeuer · RapterBox LLC · First public disclosure: 2026-10-22"));
check("sealed fingerprint printed", paper.includes("822d255b19c8e9932988f214cbccd50b110815b746288204ed87de8faa440d5f"));
const refs = [...paper.matchAll(/href="#ref-(\d+)"/g)].map((m) => +m[1]);
const ids = new Set([...paper.matchAll(/id="ref-(\d+)"/g)].map((m) => +m[1]));
check("every citation resolves to a reference", refs.length > 0 && refs.every((n) => ids.has(n)));
check("every reference is cited", [...ids].every((n) => refs.includes(n)), [...ids].filter((n) => !refs.includes(n)).join());
const vignettes = (paper.match(/class="stage" data-scene="/g) || []).length;
check("three to six animations", vignettes >= 3 && vignettes <= 6, String(vignettes));
check("every animation has a caption and a text fallback", (paper.match(/<p class="fallback">/g) || []).length === vignettes && (paper.match(/<figure class="vignette">[\s\S]*?<figcaption>/g) || []).length === vignettes);
check("animations respect reduced motion and pause offscreen", /prefers-reduced-motion/.test(paper) && /IntersectionObserver/.test(paper));
check("every page has an inline favicon", ["paper.html", "index.html"].every((f) => /<link rel="icon" href="data:image\/svg\+xml,/.test(read(f))));

console.log("network");
const scriptSrcs = (html) => [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
const scriptText = [...paper.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n") + scriptSrcs(paper).join("\n");
const imports = [...scriptText.matchAll(/https?:\/\/[^"'\s)]+/g)].map((m) => m[0]);
check("paper loads no script from another site", imports.length === 0, imports.join());
check("paper imports the local three.js with an integrity hash", /"integrity":\s*\{\s*"\.\/vendor\/three\.module\.min\.js":\s*"sha384-/.test(paper));
const pinned = (paper.match(/"\.\/vendor\/three\.module\.min\.js":\s*"(sha384-[^"]+)"/) || [])[1];
const actual = "sha384-" + createHash("sha384").update(readFileSync(join(root, "vendor/three.module.min.js"))).digest("base64");
check("local three.js matches its pinned hash", pinned === actual, actual);
const secretish = /(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|sk-[A-Za-z0-9]{20,}|BEGIN [A-Z ]*PRIVATE KEY)/;
check("no token-shaped strings", !files.some((f) => secretish.test(read(f))));

console.log("\n" + passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);

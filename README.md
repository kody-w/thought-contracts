# Thought Contracts

**How a living hologram reacts to its surroundings in real time.** A RAPP paper by Kody Wildfeuer,
RapterBox LLC. Part 3 of Frame Chains → Living Holograms → Thought Contracts
([Frame Chains](https://kody-w.github.io/frame-chains/paper.html),
[Living Holograms](https://kody-w.github.io/living-holograms/paper.html)). First public disclosure: 2026-10-22.

A thought contract is how a living hologram thinks and reacts to its surroundings as they change,
during the conversation. Files arrive or leave, a reader returns what was written, and the next
turn is already different. A writer's description teaches the caller, its schema shapes the
thought, its `perform()` adds structure, and a separate reader returns it; the two never call each
other. The pattern already runs, unnamed, in the memory agents of the public RAPP Brainstem: in one
observation, taking the memory pair out made the same running Brainstem forget how to remember
while its store stayed intact. MCP gets one short, fair contrast of shape: it is built for tools
that live apart, so an ability there is a server process plus a session, and here it is a file in a folder. The comparison with thinking is an
analogy, not a claim about brains.

## Read

- Paper: https://kody-w.github.io/thought-contracts/paper.html
- Project home: https://kody-w.github.io/thought-contracts/

## Check

```sh
node scripts/check.mjs
```

Plain Node, no dependencies. It checks the paper's sections, citations and links, the
no-em-dash rule, the share card (`assets/share.png`, 1200x630, rendered from the paper's opening
animation), and that the page loads no script from another site: three.js is served from this
repository and pinned by its sha384 hash. The page's type comes from Google Fonts.

## Credits

The animations in the paper use [three.js](https://threejs.org/) r160 (MIT), served from this repository (`vendor/three.module.min.js`, byte-identical to the cdnjs r160 build, sha384 pinned in the page).

## License

© 2026 RapterBox LLC. All rights reserved unless the owner chooses otherwise.

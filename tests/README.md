# Portfolio performance checks

Run \`node tests/performance.cjs\` from the repository root. It checks the combined gzip size of the homepage scripts and smaller groups of modules. These size limits exclude images, fonts and stylesheets.

| Scope | Compressed JavaScript limit |
| --- | ---: |
| Homepage | 28 KiB |
| WebGL geometry, renderer and transitions | 14 KiB |
| Wearables, optics and imaging | 8 KiB |
| Solar, calculator, chat and line art | 3 KiB |

With Playwright and Chromium installed, run \`node tests/performance.cjs --browser\`. Set \`BROWSER_CHANNEL\` to \`msedge\` to use an installed copy of Edge. The test serves files locally through Playwright and measures one idle second after the page settles.

Paused, Reduced and Static each have a budget of zero idle animation callbacks. Static also has a limit of zero WebGL context requests on a fresh load. The test checks that Cinematic resumes and that a queued reply can still be delivered with reduced motion.

These checks measure script size and idle work. Frame times during active scrolling and battery use depend on hardware.

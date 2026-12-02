# Model Search

The third homepage button opens `#models`. The catalog indexes 167 entries: all 60 course animations, two focused water-balance views, 19 named explorer processes, 55 structures, and 31 molecules. Entries reuse the existing Three.js geometry, materials, anatomy, and process rigs. Multiple entries can expose the same structure with a different process; this is not a count of unique geometries.

Search accepts concept names, common aliases such as Calvin cycle, Krebs cycle, and SER, molecular formulas, and AP topic numbers. Unit and model-type filters narrow results. An unmatched query shows an empty state; the library does not generate models for concepts outside its catalog.

Selecting a result opens a dedicated viewer with rotation, zoom, labels, and component inspection. Process results offer play/pause, replay, timeline scrubbing, stage selection, and comparison conditions where available. Animation autoplay respects the existing preference and reduced-motion setting. Static molecules have rotation controls rather than a reaction timeline. Source qualifications are available under About this model.

URLs preserve the query and filters, and a `render` parameter opens a model directly. For example, `#models&render=topic-3-4&q=Calvin+cycle` opens photosynthesis. Model Search does not record lesson answers or completion; the Lesson link opens the corresponding lesson explicitly.

Search for **tonicity**, **osmoregulation**, **contractile vacuole**, or **plasmolysis** to open the water-balance animations. The focused protist and plant entries start with their own comparison condition. The protist's Lesson link opens the osmoregulation example in Topic 2.7.

## Validation

`tests/model-library.test.mjs` checks catalog coverage, rendering targets, process compatibility, query ranking, aliases, filters, and URLs. `tests/model-library-browser.mjs` checks homepage entry, model playback, scrubbing, comparisons, history, lesson links, responsive layouts, and console errors against the local production preview.

On 2026-12-02, the unit suite passed 86 tests and the production build passed. A temporary jsdom harness exercised the real main router and library controller, including playback snapshots and WebGL fallback, without changing project dependencies. It passed navigation, timeline and stage controls, condition changes, query restoration, focus, filters, unknown model recovery, and transitions to lessons and the explorer. Search and playback did not change saved lesson progress.

Browser screenshot verification remains uncompleted for this change: both installed Chrome and Playwright Chromium failed at process startup under the macOS bootstrap permission environment. The DOM checks do not validate layout, GPU rendering, or shader output. The browser suite is ready to run when browser startup is available.

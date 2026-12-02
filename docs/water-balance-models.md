# Tonicity and osmoregulation

Topic 2.7 now provides eight comparison conditions: animal and plant cells in hypertonic, hypotonic and isotonic surroundings, plus a freshwater protist with working or blocked contractile-vacuole collection. Each uses the same 32-second, scrub-enabled process. The lesson's worked example automatically opens the protist animation; the comparison activity exposes all eight conditions. Existing lesson identities, questions and saved answers are preserved.

Model Search exposes direct entries for **Tonicity and Osmoregulation**, **Osmoregulation · contractile vacuole**, and **Plant tonicity · turgor and plasmolysis**. The latter two initialize their appropriate conditions and offer focused comparison choices.

## Model behavior

- Animal cells change volume with osmotic water balance. At the chosen endpoint, net flux becomes zero while water tracers continue moving both ways. Lysis is omitted.
- Plant cells retain a fixed cell wall. Hypotonic surroundings enlarge the vacuole and develop turgor; hypertonic surroundings shrink the protoplast away from the wall. Isotonic surroundings leave little turgor. Volumes and the turgor index are illustrative, not a calibrated pressure/concentration solution.
- The protist cutaway includes a nucleus, mitochondria, cilia, collecting canals, a contractile vacuole and a discharge pore. The vacuole fills, opens its outlet and discharges. ATP supports ion transport involved in collection; the model does not depict ATP directly pumping water.
- The protist water budget uses net osmotic entry minus discharge to calculate retained water and relative cell volume. Working collection stores that excess in the vacuole until release. The blocked comparison stops collection and discharge while retaining osmotic entry; it isolates collection failure, not every consequence of ATP depletion. A single representative vacuole and one cycle are shown.

The rendered particles are tracers, not molecular counts. Shapes, flow paths and timings are teaching geometry. Internal structures scale with the illustrative cell-volume envelope; this does not represent organelle synthesis or growth. Model qualifications remain available in the lesson and viewer.

## Sources

- [OpenStax, Passive Transport](https://openstax.org/books/biology-2e/pages/5-2-passive-transport): tonicity, bidirectional water exchange, turgor and plasmolysis.
- [Contractile vacuole complex—its expanding protein inventory](https://pubmed.ncbi.nlm.nih.gov/24016530/): vacuolar ion transport, proton gradients and osmoregulation.
- [Contractile vacuoles: a rapidly expanding understanding](https://pubmed.ncbi.nlm.nih.gov/38688044/): collection/discharge function and variation across protists. The model is not a reconstruction of one organism's complete vacuole system.

## Verification

On 2026-12-02, all 90 unit tests and the production build passed. Vite retains its existing large-bundle advisory.

`tests/osmosis.test.mjs` checks tonicity responses, continued exchange at equilibrium, turgor/plasmolysis, the protist water budget, blocked collection, search defaults and the automatic lesson example. It also constructs the production Three.js models and tests them after view-material cloning: vacuole expansion/collapse, pore opening, outward discharge, a fixed plant wall, independent tracer opacity, finite transforms and reversible scrubbing. Canvas texture creation is stubbed in this Node test; it does not verify GPU appearance.

`tests/osmosis-browser.mjs` covers local viewer navigation, all conditions, scrubbing, the linked lesson and desktop/phone screenshots. Browser startup is currently blocked by the macOS environment, so that visual suite has not completed. A temporary jsdom check passed the real app router, default conditions, comparisons and transition to the automatically selected protist lesson example.

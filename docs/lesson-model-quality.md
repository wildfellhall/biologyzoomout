# Detailed lesson models

Lessons now share the cell cutaways, organelle interiors, enzyme geometry, plant anatomy, animal geometry, terrain textures and outdoor lighting used by Zoom Out. The quantitative lesson models remain the source of counts and outcomes; animation geometry does not independently determine measurements.

The cellular renderer covers cell structure, size, permeability, active transport, channels, osmosis, vesicular transport, compartments and ancestry evidence; enzymes, coupling, photosynthesis and respiration; and communication, reception and cascades. Lipid composition has a dedicated atomic renderer described below. The ecology renderer covers phenotype response, selection and variation, drift, speciation, plant responses, energy flow, population growth, density limitation, community effects, biodiversity and nutrient enrichment.

The original detailed replication, translation and division renderers remain in use. Other topics retain their dedicated teaching schematics. This is not a claim that every topic has a new model or an atom-resolved reconstruction.

## What the visuals mean

- Cellular lessons use the same organelle anatomy as the explorer. Secretory cargo follows ER → Golgi → surface; an export block retains it in ER. Vesicular cargo changes compartments at the membrane.
- Bilayers have spatial depth and two-tail lipids. Closed channels and ATP removal prevent the specified solute transfer. Particle totals are conserved. The current channel timeline depicts net redistribution; individual tracers are not Brownian trajectories.
- Osmosis compares animal and plant cells in three tonicities, retaining detailed organelles. The plant wall stays fixed during swelling or plasmolysis. A freshwater-protist view adds contractile-vacuole collection and discharge, with a collection-blocked comparison. Water tracers move both ways; counts illustrate flux rather than measured concentrations. See [water-balance models](water-balance-models.md).
- Enzyme examples reuse the explorer's hydrolysis mechanism. Additional substrate represents the high-substrate condition. A low-pH-activity condition slows the illustrative reaction; this does not assert a universal pH optimum or a measured protein conformation.
- Chloroplast and mitochondrial anatomy is paired with an enlarged membrane mechanism. ATP/NADPH supply and CO₂ availability remain distinct. Oxygen removal stops the oxidative pathway while the fermentation comparison retains glycolytic output. Carbon/product symbols are an overview, not a stoichiometrically complete pathway.
- Signaling shows a membrane receptor and distinct intracellular relay and target molecules. A cascade block and direct downstream activation produce different outcomes. Each molecule owns its activation color.
- Population scenes add representative organisms instead of making one organism larger to mean more individuals. Each rabbit in the growth examples represents approximately twenty individuals; graphs show the exact mathematical expectation. These scenes are not individual-based ecological simulations.
- Community scenes show producer patches, rabbits and foxes. The stipulated predator-removal response changes herbivore representation and plant biomass. The energy diagram and on-model efficiency use the same lesson state; arrows indicate direction, not measured travel speed. Short organism-role labels keep the 3D scene readable on phones.
- The nutrient example is an aquatic scene with algae, detritus, decomposers, fish and dissolved-oxygen tracers. Fish remain illustrative inhabitants: no mortality threshold is inferred from the relative oxygen index. Not all nontransferred trophic energy is labeled as immediate heat.
- Plant response deforms shoot geometry above fixed roots. Genotype comparisons and diversity responses use illustrative size/vigor changes, not measured organ growth rates. Terrain and organism meshes reuse the existing local asset licenses.

Text follows the existing guided Continue flow. Concise stage explanations and comparison controls share the same timeline; no additional lesson tabs or side panels are introduced. The 3D viewport receives more desktop width during detailed observation steps. Reduced-motion preferences, saved answers, review scheduling, and the ontology remain intact.

## Relevant diagrams and explicit fat/oil composition

Every one of the 60 course topics now has an explicit diagram choice. Structural and mechanistic lessons show components, connections, compartments, sequences, or cause-and-effect relationships instead of the former generic “Model progress” plot. Quantitative plots use their actual independent variables: substrate concentration, pH, generation, PCR cycle, environment, or model time. Initial enzyme rate is plotted against substrate concentration, not animation time. An unhandled topic now raises an error rather than silently receiving an arbitrary graph.

Topic 1.5 shows complete triglycerides side by side: tristearin (C₅₇H₁₁₀O₆) and triolein (C₅₇H₁₀₄O₆). All carbon, oxygen, and hydrogen atoms and bond orders are represented. The timeline highlights the three-carbon glycerol backbone, three ester linkages, three 18-carbon fatty-acid chains, and triolein’s three cis C9=C10 bonds. Formula and component comparisons remain visible alongside the models. These are defined molecular examples; natural fats and oils are mixtures, and physical state also depends on temperature.

Connectivity is generated by `src/lipid-chemistry.js` and validated against atom valences, formulas, ester connectivity, chain lengths, and cis geometry. PubChem supplies the molecular identities, not these coordinates. The expanded 3D layouts are authored teaching geometry, with illustrative bond lengths and torsions; they are neither measured structures nor energy-minimized conformers. This distinction is included in the asset metadata and lesson notes. `scripts/fetch-molecules.mjs` preserves this provenance when rebuilding assets.

The explorer also offers both molecules, with clickable atom/component information. Their Fats & oils pathway proceeds through a lipid droplet and then a plant or animal cell. The droplet cutaway depicts a neutral-lipid core and a single phospholipid surface layer; the interior three-tail symbols are schematic. Triglycerides do not zoom directly into a phospholipid bilayer.

## Diagram spacing and staged energy lessons

Process-card headings and values now wrap to measured font widths inside separate padded text regions. The layout reserves vertical space between them, and reports insufficient height instead of clipping or truncating text. Sequence cards also wrap long transcription labels. On phone screens, three-step process diagrams become a vertical sequence with readable type; crossing the breakpoint reflows a paused diagram immediately.

Photosynthesis and respiration use dedicated 48-second, four-stage 3D sequences. Each stage uses the main viewport, with annotations tied to the structures currently visible. The shared quantitative lab outputs and saved lesson identities are unchanged.

- Photosynthesis moves from a chloroplast cutaway to enlarged thylakoid proteins, proton return and ATP synthesis, and stromal carbon fixation. The membrane shows photosystems II and I, cytochrome b₆f, the NADPH-producing branch, two lipid leaflets, and ATP synthase. Separate teal electrons and gold H⁺ tracers show different routes. Carbon skeletons account for 3 CO₂ plus 3 RuBP, 6 three-carbon intermediates, one net G3P, and regeneration of 3 RuBP; 18 carbon atoms remain represented throughout that sequence.
- Respiration separates cytosolic glycolysis from mitochondrial carbon oxidation and the inner-membrane chain. The enlarged membrane distinguishes complexes I–IV and the FAD-linked entry through II. Proton pumping occurs at I, III, and IV, with return to the matrix through ATP synthase. The oxygen comparison stops oxidative ATP production; fermentation instead displays cytosolic NAD⁺ recycling, and the no-recycling comparison stalls glycolysis.
- ATP synthase's membrane ring and central shaft rotate while its catalytic head and peripheral stalk stay fixed. This is a mechanistic teaching model, not an atomic reconstruction; protein shape, subunit counts, tracer counts, and playback speeds are illustrative. Carbon-only skeletons omit other atoms and intermediate enzyme steps. Respiration carbon accounting is a pathway total, not a labeled-carbon map through one turn of the citric acid cycle. The relative ATP-output index remains distinct from ATP-per-glucose stoichiometry.

## Sources consulted

- Alberts et al., *Molecular Biology of the Cell*: [ER-to-Golgi transport](https://www.ncbi.nlm.nih.gov/books/NBK26941/) and [cell communication](https://www.ncbi.nlm.nih.gov/books/NBK26813/).
- Cooper, *The Cell*: [photosynthesis](https://www.ncbi.nlm.nih.gov/books/NBK9861/).
- EPA: [nutrients and oxygen-demand pathways](https://www.epa.gov/caddis/nutrients).
- HHMI BioInteractive: [Modeling Trophic Cascades](https://www.biointeractive.org/classroom-resources/modeling-trophic-cascades). No media or lesson content from this resource is copied into the app.
- PubChem: [tristearin, CID 11146](https://pubchem.ncbi.nlm.nih.gov/compound/11146) and [triolein, CID 5497163](https://pubchem.ncbi.nlm.nih.gov/compound/5497163), for molecular identity, formula, and connectivity. NIST: [triolein](https://webbook.nist.gov/cgi/cbook.cgi?Name=triolein), for the cis-unsaturated identity and formula.
- [Lipid-droplet reference](https://pmc.ncbi.nlm.nih.gov/articles/PMC7732727/), for the neutral-lipid core and phospholipid monolayer.
- [Chloroplasts and Photosynthesis](https://www.ncbi.nlm.nih.gov/books/NBK26819/), for the compartments, electron-transfer routes, and ATP/NADPH use in carbon fixation; [Photosynthesis](https://pmc.ncbi.nlm.nih.gov/articles/PMC5264509/), for Calvin-cycle carbon accounting.
- [Mitochondria](https://www.ncbi.nlm.nih.gov/books/NBK9896/), for matrix oxidation and inner-membrane coupling; [Electron Transport Chain](https://www.ncbi.nlm.nih.gov/books/NBK526105/), for the separate entry routes and proton-pumping complexes.
- [Structure of ATP synthase under strain during catalysis](https://www.nature.com/articles/s41467-022-29893-2), for the rotating subcomplex and stationary peripheral support. The app does not use coordinates or copy imagery from this paper.

## Validation

`tests/lesson-visual-quality.test.mjs` checks representative-count conservation, ecological treatment effects, continuous membrane transport, balanced exchange at equilibrium, independent energy/carbon controls, and signaling order.

`tests/lesson-visual-quality-browser.mjs` visits all 34 enhanced lessons, scrubs their timelines, runs a comparison condition, checks lighting, and captures desktop screenshots. It also checks eight phone layouts and collects runtime/shader errors. Screenshots are saved under the ignored `test-results/lesson-quality/` directory. `TOPICS=2-5,3-4,3-5 SKIP_PHONE=1` limits a rerun to selected lessons.

`tests/lesson-visual-rigs-browser.mjs` runs against the Vite development server and inspects actual Three.js objects after the scene cache's material-cloning step. It verifies independent target activation, relay blocking, downstream bypass, and restoration when scrubbing backward.

Validation on 2026-11-22: 74 unit tests passed; the complete visual run passed all 34 desktop comparisons and eight phone layouts with no runtime or shader errors. The Three.js material-ownership regression passed. Targeted desktop and phone reruns cover the subsequent annotation and pump refinements. One software-rendered screenshot timed out on an earlier targeted run; its rerun passed. The production build succeeds with Vite's existing large-bundle advisory.

Validation on 2026-11-30: 79 unit tests passed, including the new molecular chemistry, pathway, diagram coverage, and graph-variable checks in `tests/lesson-relevance.test.mjs`. `tests/lesson-relevance-browser.mjs` checked 414 topic/condition/time combinations for horizontal SVG text overflow, nine representative desktop lessons, four phone layouts, both triglycerides in the explorer, and the droplet cutaway. It also verified changing molecular highlights and the unsaturated comparison result. No runtime or shader errors were reported. A focused rerun covered the final triolein orientation, composition comparison, and replication-diagram corrections. The production build passes with the existing bundle-size advisory. These checks do not establish measured molecular geometry or exhaustive visual coverage of every animation frame.

The spacing regression in `tests/lesson-relevance-browser.mjs` now checks all 414 diagram states at both 1440px and 390px: 828 cases including padded card bounds, vertical fit, and separation of headings and values. `tests/energy-rigs-browser.mjs` inspects the actual Three.js objects after material cloning to check H⁺ direction, stationary catalytic heads, rotating shafts, stopped pathways, visible carbon conservation, and backward scrubbing. `tests/energy-lessons-browser.mjs` captures all four stages of both lessons, all four comparison conditions, five phone layouts, and paused breakpoint changes.

The completed energy/spacing update passed 83 unit tests, all 828 diagram layout cases, both 3D model checks, and the desktop/phone browser suite without runtime or shader errors. The production build passed; Vite still reports the existing large-bundle advisory. Screenshots and reports are under the ignored `test-results/energy-lessons/` directory.

# Process

How the owner wants the design and the prototype worked on.

- Stories exercise and pressure the design. From them, derive requirements and designs in appropriately sized vertical slices: coherent, not over-fit.
- Start at the "simulation level"; how it's built comes after.
- Record ideas, marking deferred ones, so they aren't lost.
- Answer questions only when they come up; leave extra ones open. Any note may be resolved or created as we go; glossary terms too, once the space is felt out.
- Agree on a sequence of statements first, then work through the layers without getting held up on "how did X verb Y, or does Y verb X?"
- Modularise the theory: branches to travel down and fill out, isolated from other concepts. Capture a branch in notes when filled out enough.
- Mermaid charts help understanding; TypeScript is convenient pseudocode, not the implementation.
- Test a framework with pseudo-TypeScript based on the prototype. Declare the required parts of a flow before what connects them.
- Prototype first when unconvinced of a model. Move slowly; no full working example needed at once.
- Cut requirements back heavily: one chain is complex enough for an iteration. Reduce the engine to a small slice that scaffolds the core loop; design complex parts from there.
- Stop overfitting by adding things that don't fit the current shape.
- Don't invent concepts on the run to fill gaps in the engine design. If a feature doesn't fit yet, leave it. Mutating without a receipt, odd sequencing, or hardcoded stand-ins (inventory) are fine where a concept isn't fleshed out.
- Avoid creating restrictions at this stage.
- Look at the stories to refine the design, rather than at the existing code, "which has sprung up many weakly defined concepts that were trying to fill missing gaps".
- Before jumping to a solution, analyse the assumptions being made implicitly.
- Ask "what's awkward?" after each slice, considering what we'd add next.
- DRY is a signal, mainly of verbosity, not a strict rule yet.
- Accept known quirks as design quirks rather than patching them. Separate engine gaps, platform/interface gaps, and simulation "quirks" that are matters of preference.
- The owner must be able to read output: save raw JSON from a run to a (gitignored) file, plus a curated view. A compact formatter aware of engine fields, still valid JSON. Verbose is fine.
- Development receipts: return a result even when "nothing happened".
- Prototype conveniences: comments allowed; no filename-case rule; entity ids suffixed with a number.
- Move towards an interface instead of building the world in scenario scripts. Separate the script's interface from the core loop. `send` returns a command id and runs; what happened is queried from the simulation's record. Individually runnable scenarios sharing world-building functions.
- Commit at milestones when asked.

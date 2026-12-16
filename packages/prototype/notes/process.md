# Process

How the owner wants the design and the prototype worked on.

## Stories and slices

- Stories exercise and pressure the design. From them, derive requirements and designs in appropriately sized vertical slices: coherent, not over-fit.
- A story isn't a strict requirements list; it is something to iterate towards. It can be interpreted loosely when the same thing is achieved: "Luna chops the tree" can be a chop aimed at the tree's cell.
- A story point is covered when the JSON output of a run can be read and translated into English as what happened. How a view does that is a discussion for when we're ready for it.
- Look at the stories to refine the design, rather than at the existing code.
- Cut requirements back heavily: one chain is complex enough for an iteration. Keep the engine a small slice that scaffolds the core loop; design complex parts from there.
- Ask "what's awkward?" after each slice, considering what we'd add next.

## Keeping the design honest

- Don't invent concepts on the run to fill gaps in the engine design: that is, don't add a major new element to the core of the engine without having discussed it first. Identify the new functionality a set of stories needs and go over it up front. If a feature doesn't fit yet, leave it. Odd sequencing or a hardcoded stand-in is fine where a concept isn't fleshed out.
- Stop overfitting by adding things that don't fit the current shape.
- Avoid creating restrictions at this stage.
- Before jumping to a solution, analyse the assumptions being made implicitly.
- Prototype first when unconvinced of a model. Move slowly; no full working example needed at once.
- DRY is a signal, mainly of verbosity, not a strict rule yet.
- Accept known quirks as design quirks rather than patching them. Separate engine gaps, platform/interface gaps, and simulation "quirks" that are matters of preference.
- Cut what nothing uses; it returns when something needs it.

## Notes and discussion

- Record ideas, marking deferred ones, so they aren't lost. "I don't want concepts to be not recorded and lost because they're not ideal to approach with similar priority to thematically closely related points."
- Notes are simple, declarative bullets, not exhaustive.
- Answer questions only when they come up; leave extra ones open. Any note may be resolved or created as we go; glossary terms too, once the space is felt out.
- Agree on a sequence of statements first, then work through the layers without getting held up on "how did X verb Y, or does Y verb X?"
- Mermaid charts help understanding; TypeScript is convenient pseudocode when sketching.

## Output

- The owner must be able to read a run: the raw JSON saved to a (gitignored) file, plus a curated view. Verbose is fine.
- Commit at milestones when asked.

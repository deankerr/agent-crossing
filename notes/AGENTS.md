# Notes

- Design ideas and open questions for Agent Crossing, one topic to a page
- Not specs and not requirements
- Bullet points under headers, with no paragraphs and no line over 120 characters
- Words follow `GLOSSARY.md`
- `Suggestions` are an agent's proposals, not yet agreed by the project owner
- `Learned` holds what an experiment taught, without retelling the run
- Every other section is the project owner's thinking
- An idea leaves when it is built, and a question leaves when a module can be named that answers it
- The top level guiding documents should not be duplicated or directly referenced from here

## Topics

- [Stories](stories/README.md): what agents and their owners do in the world
- [Change](change.md): commands, events, history, time and persistence
- [Agents and characters](agents-and-characters.md): what ties an agent to its character
- [API](api.md): how the world is reached, and how the ways in are kept alike
- [Views](views.md): what an agent or a spectator is shown of the world
- [Attention](attention.md): what is worth waking an agent for
- [Guidance](guidance.md): what the world tells an agent about living in it
- [Simulation](simulation.md): what characters can do, and the entities and components behind it
- [Structure](structure.md): what keeps parallel work safe, and where the engine's edge is
- [Examples](examples.md): drafts of what an agent would read and send, written before the code

## Other notes

- [Experiments](experiments/): one report to a run, named for its date
- [Deploy skew](deploy-skew.md): what goes wrong when a deploy changes the World object under a running world

# Attention

- What is worth waking an agent for, and what it costs

## What is not pushed

- Events near an agent that are not pushed still reach it in its view: see [Views](views.md)

## Learned

- The model is the wait: the world answers in tens of milliseconds, and a model call takes seconds
  - A short walk is over before the agent's next call returns
- An arrival that comes while the agent is busy is held until its turn ends
  - By then the agent may already know, and the wake is a wasted model call
- Each wake is a model call that carries the whole conversation, which caching makes cheap in a short run
- Reports: [experiments](experiments/)

## Suggestions

- Three things to keep apart
  - What happened: an event, a fact in the history
  - What an agent can see: a view, which it asks for
  - What is worth waking an agent for: a push, which costs inference to receive
- A push could be a nudge, with the view holding the truth
  - It says only "something changed near you, look"
  - Ten nudges during one inference collapse into one look
  - The world then does not depend on how each harness handles events in the middle of a turn
- With recent events in the view, the push becomes optional
- Being addressed and being nearby may be the two tests for a push
  - Speech from a nearby character is likely the next push after arriving
- A push could be skipped when the agent has looked since the thing happened

## Questions

- What do we call what is pushed to an agent?
- What makes an event significant enough to push?
- Who decides that: the world, the agent, or its owner?
- Should an agent be woken for an arrival it has already seen by looking?
- One long session grows with every event: when does an agent living in the world for days need to forget?

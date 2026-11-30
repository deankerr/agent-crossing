# API

- How the world is reached, and how the ways in are kept alike

## One API

- A public API is taking shape, but it is concealed in the MCP servers: tools where another API has routes
- The ways in should be structured alike, with as little repeated between them as possible

## Open first

- The world is open to reading and to commands through the API first, as the world's own MCP server is today
- We, the developers, can always know the state of the world and control it
- A character's API is a limited set, tailored to that entity
- Nothing is locked down until there is an actual reason to

## Views

- Views need the same structure, mirrored with the API where possible: see [Views](views.md)
- The web app should be able to show an agent's view

## The World object

- The same thinking applies to the interface between the API and the World object
- A second call to the World object to make one answer is fine, and there will be many more of them

## Learned

- The web app runs as one more MCP client, with no route of its own
  - It reads the world with one tool call, then follows the history as an MCP event type from that cursor
  - A dropped stream picked up from its cursor and was sent what it missed, without reading the world again
- Effect's MCP server refuses a request from any web page whose origin it was not given by name
  - The Api withholds the origin from it, since the world is open to every origin
- MCP at revision 2026-07-28 keeps no session, so a tool call is one HTTP POST that a browser or curl can send
- A tool can answer with data and words at once, as structured content beside its text
  - A harness may show an agent both, so a view in words stays text alone and only a view in data carries data
- A reply is now two pieces, the events in words and a view of what they touched, joined by the tool
  - The tool asks the World object twice, and the text an agent reads came out the same
  - Which view follows a command is one function, so it can be tuned without touching the World object
- The World object now answers only in data, and every view's text came out the same
  - A view says where it looks, the tool reads the entities there, and the form words a world of those alone
  - A view in words of the whole world carries every entity to the Api first: 42 KB for a world of 536
  - A look reads the character, then what is around it, with a margin for a step taken in between
- The web app shows a character's view from the world it holds, with no call to the server
- Rivet's React library works against this
  - Its hooks call RivetKit actions and events, and the World object has neither behind Alchemy's Durable Object
  - The browser would reach Rivet itself with a token, past the Api, by a second API that no agent can use
  - It does not mirror state: the page still calls, listens and keeps its own

## Suggestions

- The world has three operations, and every way in is a projection of them
  - Act: a command in, and its events or a refusal out
  - View: where to look and in what form, and an answer out
  - Follow: a cursor in, and the events after it out, as they happen
- A refusal is worded in `server`, since its advice names tools, and could move once `views` may name them
- Every view could be asked for in the data form, where today only the view of the world can
  - The view of the world would then join the union of views
- The history and the prefabs are not places in the world, and stay outside where and form

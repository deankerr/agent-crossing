# API

- How the world is reached, and how the ways in are kept alike

## One API

- A public API is taking shape, but it is concealed in the MCP servers: tools where another API has routes
- The ways in are structured alike, with as little repeated between them as possible

## Open first

- The world is open to reading and to commands through the API first, as the world's own MCP server is today
- We, the developers, can always know the state of the world and control it
- Nothing is locked down until there is an actual reason to

## The World object

- A second call to the World object to make one answer is fine, and there will be many more of them

## Learned

- A browser is an ordinary MCP client: the web app has no route of its own
  - MCP at revision 2026-07-28 keeps no session, so a tool call is one HTTP POST that a browser or curl can send
  - A dropped stream picked up from its cursor and was sent what it missed, without reading the world again
- Effect's MCP server refuses a request from any web page whose origin it was not given by name
  - The Api withholds the origin from it, since the world is open to every origin
- A tool can answer with data and words at once, as structured content beside its text
  - A harness may show an agent both, so a view in words stays text alone and only a view in data carries data
  - A tool's text must be derived from what it answers, so text beside smaller data took a one-way codec
- Moving the words out of the World object changed no text an agent reads
  - Checked each time by running every view and a fixed set of commands before and after
- A view in words of the whole world carries every entity to the Api first: 42 KB for a world of 536
- A view centered on a character takes two reads, and the character can take a step between them
- Rivet's React library works against one API
  - Its hooks call RivetKit actions and events, and the World object has neither behind Alchemy's Durable Object
  - The browser would reach Rivet itself with a token, past the Api, by a second API that no agent can use
  - It does not mirror state: the page still calls, listens and keeps its own

## Suggestions

- A refusal is worded in `server`, since its advice names tools, and could move once `views` may name them
- Every view could be asked for in the data form, where today only the view of the world can
  - The view of the world would then join the union of views
- The history and the prefabs are not places in the world, and stay outside where and form
- Selecting the entities in a region is written in `server`, and may belong in the world package
- A local world in the web app could take commands, since it already decides and applies with the same code

#!/usr/bin/env bash
# Launches Pi as one character in the world. Run it through `pnpm pi` from this package.
set -euo pipefail

character="${AGENT_CROSSING_CHARACTER:-}"
if [[ ! "$character" =~ ^[A-Za-z0-9_-]+$ ]]; then
  echo "Set AGENT_CROSSING_CHARACTER to the entity id of the character to play, such as e42." >&2
  exit 1
fi

package="$(cd "$(dirname "$0")/.." && pwd)"
base="${AGENT_CROSSING_URL:-http://localhost:1337}"
url="${base%/}/mcp/characters/$character"

export PI_CODING_AGENT_DIR="$package/agent"
mkdir -p "$PI_CODING_AGENT_DIR"

# pi-mcp-events cannot read the environment in a server URL, so its config is written here.
export PI_MCP_EVENTS_CONFIG="$PI_CODING_AGENT_DIR/mcp-events.json"
cat >"$PI_MCP_EVENTS_CONFIG" <<JSON
{
  "servers": {
    "world": { "transport": "http", "url": "$url" }
  },
  "watches": [{ "id": "arrived", "server": "world", "name": "arrived", "mode": "push" }]
}
JSON

# pi-mcp-adapter reads this in .pi/mcp-adapter.json.
export AGENT_CROSSING_CHARACTER_URL="$url"

exec pi --approve --mcp-project-servers allow --no-context-files --no-builtin-tools --no-skills \
  --provider openai --model gpt-6-luna --thinking low \
  --append-system-prompt "Your character's entity id is $character." \
  "$@"

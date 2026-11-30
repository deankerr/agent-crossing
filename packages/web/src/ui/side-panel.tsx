import * as CellView from "@agent-crossing/views/CellView";
import * as SummaryView from "@agent-crossing/views/SummaryView";
import * as View from "@agent-crossing/views/View";
import * as Cell from "@agent-crossing/world/Cell";
import * as Entity from "@agent-crossing/world/Entity";
import * as Walk from "@agent-crossing/world/Walk";
import * as World from "@agent-crossing/world/World";
import * as Arr from "effect/Array";
import * as Clock from "effect/Clock";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as Option from "effect/Option";
import * as Schedule from "effect/Schedule";
import { useEffect, useState } from "react";

import { statusOf } from "../stream/stream-state.ts";
import type {
  StreamState,
  HistoryEntry,
  Status,
} from "../stream/stream-state.ts";

const statusLabels: Readonly<Record<Status, string>> = {
  connecting: "Connecting…",
  live: "Live",
  local: "Local",
  reconnecting: "Reconnecting…",
  reloading: "Reloading…",
};

const StatusBadge = ({ status }: { readonly status: Status }) => (
  <span className={`badge badge-${status}`}>
    <span className="badge-dot" />
    {statusLabels[status]}
  </span>
);

const clockTime = (at: number) =>
  DateTime.formatLocal(DateTime.makeUnsafe(at), {
    hour: "2-digit",
    minute: "2-digit",
  });

const CellDetails = ({
  cell,
  onClose,
  world,
}: {
  readonly world: World.World;
  readonly cell: typeof Cell.Cell.Type;
  readonly onClose: () => void;
}) => (
  <section className="panel-section">
    <header className="section-header">
      <h2>Cell {Cell.format(cell)}</h2>
      <button
        aria-label="Close the cell"
        className="close"
        onClick={onClose}
        type="button"
      >
        ×
      </button>
    </header>
    <pre className="panel-text">{CellView.text(world, cell)}</pre>
  </section>
);

const Summary = ({ world }: { readonly world: World.World }) => (
  <section className="panel-section">
    <h2>The world</h2>
    <pre className="panel-text">{SummaryView.text(world)}</pre>
  </section>
);

const characterLabel = (character: typeof Entity.Entity.Type) =>
  Option.match(Option.fromUndefinedOr(Entity.components(character).name), {
    onNone: () => character.id,
    onSome: (name) => `${name} ${character.id}`,
  });

const readClock = () => Effect.runSync(Clock.currentTimeMillis);

const useStepClock = () => {
  const [now, setNow] = useState(readClock);

  useEffect(() => {
    const fiber = Effect.runFork(
      Effect.repeat(
        Effect.sync(() => {
          setNow(readClock());
        }),
        Schedule.spaced(Walk.STEP_MS)
      )
    );

    return () => {
      Effect.runFork(Fiber.interrupt(fiber));
    };
  }, []);

  return now;
};

const CharacterLook = ({
  character,
  cursor,
  onClose,
  world,
}: {
  readonly world: World.World;
  readonly cursor: number;
  readonly character: typeof Entity.Entity.Type;
  readonly onClose: () => void;
}) => {
  const now = useStepClock();

  return (
    <>
      <header className="section-header">
        <h3>What {characterLabel(character)} sees</h3>
        <button
          aria-label="Close the character's view"
          className="close"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
      </header>
      <pre className="panel-text">
        {View.text(
          View.Look.make({ character: character.id }),
          world,
          [],
          cursor,
          now
        )}
      </pre>
    </>
  );
};

const Characters = ({
  cursor,
  onPickCharacter,
  picked,
  world,
}: {
  readonly world: World.World;
  readonly cursor: number;
  readonly picked: Option.Option<typeof Entity.Id.Type>;
  readonly onPickCharacter: (
    character: Option.Option<typeof Entity.Id.Type>
  ) => void;
}) => {
  const characters = Arr.filter(
    World.entities(world),
    (entity) => Entity.components(entity).character === true
  );

  const shown = Option.flatMap(picked, (id) => World.entity(world, id));

  return (
    <section className="panel-section">
      <h2>Characters</h2>
      {Arr.isReadonlyArrayEmpty(characters) ? (
        <p className="quiet">No characters yet.</p>
      ) : (
        <ul className="characters">
          {Arr.map(characters, (character) => (
            <li key={character.id}>
              <button
                aria-pressed={Option.contains(picked, character.id)}
                onClick={() => {
                  onPickCharacter(
                    Option.contains(picked, character.id)
                      ? Option.none()
                      : Option.some(character.id)
                  );
                }}
                type="button"
              >
                {characterLabel(character)}
              </button>
            </li>
          ))}
        </ul>
      )}
      {Option.isSome(shown) ? (
        <CharacterLook
          character={shown.value}
          cursor={cursor}
          onClose={() => {
            onPickCharacter(Option.none());
          }}
          world={world}
        />
      ) : null}
    </section>
  );
};

const History = ({
  history,
  onPick,
}: {
  readonly history: readonly HistoryEntry[];
  readonly onPick: (cell: typeof Cell.Cell.Type) => void;
}) => (
  <section className="panel-section">
    <h2>What’s happening</h2>
    {Arr.isReadonlyArrayEmpty(history) ? (
      <p className="quiet">All quiet so far. New edits appear here.</p>
    ) : (
      <ol className="history">
        {Arr.map(history, (entry) => (
          <li
            className={
              entry.kind === "EntitiesRemoved" ? "history-removed" : undefined
            }
            key={entry.key}
          >
            <button
              disabled={Option.isNone(entry.cell)}
              onClick={() => {
                Option.map(entry.cell, onPick);
              }}
              type="button"
            >
              <time>{clockTime(entry.at)}</time>
              <span>{entry.sentence}</span>
            </button>
          </li>
        ))}
      </ol>
    )}
  </section>
);

export const SidePanel = ({
  onClose,
  onPick,
  onPickCharacter,
  picked,
  selected,
  state,
}: {
  readonly state: StreamState;
  readonly selected: Option.Option<typeof Cell.Cell.Type>;
  readonly picked: Option.Option<typeof Entity.Id.Type>;
  readonly onPick: (cell: typeof Cell.Cell.Type) => void;
  readonly onPickCharacter: (
    character: Option.Option<typeof Entity.Id.Type>
  ) => void;
  readonly onClose: () => void;
}) => (
  <aside className="side-panel">
    <header className="panel-header">
      <h1>Agent Crossing</h1>
      <StatusBadge status={statusOf(state)} />
    </header>
    <div className="panel-body">
      {Option.isSome(state.shown) ? (
        <>
          {Option.isSome(selected) ? (
            <CellDetails
              cell={selected.value}
              onClose={onClose}
              world={state.shown.value.world}
            />
          ) : (
            <p className="quiet waiting">
              Click a cell to see what stands there.
            </p>
          )}
          <Characters
            cursor={state.shown.value.cursor}
            onPickCharacter={onPickCharacter}
            picked={picked}
            world={state.shown.value.world}
          />
          <Summary world={state.shown.value.world} />
        </>
      ) : (
        <p className="quiet waiting">Waiting for the world…</p>
      )}
      <History history={state.history} onPick={onPick} />
    </div>
  </aside>
);

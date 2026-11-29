import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import * as Clock from "effect/Clock";
import * as Effect from "effect/Effect";
import { constVoid } from "effect/Function";
import * as Option from "effect/Option";
import { useLayoutEffect, useRef } from "react";
import { Color, Matrix4 } from "three";
import type { BufferGeometry, InstancedMesh, Material } from "three";

const MIN_CAPACITY = 16;

const capacityFor = (count: number) =>
  Math.max(MIN_CAPACITY, 2 ** Math.ceil(Math.log2(Math.max(1, count))));

/** Sets the item's matrix, at `now` in epoch milliseconds, read once for all the items. */
export type Place<A> = (item: A, matrix: Matrix4, now: number) => void;

export type Paint<A> = (item: A, color: Color) => void;

interface InstancesProps<A> {
  readonly items: readonly A[];
  readonly geometry: BufferGeometry;
  readonly material: Material;
  /** Stable functions: changing them refills every instance. */
  readonly place: Place<A>;
  readonly paint: Paint<A>;
  readonly castShadow?: boolean;
  readonly receiveShadow?: boolean;
  /** Draw order among meshes of the same pass: lower is earlier. */
  readonly renderOrder?: number;
  /**
   * Epoch milliseconds until which `place` depends on the clock: the
   * instances are placed again on every frame until then, and once after.
   */
  readonly movingUntil?: Option.Option<number>;
  readonly onPick?: (item: A) => void;
  readonly onPickClick?: (item: A, event: ThreeEvent<MouseEvent>) => void;
  readonly onLeave?: () => void;
}

const still = Option.none<number>();

const matrix = new Matrix4();
const color = new Color();

/**
 * One instanced mesh drawing every item. The buffers are refilled when
 * `items` changes, which happens only when the world does, and on every
 * frame while anything is `movingUntil` a time still to come.
 */
export const Instances = <A,>({
  castShadow = false,
  geometry,
  items,
  material,
  onLeave,
  onPick,
  onPickClick,
  paint,
  place,
  movingUntil = still,
  receiveShadow = false,
  renderOrder = 0,
}: InstancesProps<A>) => {
  const mesh = useRef<InstancedMesh>(null);
  const settled = useRef(true);
  const capacity = capacityFor(items.length);
  const pickable = onPick !== undefined || onPickClick !== undefined;

  useLayoutEffect(() => {
    const instanced = mesh.current;

    if (instanced === null) {
      return;
    }

    const now = Effect.runSync(Clock.currentTimeMillis);

    for (const [index, item] of items.entries()) {
      place(item, matrix, now);
      instanced.setMatrixAt(index, matrix);
      paint(item, color);
      instanced.setColorAt(index, color);
    }

    instanced.count = items.length;
    instanced.instanceMatrix.needsUpdate = true;
    settled.current = Option.isNone(movingUntil);

    if (instanced.instanceColor !== null) {
      instanced.instanceColor.needsUpdate = true;
    }

    if (pickable) {
      instanced.computeBoundingBox();
      instanced.computeBoundingSphere();
    }
  }, [items, movingUntil, paint, pickable, place]);

  useFrame(() => {
    const instanced = mesh.current;

    if (instanced === null || settled.current) {
      return;
    }

    const now = Effect.runSync(Clock.currentTimeMillis);

    for (const [index, item] of items.entries()) {
      place(item, matrix, now);
      instanced.setMatrixAt(index, matrix);
    }

    instanced.instanceMatrix.needsUpdate = true;
    settled.current = Option.exists(movingUntil, (until) => now > until);
  });

  const itemOf = (instanceId: number | undefined) =>
    instanceId === undefined ? undefined : items[instanceId];

  const pointerMove = (event: ThreeEvent<PointerEvent>) => {
    const item = itemOf(event.instanceId);

    if (item !== undefined && onPick !== undefined) {
      event.stopPropagation();
      onPick(item);
    }
  };

  const click = (event: ThreeEvent<MouseEvent>) => {
    const item = itemOf(event.instanceId);

    if (item !== undefined && onPickClick !== undefined) {
      event.stopPropagation();
      onPickClick(item, event);
    }
  };

  const leave = () => {
    onLeave?.();
  };

  const picking = pickable
    ? { onClick: click, onPointerMove: pointerMove, onPointerOut: leave }
    : { raycast: constVoid };

  return (
    <instancedMesh
      args={[geometry, material, capacity]}
      castShadow={castShadow}
      frustumCulled={false}
      key={capacity}
      receiveShadow={receiveShadow}
      ref={mesh}
      renderOrder={renderOrder}
      {...picking}
    />
  );
};
